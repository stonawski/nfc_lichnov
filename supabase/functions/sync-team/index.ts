import { createClient } from "npm:@supabase/supabase-js@2";

const FACR_BASE_URL = "https://is.mobil-api.fotbal.cz/v1";

// Avoid waiting ~130 seconds for an unreachable FAČR TCP endpoint.
// Never retry automatically: the nightly job will try again tomorrow.
const FACR_FETCH_TIMEOUT_MS = 15_000;

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

function numberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : null;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  // ==========================================================
  // AUTH
  // ==========================================================

  const syncSecret = Deno.env.get("SYNC_SECRET");
  const providedSecret = req.headers.get("x-sync-secret");

  if (!syncSecret) {
    return json({ error: "SYNC_SECRET is not configured" }, 500);
  }

  if (providedSecret !== syncSecret) {
    return json({ error: "Unauthorized" }, 401);
  }

  // ==========================================================
  // ENV
  // ==========================================================

  const facrToken = Deno.env.get("FACR_BEARER_TOKEN");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!facrToken) {
    return json(
      { error: "FACR_BEARER_TOKEN is not configured" },
      500
    );
  }

  if (!supabaseUrl || !serviceRoleKey) {
    return json(
      { error: "Supabase environment is not configured" },
      500
    );
  }

  const supabase = createClient(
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
  // REQUEST
  // ==========================================================

  let body: {
    slug?: string;
  } = {};

  try {
    body = await req.json();
  } catch {
    // body není povinné
  }

  const slug = body.slug ?? "muzi";

  // ==========================================================
  // INTERNÍ TÝM
  // ==========================================================

  const {
    data: team,
    error: teamError,
  } = await supabase
    .from("teams")
    .select(`
      id,
      name,
      slug
    `)
    .eq("slug", slug)
    .single();

  if (teamError || !team) {
    return json(
      {
        error: "Team not found",
        details: teamError?.message,
      },
      404
    );
  }

  // ==========================================================
  // AKTIVNÍ SEZÓNA
  // ==========================================================

  const {
    data: teamSeason,
    error: teamSeasonError,
  } = await supabase
    .from("team_seasons")
    .select(`
      id,
      season,
      facr_team_id,
      facr_competition_id
    `)
    .eq("team_id", team.id)
    .eq("active", true)
    .single();

  if (teamSeasonError || !teamSeason) {
    return json(
      {
        error: "Active team season not found",
        details: teamSeasonError?.message,
      },
      400
    );
  }

  // ==========================================================
  // SYNC LOG
  // ==========================================================

  const {
    data: syncLog,
  } = await supabase
    .from("sync_logs")
    .insert({
      team_id: team.id,
      job_name: "sync_matches",
      status: "running",
      meta: {
        slug,
        season: teamSeason.season,
        facr_team_id: teamSeason.facr_team_id,
        facr_competition_id:
          teamSeason.facr_competition_id,
      },
    })
    .select("id")
    .single();

  // Ensure a sequence of slow pages cannot hit the Supabase worker limit.
  const facrDeadlineAtMs = Date.now() + 100_000;

  try {
    // ========================================================
    // FAČR - VŠECHNY ZÁPASY SOUTĚŽE
    // ========================================================

    let page = 1;

    const allMatches: any[] = [];

    while (true) {
      const url = new URL(
        `${FACR_BASE_URL}/matches`
      );

      url.searchParams.set(
        "competition_id",
        String(teamSeason.facr_competition_id)
      );

      url.searchParams.append(
        "sort[]",
        "playing_at:asc"
      );

      url.searchParams.set(
        "page",
        String(page)
      );

      const remainingMs = facrDeadlineAtMs - Date.now();
      if (remainingMs <= 5_000) {
        throw new Error("FAČR synchronization run budget exhausted");
      }

      const response = await fetch(
        url.toString(),
        {
          headers: {
            Authorization: `Bearer ${facrToken}`,
            Accept: "application/json",
          },
          signal: AbortSignal.timeout(Math.min(FACR_FETCH_TIMEOUT_MS, remainingMs - 2_000)),
        }
      );

      if (!response.ok) {
        const text = await response.text();

        throw new Error(
          `FAČR API error ${response.status}: ${text}`
        );
      }

      const payload = await response.json();

      const matches = Array.isArray(payload?.data)
        ? payload.data
        : [];

      if (matches.length === 0) {
        break;
      }

      allMatches.push(...matches);

      page++;

      if (page > 100) {
        throw new Error(
          "Too many FAČR API pages"
        );
      }
    }

    // ========================================================
    // POUZE ZÁPASY NAŠEHO TÝMU
    // ========================================================

    const ourFacrTeamId = Number(
      teamSeason.facr_team_id
    );

    const teamMatches = allMatches.filter(
      (match) => {
        const homeId = Number(
          match?.home_team?.id
        );

        const awayId = Number(
          match?.guest_team?.id
        );

        return (
          homeId === ourFacrTeamId ||
          awayId === ourFacrTeamId
        );
      }
    );

    const now = new Date().toISOString();

    // ========================================================
    // MAPOVÁNÍ
    // ========================================================

    const rows = teamMatches.map(
      (match) => ({
        team_id: team.id,

        facr_match_id:
          numberOrNull(match?.id),

        home_team_facr_id:
          numberOrNull(
            match?.home_team?.id
          ),

        home_team_name:
          match?.home_team?.name ??
          match?.home_team?.short_name ??
          "Neznámý tým",

        away_team_facr_id:
          numberOrNull(
            match?.guest_team?.id
          ),

        away_team_name:
          match?.guest_team?.name ??
          match?.guest_team?.short_name ??
          "Neznámý tým",

        playing_at:
          match?.playing_at ?? null,

        // používáme naši definici sezóny
        season:
          teamSeason.season,

        facr_competition_id:
          teamSeason.facr_competition_id,

        competition_name:
          match?.competition?.name ??
          null,

        competition_year:
          numberOrNull(
            match?.competition?.year
          ),

        round:
          numberOrNull(
            match?.round
          ),

        round_position:
          numberOrNull(
            match?.round_position
          ),

        state:
          numberOrNull(
            match?.state
          ),

        identifier:
          match?.identifier ?? null,

        uid:
          match?.uid ?? null,

        final_score:
          match?.final_score ?? null,

        score_home:
          numberOrNull(
            match?.score?.home_team
          ),

        score_away:
          numberOrNull(
            match?.score?.guest_team
          ),

        penalty_score_home:
          numberOrNull(
            match?.penalty_score?.home_team
          ),

        penalty_score_away:
          numberOrNull(
            match?.penalty_score?.guest_team
          ),

        pitch_id:
          numberOrNull(
            match?.pitch?.id
          ),

        pitch_name:
          match?.pitch?.name ??
          null,

        referee_id:
          numberOrNull(
            match?.referee_team?.main
              ?.person_id
          ),

        referee_name:
          match?.referee_team?.main
            ?.name ?? null,

        audience_count:
          numberOrNull(
            match?.audience_count
          ),

        source_payload: match,

        last_synced_at: now,
      })
    );

    // ========================================================
    // UPSERT
    // ========================================================

    if (rows.length > 0) {
      const {
        error: upsertError,
      } = await supabase
        .from("matches")
        .upsert(
          rows,
          {
            onConflict: "facr_match_id",
          }
        );

      if (upsertError) {
        throw upsertError;
      }
    }

    // ========================================================
    // LAST SYNC
    // ========================================================

    await supabase
      .from("teams")
      .update({
        season: teamSeason.season,
        last_synced_at: now,
      })
      .eq("id", team.id);

    await supabase
      .from("team_seasons")
      .update({
        updated_at: now,
      })
      .eq("id", teamSeason.id);

    // ========================================================
    // LOG
    // ========================================================

    if (syncLog?.id) {
      await supabase
        .from("sync_logs")
        .update({
          status: "success",
          finished_at: now,

          records_received:
            allMatches.length,

          records_upserted:
            rows.length,

          meta: {
            slug,
            season:
              teamSeason.season,

            facr_team_id:
              teamSeason.facr_team_id,

            facr_competition_id:
              teamSeason.facr_competition_id,

            pages: page - 1,
          },
        })
        .eq("id", syncLog.id);
    }

    return json({
      success: true,

      team: {
        name: team.name,
        slug: team.slug,
      },

      season: {
        name: teamSeason.season,

        facr_team_id:
          teamSeason.facr_team_id,

        facr_competition_id:
          teamSeason.facr_competition_id,
      },

      competition_matches_received:
        allMatches.length,

      team_matches_saved:
        rows.length,
    });
  } catch (error) {
    const timeout =
      error instanceof Error &&
      (error.name === "TimeoutError" ||
        error.name === "AbortError" ||
        /timed out|timeout/i.test(error.message));
    const message = timeout
      ? `FAČR upstream request timed out after ${FACR_FETCH_TIMEOUT_MS / 1000}s without a complete response`
      : error instanceof Error
        ? error.message
        : String(error);

    if (syncLog?.id) {
      await supabase
        .from("sync_logs")
        .update({
          status: "error",

          finished_at:
            new Date().toISOString(),

          error_message: message,
        })
        .eq("id", syncLog.id);
    }

    console.error(error);

    return json(
      {
        success: false,
        error: message,
      },
      timeout ? 503 : 500
    );
  }
});