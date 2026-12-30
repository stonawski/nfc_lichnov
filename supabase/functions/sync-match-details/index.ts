import { createClient } from "npm:@supabase/supabase-js@2";

const FACR_BASE_URL = "https://is.mobil-api.fotbal.cz/v1";

// Avoid waiting ~130 seconds for an unreachable FAČR TCP endpoint.
// Never retry automatically: the nightly job will try again tomorrow.
const FACR_FETCH_TIMEOUT_MS = 20_000;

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

function splitName(fullName: string) {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return {
      firstName: "",
      lastName: "Neznámý",
    };
  }

  if (parts.length === 1) {
    return {
      firstName: "",
      lastName: parts[0],
    };
  }

  const lastName = parts.pop()!;

  return {
    firstName: parts.join(" "),
    lastName,
  };
}

function normalizeEventType(event: any) {
  if (event?.type === "goal") {
    return "goal";
  }

  if (event?.type === "punishment") {
    const punishmentType =
      event?.data?.type;

    if (punishmentType === "yellow") {
      return "yellow_card";
    }

    if (punishmentType === "red") {
      return "red_card";
    }

    if (punishmentType) {
      return `punishment_${punishmentType}`;
    }

    return "punishment";
  }

  return event?.type ?? "unknown";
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
      { error: "SYNC_SECRET missing" },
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

  if (
    !facrToken ||
    !supabaseUrl ||
    !serviceRoleKey
  ) {
    return json(
      {
        error:
          "Missing environment variables",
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

  const slug =
    body.slug ?? "muzi";

  // ==========================================================
  // TEAM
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
        details:
          teamError?.message,
      },
      404
    );
  }

  // ==========================================================
  // ACTIVE SEASON
  // ==========================================================

  const {
    data: teamSeason,
    error: teamSeasonError,
  } = await supabase
    .from("team_seasons")
    .select(`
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
          "Active season not found",

        details:
          teamSeasonError?.message,
      },
      400
    );
  }

  // ==========================================================
  // MATCHES
  // ==========================================================

  const {
    data: matches,
    error: matchesError,
  } = await supabase
    .from("matches")
    .select(`
      id,
      facr_match_id,
      home_team_facr_id,
      away_team_facr_id,
      playing_at
    `)
    .eq("team_id", team.id)
    .eq(
      "season",
      teamSeason.season
    )
    .eq(
      "facr_competition_id",
      teamSeason.facr_competition_id
    )
    .order(
      "playing_at",
      { ascending: true }
    );

  if (matchesError) {
    return json(
      {
        error:
          "Could not load matches",

        details:
          matchesError.message,
      },
      500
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
        "sync_match_details",

      status: "running",

      meta: {
        slug,
        season:
          teamSeason.season,
      },
    })
    .select("id")
    .single();

  // Ensure a sequence of slow pages cannot hit the Supabase worker limit.
  const facrDeadlineAtMs = Date.now() + 100_000;

  try {
    let processedMatches = 0;
    let totalEvents = 0;
    let totalLineupEntries = 0;

    const discoveredPlayers =
      new Set<number>();

    // ========================================================
    // KAŽDÝ ZÁPAS = JEDEN REQUEST
    // ========================================================

    for (
      const match of matches ?? []
    ) {
      const remainingMs = facrDeadlineAtMs - Date.now();
      if (remainingMs <= 5_000) {
        throw new Error("FAČR synchronization run budget exhausted");
      }

      const response =
        await fetch(
          `${FACR_BASE_URL}/matches/${match.facr_match_id}/timeline`,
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
          `Match ${match.facr_match_id}: ${response.status} ${text}`
        );
      }

      const payload =
        await response.json();

      const data =
        payload?.data ?? {};

      const now =
        new Date().toISOString();

      // ======================================================
      // EVENTY
      // ======================================================

      const timeline =
        data?.timeline ?? {};

      const sections = [
        {
          name: "first_half",
          events:
            timeline?.first_half ?? [],
        },

        {
          name: "second_half",
          events:
            timeline?.second_half ?? [],
        },

        {
          name:
            "extra_time_first_half",

          events:
            timeline
              ?.extra_time_first_half ??
            [],
        },

        {
          name:
            "extra_time_second_half",

          events:
            timeline
              ?.extra_time_second_half ??
            [],
        },

        {
          name:
            "penalty_shootout",

          events:
            timeline
              ?.penalty_shootout ??
            [],
        },
      ];

      const eventRows: any[] = [];

      for (
        const section of sections
      ) {
        if (
          !Array.isArray(
            section.events
          )
        ) {
          continue;
        }

        section.events.forEach(
          (
            event: any,
            index: number
          ) => {
            const eventTeamId =
              numberOrNull(
                event?.team_id
              );

            let teamSide:
              | "home"
              | "away"
              | null = null;

            if (
              eventTeamId ===
              Number(
                match
                  .home_team_facr_id
              )
            ) {
              teamSide = "home";
            }

            if (
              eventTeamId ===
              Number(
                match
                  .away_team_facr_id
              )
            ) {
              teamSide = "away";
            }

            const player =
              event?.data?.person;

            const playerId =
              numberOrNull(
                player?.person_id
              );

            const minute =
              numberOrNull(
                event?.match_minute
              );

            const extraMinute =
              numberOrNull(
                event?.extra_minute
              );

            const eventType =
              normalizeEventType(
                event
              );

            const eventKey = [
              section.name,
              index,
              eventType,
              minute ?? "",
              extraMinute ?? "",
              eventTeamId ?? "",
              playerId ?? "",
            ].join("|");

            eventRows.push({
              match_id:
                match.id,

              facr_event_id:
                event?.id != null
                  ? String(
                      event.id
                    )
                  : null,

              event_key:
                eventKey,

              event_type:
                eventType,

              team_side:
                teamSide,

              player_facr_id:
                playerId,

              player_name:
                player?.name ??
                null,

              opponent_name:
                event?.data
                  ?.person_opposite
                  ?.name ??
                null,

              match_minute:
                minute,

              extra_minute:
                extraMinute,

              source_payload:
                event,

              last_synced_at:
                now,
            });
          }
        );
      }

      // smažeme starý timeline
      const {
        error:
          deleteEventsError,
      } = await supabase
        .from("match_events")
        .delete()
        .eq(
          "match_id",
          match.id
        );

      if (deleteEventsError) {
        throw deleteEventsError;
      }

      if (
        eventRows.length > 0
      ) {
        const {
          error:
            insertEventsError,
        } = await supabase
          .from("match_events")
          .insert(eventRows);

        if (
          insertEventsError
        ) {
          throw insertEventsError;
        }
      }

      totalEvents +=
        eventRows.length;

      // ======================================================
      // SESTAVA NFC LICHNOV
      // ======================================================

      const ourFacrTeamId =
        Number(
          teamSeason.facr_team_id
        );

      let ourSide:
        | "home"
        | "away"
        | null = null;

      if (
        Number(
          match.home_team_facr_id
        ) === ourFacrTeamId
      ) {
        ourSide = "home";
      }

      if (
        Number(
          match.away_team_facr_id
        ) === ourFacrTeamId
      ) {
        ourSide = "away";
      }

      if (!ourSide) {
        processedMatches++;
        continue;
      }

      const playersData =
        data?.players?.[
          ourSide === "home"
            ? "home_team"
            : "guest_team"
        ];

      const starters =
        Array.isArray(
          playersData?.in_field
        )
          ? playersData.in_field
          : [];

      const substitutes =
        Array.isArray(
          playersData?.substitutes
        )
          ? playersData.substitutes
          : [];

      const lineup = [
        ...starters.map(
          (item: any) => ({
            ...item,
            lineup_type:
              "starter",
          })
        ),

        ...substitutes.map(
          (item: any) => ({
            ...item,
            lineup_type:
              "substitute",
          })
        ),
      ];

      // ======================================================
      // UPSERT HRÁČŮ
      // ======================================================

      const playerRows =
        lineup
          .map(
            (item: any) => {
              const person =
                item?.person;

              const facrPlayerId =
                numberOrNull(
                  person?.person_id
                );

              if (
                !facrPlayerId ||
                !person?.name
              ) {
                return null;
              }

              const {
                firstName,
                lastName,
              } = splitName(
                person.name
              );

              discoveredPlayers.add(
                facrPlayerId
              );

              return {
                team_id:
                  team.id,

                facr_player_id:
                  facrPlayerId,

                first_name:
                  firstName,

                last_name:
                  lastName,

                facr_photo_url:
                  person?.photo
                    ?.full ??
                  null,

                active:
                  true,

                source_payload:
                  person,

                last_synced_at:
                  now,
              };
            }
          )
          .filter(Boolean);

      const uniquePlayers =
        Array.from(
          new Map(
            playerRows.map(
              (player: any) => [
                player.facr_player_id,
                player,
              ]
            )
          ).values()
        );

      let savedPlayers: any[] =
        [];

      if (
        uniquePlayers.length >
        0
      ) {
        const {
          data:
            upsertedPlayers,

          error:
            playerUpsertError,
        } = await supabase
          .from("players")
          .upsert(
            uniquePlayers,
            {
              onConflict:
                "team_id,facr_player_id",
            }
          )
          .select(
            "id, facr_player_id"
          );

        if (
          playerUpsertError
        ) {
          throw playerUpsertError;
        }

        savedPlayers =
          upsertedPlayers ??
          [];
      }

      const playerIdMap =
        new Map<number, string>();

      for (
        const player of savedPlayers
      ) {
        playerIdMap.set(
          Number(
            player.facr_player_id
          ),
          player.id
        );
      }

      // ======================================================
      // MATCH_PLAYERS
      // ======================================================

      const {
        error:
          deleteLineupError,
      } = await supabase
        .from("match_players")
        .delete()
        .eq(
          "match_id",
          match.id
        );

      if (
        deleteLineupError
      ) {
        throw deleteLineupError;
      }

      const matchPlayerRows =
        lineup
          .map(
            (item: any) => {
              const person =
                item?.person;

              const facrPlayerId =
                numberOrNull(
                  person?.person_id
                );

              if (
                !facrPlayerId
              ) {
                return null;
              }

              const localPlayerId =
                playerIdMap.get(
                  facrPlayerId
                );

              if (
                !localPlayerId
              ) {
                return null;
              }

              return {
                match_id:
                  match.id,

                player_id:
                  localPlayerId,

                team_side:
                  ourSide,

                lineup_type:
                  item.lineup_type,

                number:
                  numberOrNull(
                    item
                      ?.jersey_number
                  ),

                position:
                  item?.position ??
                  null,

                captain:
                  Boolean(
                    item
                      ?.is_captain
                  ),

                source_payload:
                  item,
              };
            }
          )
          .filter(Boolean);

      if (
        matchPlayerRows.length >
        0
      ) {
        const {
          error:
            matchPlayerError,
        } = await supabase
          .from(
            "match_players"
          )
          .insert(
            matchPlayerRows
          );

        if (
          matchPlayerError
        ) {
          throw matchPlayerError;
        }
      }

      totalLineupEntries +=
        matchPlayerRows.length;

      processedMatches++;
    }

    // ========================================================
    // PŘEPOČET STATISTIK HRÁČŮ
    // ========================================================

    const matchIds =
      (matches ?? []).map(
        (match) =>
          match.id
      );

    if (
      matchIds.length > 0
    ) {
      const {
        data: teamPlayers,
      } = await supabase
        .from("players")
        .select(
          "id, facr_player_id"
        )
        .eq(
          "team_id",
          team.id
        );

      const {
        data:
          appearances,
      } = await supabase
        .from("match_players")
        .select(
          "match_id, player_id"
        )
        .in(
          "match_id",
          matchIds
        );

      const {
        data:
          events,
      } = await supabase
        .from("match_events")
        .select(`
          match_id,
          player_facr_id,
          event_type,
          team_side
        `)
        .in(
          "match_id",
          matchIds
        );

      const matchMap =
        new Map(
          (matches ?? []).map(
            (match) => [
              match.id,
              match,
            ]
          )
        );

      for (
        const player of
          teamPlayers ?? []
      ) {
        const appearanceMatches =
          new Set(
            (
              appearances ??
              []
            )
              .filter(
                (row) =>
                  row.player_id ===
                  player.id
              )
              .map(
                (row) =>
                  row.match_id
              )
          );

        let goals = 0;
        let yellowCards = 0;
        let redCards = 0;

        for (
          const event of
            events ?? []
        ) {
          if (
            Number(
              event
                .player_facr_id
            ) !==
            Number(
              player
                .facr_player_id
            )
          ) {
            continue;
          }

          const match =
            matchMap.get(
              event.match_id
            );

          if (!match) {
            continue;
          }

          const ourSide =
            Number(
              match
                .home_team_facr_id
            ) ===
            Number(
              teamSeason
                .facr_team_id
            )
              ? "home"
              : "away";

          if (
            event.team_side !==
            ourSide
          ) {
            continue;
          }

          if (
            event.event_type ===
            "goal"
          ) {
            goals++;
          }

          if (
            event.event_type ===
            "yellow_card"
          ) {
            yellowCards++;
          }

          if (
            event.event_type ===
            "red_card"
          ) {
            redCards++;
          }
        }

        await supabase
          .from("players")
          .update({
            matches_count:
              appearanceMatches
                .size,

            goals_count:
              goals,

            yellow_cards:
              yellowCards,

            red_cards:
              redCards,
          })
          .eq(
            "id",
            player.id
          );
      }
    }

    // ========================================================
    // SUCCESS
    // ========================================================

    const now =
      new Date().toISOString();

    if (
      syncLog?.id
    ) {
      await supabase
        .from("sync_logs")
        .update({
          status:
            "success",

          finished_at:
            now,

          records_received:
            matches?.length ??
            0,

          records_upserted:
            totalEvents +
            totalLineupEntries,

          meta: {
            slug,

            season:
              teamSeason.season,

            matches_processed:
              processedMatches,

            events_saved:
              totalEvents,

            lineup_entries_saved:
              totalLineupEntries,

            unique_players_found:
              discoveredPlayers
                .size,
          },
        })
        .eq(
          "id",
          syncLog.id
        );
    }

    return json({
      success: true,

      team: {
        name:
          team.name,

        slug:
          team.slug,
      },

      season:
        teamSeason.season,

      matches_processed:
        processedMatches,

      events_saved:
        totalEvents,

      lineup_entries_saved:
        totalLineupEntries,

      unique_players_found:
        discoveredPlayers.size,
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

    if (
      syncLog?.id
    ) {
      await supabase
        .from("sync_logs")
        .update({
          status:
            "error",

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
      timeout ? 503 : 500
    );
  }
});