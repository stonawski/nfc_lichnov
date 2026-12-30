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
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : null;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return json(
      { error: "Method not allowed" },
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
      { error: "Unauthorized" },
      401
    );
  }

  // ==========================================================
  // ENV
  // ==========================================================

  const facrToken =
    Deno.env.get("FACR_BEARER_TOKEN");

  const supabaseUrl =
    Deno.env.get("SUPABASE_URL");

  const serviceRoleKey =
    Deno.env.get(
      "SUPABASE_SERVICE_ROLE_KEY"
    );

  if (!facrToken) {
    return json(
      {
        error:
          "FACR_BEARER_TOKEN is not configured",
      },
      500
    );
  }

  if (!supabaseUrl || !serviceRoleKey) {
    return json(
      {
        error:
          "Supabase environment is not configured",
      },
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
    //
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

  if (
    teamSeasonError ||
    !teamSeason
  ) {
    return json(
      {
        error:
          "Active team season not found",

        details:
          teamSeasonError?.message,
      },
      400
    );
  }

  // ==========================================================
  // LOG
  // ==========================================================

  const {
    data: syncLog,
  } = await supabase
    .from("sync_logs")
    .insert({
      team_id: team.id,

      job_name:
        "sync_standings",

      status: "running",

      meta: {
        slug,

        season:
          teamSeason.season,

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
    // FAČR TABULKA
    // ========================================================

    let page = 1;

    const allTeams: any[] = [];

    while (true) {
      const url = new URL(
        `${FACR_BASE_URL}/competitions/${teamSeason.facr_competition_id}/stats/teams/total`
      );

      url.searchParams.set(
        "page",
        String(page)
      );

      url.searchParams.set(
        "per_page",
        "30"
      );

      url.searchParams.append(
        "sort[]",
        "rank:asc"
      );

      const remainingMs = facrDeadlineAtMs - Date.now();
      if (remainingMs <= 5_000) {
        throw new Error("FAČR synchronization run budget exhausted");
      }

      const response =
        await fetch(
          url.toString(),
          {
            headers: {
              Authorization:
                `Bearer ${facrToken}`,

              Accept:
                "application/json",
            },
            signal: AbortSignal.timeout(Math.min(FACR_FETCH_TIMEOUT_MS, remainingMs - 2_000)),
          }
        );

      if (!response.ok) {
        const text =
          await response.text();

        throw new Error(
          `FAČR API error ${response.status}: ${text}`
        );
      }

      const payload =
        await response.json();

      const teams =
        Array.isArray(payload?.data)
          ? payload.data
          : [];

      if (teams.length === 0) {
        break;
      }

      allTeams.push(...teams);

      // pokud přišlo méně než 30,
      // další page už pravděpodobně není
      if (teams.length < 30) {
        break;
      }

      page++;

      if (page > 20) {
        throw new Error(
          "Too many standings pages"
        );
      }
    }

    const now =
      new Date().toISOString();

    // ========================================================
    // MAPOVÁNÍ
    // ========================================================

    const rows = allTeams
      .map((item) => {
        const competitionTeam =
          item?.competition_team;

        const stats =
          item?.stats ?? {};

        const facrTeamId =
          numberOrNull(
            competitionTeam?.id
          );

        if (!facrTeamId) {
          return null;
        }

        const teamName =
          competitionTeam?.name ??
          competitionTeam
            ?.small_name ??
          "Neznámý tým";

        return {
          team_id: team.id,

          facr_competition_id:
            teamSeason
              .facr_competition_id,

          season:
            teamSeason.season,

          facr_team_id:
            facrTeamId,

          team_name:
            teamName,

          team_short_name:
            competitionTeam
              ?.small_name ??
            null,

          club_name:
            competitionTeam
              ?.club?.name ??
            null,

          club_logo:
            competitionTeam
              ?.club?.logo?.full ??
            null,

          rank:
            numberOrNull(
              item?.rank
            ),

          points:
            numberOrNull(
              stats?.points
            ),

          matches_count:
            numberOrNull(
              stats?.matches_count
            ),

          wins_count:
            numberOrNull(
              stats?.wins_count
            ),

          draws_count:
            numberOrNull(
              stats?.draw_count
            ),

          losses_count:
            numberOrNull(
              stats?.loss_count
            ),

          goals_for:
            numberOrNull(
              stats?.score_scored
            ),

          goals_against:
            numberOrNull(
              stats?.score_got
            ),

          source_payload:
            item,

          last_synced_at:
            now,
        };
      })
      .filter(
        (row): row is NonNullable<
          typeof row
        > => row !== null
      );

    // ========================================================
    // UPSERT TABULKY
    // ========================================================

    if (rows.length > 0) {
      const {
        error: upsertError,
      } = await supabase
        .from("standings")
        .upsert(
          rows,
          {
            onConflict:
              "team_id,facr_competition_id,season,facr_team_id",
          }
        );

      if (upsertError) {
        throw upsertError;
      }
    }

    // ========================================================
    // NAŠE LOGO
    // ========================================================

    const ourStandingRow =
      rows.find(
        (row) =>
          Number(
            row.facr_team_id
          ) ===
          Number(
            teamSeason.facr_team_id
          )
      );

    if (
      ourStandingRow?.club_logo
    ) {
      await supabase
        .from("teams")
        .update({
          logo_url:
            ourStandingRow.club_logo,

          last_synced_at:
            now,
        })
        .eq("id", team.id);
    }

    // ========================================================
    // DOPLNĚNÍ LOG K ZÁPASŮM
    // ========================================================

    for (const row of rows) {
      if (!row.club_logo) {
        continue;
      }

      const homeUpdate =
        await supabase
          .from("matches")
          .update({
            home_team_logo:
              row.club_logo,

            home_team_name:
              row.team_name,
          })
          .eq(
            "team_id",
            team.id
          )
          .eq(
            "season",
            teamSeason.season
          )
          .eq(
            "home_team_facr_id",
            row.facr_team_id
          );

      if (homeUpdate.error) {
        throw homeUpdate.error;
      }

      const awayUpdate =
        await supabase
          .from("matches")
          .update({
            away_team_logo:
              row.club_logo,

            away_team_name:
              row.team_name,
          })
          .eq(
            "team_id",
            team.id
          )
          .eq(
            "season",
            teamSeason.season
          )
          .eq(
            "away_team_facr_id",
            row.facr_team_id
          );

      if (awayUpdate.error) {
        throw awayUpdate.error;
      }
    }

    // ========================================================
    // LAST SYNC
    // ========================================================

    await supabase
      .from("teams")
      .update({
        season:
          teamSeason.season,

        last_synced_at:
          now,
      })
      .eq("id", team.id);

    // ========================================================
    // LOG SUCCESS
    // ========================================================

    if (syncLog?.id) {
      await supabase
        .from("sync_logs")
        .update({
          status: "success",

          finished_at: now,

          records_received:
            allTeams.length,

          records_upserted:
            rows.length,

          meta: {
            slug,

            season:
              teamSeason.season,

            facr_team_id:
              teamSeason.facr_team_id,

            facr_competition_id:
              teamSeason
                .facr_competition_id,

            club_logo:
              ourStandingRow
                ?.club_logo ??
              null,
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

      season:
        teamSeason.season,

      facr_competition_id:
        teamSeason.facr_competition_id,

      standings_saved:
        rows.length,

      our_team: ourStandingRow
        ? {
            facr_team_id:
              ourStandingRow
                .facr_team_id,

            rank:
              ourStandingRow.rank,

            points:
              ourStandingRow.points,

            matches_count:
              ourStandingRow
                .matches_count,

            goals_for:
              ourStandingRow
                .goals_for,

            goals_against:
              ourStandingRow
                .goals_against,

            logo:
              ourStandingRow
                .club_logo,
          }
        : null,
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

          error_message:
            message,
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