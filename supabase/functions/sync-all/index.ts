import { createClient } from "npm:@supabase/supabase-js@2";

// Hosted Edge Functions must return before the platform worker limit.
// The normal full sync completes in ~36s; leave generous headroom for
// finalizing the database log even when FAČR is unreachable.
const SYNC_RUN_BUDGET_MS = 105_000;
const SYNC_CHILD_TIMEOUT_MS = 30_000;

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

type SyncResult = {
  function: string;
  success: boolean;
  status: number;
  data?: unknown;
  error?: string;
};

async function callSyncFunction(
  supabaseUrl: string,
  serviceRoleKey: string,
  syncSecret: string,
  functionName: string,
  slug: string,
  deadlineAtMs: number
): Promise<SyncResult> {
  const remainingMs = deadlineAtMs - Date.now();
  if (remainingMs <= 5_000) {
    return {
      function: functionName,
      success: false,
      status: 504,
      error: "Sync run time budget exhausted before calling child function",
    };
  }

  try {
    const response = await fetch(
      `${supabaseUrl}/functions/v1/${functionName}`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          // potřeba pro Supabase gateway
          Authorization:
            `Bearer ${serviceRoleKey}`,

          // naše vlastní ochrana
          "x-sync-secret":
            syncSecret,
        },

        body: JSON.stringify({
          slug,
        }),
        signal: AbortSignal.timeout(
          Math.min(SYNC_CHILD_TIMEOUT_MS, remainingMs - 5_000)
        ),
      }
    );

    let data: unknown;

    try {
      data = await response.json();
    } catch {
      data = await response.text();
    }

    if (!response.ok) {
      return {
        function: functionName,
        success: false,
        status: response.status,
        error:
          typeof data === "string"
            ? data
            : JSON.stringify(data),
      };
    }

    return {
      function: functionName,
      success: true,
      status: response.status,
      data,
    };
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");
    return {
      function: functionName,
      success: false,
      status: isTimeout ? 504 : 500,
      error: isTimeout
        ? `${functionName} did not respond within the run time budget`
        : getErrorMessage(error),
    };
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return json(
      {
        error: "Method not allowed",
      },
      405
    );
  }

  // ==========================================================
  // AUTH
  // ==========================================================

  const syncSecret =
    Deno.env.get("SYNC_SECRET");

  const providedSecret =
    req.headers.get("x-sync-secret");

  if (!syncSecret) {
    return json(
      {
        error:
          "SYNC_SECRET is not configured",
      },
      500
    );
  }

  if (providedSecret !== syncSecret) {
    return json(
      {
        error: "Unauthorized",
      },
      401
    );
  }

  let body: {
  scheduled?: boolean;
  } = {};
  
  try {
    body = await req.json();
  } catch {
    //
  }
  
  if (body.scheduled === true) {
    const pragueHour = Number(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Prague",
        hour: "2-digit",
        hour12: false,
      }).format(new Date())
    );
  
    if (pragueHour !== 20) {
      return json({
        success: true,
        skipped: true,
        reason: "Not 20:00 in Europe/Prague",
      });
    }
  }

  // ==========================================================
  // ENV
  // ==========================================================

  const supabaseUrl =
    Deno.env.get("SUPABASE_URL");

  const serviceRoleKey =
    Deno.env.get(
      "SUPABASE_SERVICE_ROLE_KEY"
    );

  if (
    !supabaseUrl ||
    !serviceRoleKey
  ) {
    return json(
      {
        error:
          "Supabase environment is not configured",
      },
      500
    );
  }

  const supabase =
    createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

  // ==========================================================
  // HLAVNÍ SYNC LOG
  // ==========================================================

  const deadlineAtMs = Date.now() + SYNC_RUN_BUDGET_MS;

  const {
    data: syncLog,
    error: syncLogError,
  } = await supabase
    .from("sync_logs")
    .insert({
      team_id: null,
      job_name: "sync_all",
      status: "running",
      meta: {
        started_by:
          "sync-all",
      },
    })
    .select("id")
    .single();

  if (syncLogError) {
    console.error(
      "Could not create sync log:",
      syncLogError
    );
  }

  try {
    // ========================================================
    // NAJDEME VŠECHNY AKTIVNÍ TEAM_SEASONS
    // ========================================================

    const {
      data: activeSeasons,
      error: seasonsError,
    } = await supabase
      .from("team_seasons")
      .select(`
        team_id,
        season,
        facr_team_id,
        facr_competition_id
      `)
      .eq("active", true);

    if (seasonsError) {
      throw seasonsError;
    }

    if (
      !activeSeasons ||
      activeSeasons.length === 0
    ) {
      throw new Error(
        "No active team seasons found"
      );
    }

    // ========================================================
    // NAČTEME TÝMY
    // ========================================================

    const teamIds =
      activeSeasons.map(
        (row) => row.team_id
      );

    const {
      data: teams,
      error: teamsError,
    } = await supabase
      .from("teams")
      .select(`
        id,
        name,
        slug,
        active,
        sort_order
      `)
      .in("id", teamIds)
      .eq("active", true)
      .order(
        "sort_order",
        {
          ascending: true,
        }
      );

    if (teamsError) {
      throw teamsError;
    }

    // ========================================================
    // SYNC
    // ========================================================

    const results: any[] = [];

    let successfulTeams = 0;
    let failedTeams = 0;

    for (
      const team of teams ?? []
    ) {
      const teamSeason =
        activeSeasons.find(
          (season) =>
            season.team_id ===
            team.id
        );

      if (!teamSeason) {
        continue;
      }

      console.log(
        `Starting sync: ${team.name}`
      );

      const teamResult = {
        team: {
          name: team.name,
          slug: team.slug,
        },

        season:
          teamSeason.season,

        facr_team_id:
          teamSeason.facr_team_id,

        facr_competition_id:
          teamSeason.facr_competition_id,

        success: true,

        steps: [] as SyncResult[],
      };

      // ======================================================
      // 1. MATCHES
      // ======================================================

      const matchesResult =
        await callSyncFunction(
          supabaseUrl,
          serviceRoleKey,
          syncSecret,
          "sync-team",
          team.slug,
          deadlineAtMs
        );

      teamResult.steps.push(
        matchesResult
      );

      if (
        !matchesResult.success
      ) {
        teamResult.success =
          false;

        // pokud nemáme zápasy,
        // další části pro tento tým
        // raději nepouštíme
        results.push(
          teamResult
        );

        failedTeams++;

        console.error(
          `${team.name}: sync-team failed`
        );

        continue;
      }

      // ======================================================
      // 2. STANDINGS
      // ======================================================

      const standingsResult =
        await callSyncFunction(
          supabaseUrl,
          serviceRoleKey,
          syncSecret,
          "sync-standings",
          team.slug,
          deadlineAtMs
        );

      teamResult.steps.push(
        standingsResult
      );

      if (
        !standingsResult.success
      ) {
        teamResult.success =
          false;

        // timeline může fungovat
        // i když tabulka selže,
        // takže pokračujeme
      }

      // ======================================================
      // 3. MATCH DETAILS + PLAYERS
      // ======================================================

      const detailsResult =
        await callSyncFunction(
          supabaseUrl,
          serviceRoleKey,
          syncSecret,
          "sync-match-details",
          team.slug,
          deadlineAtMs
        );

      teamResult.steps.push(
        detailsResult
      );

      if (
        !detailsResult.success
      ) {
        teamResult.success =
          false;
      }

      // ======================================================
      // TEAM RESULT
      // ======================================================

      if (
        teamResult.success
      ) {
        successfulTeams++;
      } else {
        failedTeams++;
      }

      results.push(
        teamResult
      );

      console.log(
        `Finished sync: ${team.name}`
      );
    }

    // ========================================================
    // FINISH
    // ========================================================

    const now =
      new Date().toISOString();

    const overallSuccess =
      failedTeams === 0;

    if (syncLog?.id) {
      await supabase
        .from("sync_logs")
        .update({
          status:
            overallSuccess
              ? "success"
              : "error",

          finished_at:
            now,

          records_received:
            teams?.length ?? 0,

          records_upserted:
            successfulTeams,

          error_message:
            overallSuccess
              ? null
              : `${failedTeams} team(s) failed`,

          meta: {
            teams_total:
              teams?.length ?? 0,

            teams_successful:
              successfulTeams,

            teams_failed:
              failedTeams,

            results,
          },
        })
        .eq(
          "id",
          syncLog.id
        );
    }

    return json(
      {
        success:
          overallSuccess,

        summary: {
          teams_total:
            teams?.length ?? 0,

          teams_successful:
            successfulTeams,

          teams_failed:
            failedTeams,
        },

        results,
      },
      overallSuccess
        ? 200
        : 207
    );
  } catch (error) {
    const message =
      getErrorMessage(error);

    if (syncLog?.id) {
      await supabase
        .from("sync_logs")
        .update({
          status: "error",

          finished_at:
            new Date()
              .toISOString(),

          error_message:
            message,
        })
        .eq(
          "id",
          syncLog.id
        );
    }

    console.error(error);

    return json(
      {
        success: false,
        error: message,
      },
      500
    );
  }
});