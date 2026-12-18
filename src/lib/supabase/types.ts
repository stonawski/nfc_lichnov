/**
 * Database types for the public schema of Supabase project honbljogigtdhidsglgg.
 *
 * HAND-WRITTEN (Supabase CLI was not available): columns come from live rows read with the
 * publishable key (2026-12-15), nullability from supabase/migrations, the previous app's types
 * and the observed data. Where a column was never seen non-null, or nullability is unknown,
 * it is typed as nullable on purpose. Replace this file with the generated one as soon as
 * possible:
 *
 *   supabase gen types typescript --project-id honbljogigtdhidsglgg > src/lib/supabase/types.ts
 *
 * The public site only reads. The admin writes `news`, `news_media`, `galleries` and
 * `gallery_images` with the editor's session (RLS: `can_edit_content()`), so only those tables
 * have Insert and Update types; every other table keeps `never`. `matches` has no editor write
 * path (the old admin never wrote it; no RPC or Edge Function for it, checked 2026-12-18).
 *
 * Data rules (CLAUDE.md):
 * - matches.state: 2 = scheduled, 3 = played. Never infer it from final_score or scores
 *   (future matches carry 0:0).
 * - matches.playing_at: Prague kickoff wall clock labelled as UTC. Use src/lib/kickoff.ts.
 * - Youth team FAČR ids live in team_seasons, not teams.
 * - Never select players.birth_date or any source_payload in frontend code.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

type ReadOnlyTable<Row, Relationships extends Relationship[] = []> = {
  Row: Row
  Insert: never
  Update: never
  Relationships: Relationships
}

/** A table the admin writes. `Insert` lists the required columns; the rest have defaults. */
type WritableTable<
  Row,
  Required extends keyof Row,
  Relationships extends Relationship[] = [],
> = {
  Row: Row
  Insert: Pick<Row, Required> & Partial<Omit<Row, Required>>
  Update: Partial<Row>
  Relationships: Relationships
}

type Relationship = {
  foreignKeyName: string
  columns: string[]
  isOneToOne?: boolean
  referencedRelation: string
  referencedColumns: string[]
}

type BelongsTo<Name extends string, Column extends string, Target extends string> = {
  foreignKeyName: Name
  columns: [Column]
  isOneToOne: false
  referencedRelation: Target
  referencedColumns: ['id']
}

export type Database = {
  public: {
    Tables: {
      teams: ReadOnlyTable<{
        id: string
        name: string
        short_name: string | null
        slug: string
        category: string | null
        /** Only reliable for Muži. Youth FAČR ids live in team_seasons. */
        facr_team_id: number | null
        /** Only reliable for Muži. Youth FAČR ids live in team_seasons. */
        facr_competition_id: number | null
        facr_competition_name: string | null
        season: string | null
        logo_url: string | null
        hero_image_url: string | null
        active: boolean
        sort_order: number | null
        /** @deprecated Never select in frontend code (CLAUDE.md). */
        source_payload: Json | null
        last_synced_at: string | null
        created_at: string
        updated_at: string
      }>
      team_seasons: ReadOnlyTable<
        {
          id: string
          team_id: string
          season: string
          facr_team_id: number
          facr_competition_id: number
          active: boolean
          created_at: string
          updated_at: string
        },
        [BelongsTo<'team_seasons_team_id_fkey', 'team_id', 'teams'>]
      >
      matches: ReadOnlyTable<
        {
          id: string
          team_id: string
          facr_match_id: number
          home_team_facr_id: number | null
          home_team_name: string
          home_team_logo: string | null
          away_team_facr_id: number | null
          away_team_name: string
          away_team_logo: string | null
          /** Prague kickoff wall clock labelled as UTC. Use src/lib/kickoff.ts. */
          playing_at: string
          season: string | null
          facr_competition_id: number | null
          competition_name: string | null
          competition_year: number | null
          round: number | null
          round_position: number | null
          /** 2 = scheduled, 3 = played. Never infer from final_score. */
          state: number | null
          identifier: string | null
          uid: string | null
          /** Null or "0:0" for future matches; not a played-match signal. */
          final_score: string | null
          score_home: number | null
          score_away: number | null
          penalty_score_home: number | null
          penalty_score_away: number | null
          manual_override: boolean | null
          manual_score_home: number | null
          manual_score_away: number | null
          manual_penalty_score_home: number | null
          manual_penalty_score_away: number | null
          pitch_id: number | null
          pitch_name: string | null
          referee_id: number | null
          referee_name: string | null
          audience_count: number | null
          /** @deprecated Never select in frontend code (CLAUDE.md). */
          source_payload: Json | null
          last_synced_at: string | null
          created_at: string
          updated_at: string
        },
        [BelongsTo<'matches_team_id_fkey', 'team_id', 'teams'>]
      >
      match_players: ReadOnlyTable<
        {
          id: string
          match_id: string
          player_id: string | null
          /** "home" or "away" in observed data. */
          team_side: string
          /** "starter" or "substitute" in observed data. */
          lineup_type: string | null
          number: number | null
          position: string | null
          captain: boolean | null
          /** @deprecated Never select in frontend code (CLAUDE.md). */
          source_payload: Json | null
          created_at: string
          updated_at: string
        },
        [
          BelongsTo<'match_players_match_id_fkey', 'match_id', 'matches'>,
          BelongsTo<'match_players_player_id_fkey', 'player_id', 'players'>,
        ]
      >
      match_events: ReadOnlyTable<
        {
          id: string
          match_id: string
          /** Always null in observed data; type assumed. */
          facr_event_id: number | null
          event_key: string
          event_type: string
          team_side: string | null
          player_facr_id: number | null
          player_name: string | null
          opponent_name: string | null
          match_minute: number | null
          extra_minute: number | null
          /** @deprecated Never select in frontend code (CLAUDE.md). */
          source_payload: Json | null
          last_synced_at: string | null
          created_at: string
          updated_at: string
        },
        [BelongsTo<'match_events_match_id_fkey', 'match_id', 'matches'>]
      >
      standings: ReadOnlyTable<
        {
          id: string
          team_id: string
          facr_competition_id: number
          season: string | null
          facr_team_id: number
          team_name: string
          team_short_name: string | null
          club_name: string | null
          club_logo: string | null
          rank: number | null
          points: number | null
          matches_count: number | null
          wins_count: number | null
          draws_count: number | null
          losses_count: number | null
          goals_for: number | null
          goals_against: number | null
          /** @deprecated Never select in frontend code (CLAUDE.md). */
          source_payload: Json | null
          last_synced_at: string | null
          created_at: string
          updated_at: string
        },
        [BelongsTo<'standings_team_id_fkey', 'team_id', 'teams'>]
      >
      players: ReadOnlyTable<
        {
          id: string
          team_id: string
          facr_player_id: number | null
          first_name: string | null
          last_name: string | null
          /** @deprecated Never select in frontend code (CLAUDE.md). */
          birth_date: string | null
          number: number | null
          position: string | null
          photo_url: string | null
          facr_photo_url: string | null
          bio: string | null
          matches_count: number | null
          goals_count: number | null
          yellow_cards: number | null
          red_cards: number | null
          active: boolean
          sort_order: number | null
          /** @deprecated Never select in frontend code (CLAUDE.md). */
          source_payload: Json | null
          last_synced_at: string | null
          created_at: string
          updated_at: string
        },
        [BelongsTo<'players_team_id_fkey', 'team_id', 'teams'>]
      >
      staff: ReadOnlyTable<
        {
          id: string
          team_id: string
          facr_person_id: number | null
          name: string
          role: string | null
          photo_url: string | null
          bio: string | null
          active: boolean
          sort_order: number | null
          /** @deprecated Never select in frontend code (CLAUDE.md). */
          source_payload: Json | null
          last_synced_at: string | null
          created_at: string
          updated_at: string
        },
        [BelongsTo<'staff_team_id_fkey', 'team_id', 'teams'>]
      >
      news: WritableTable<
        {
          id: string
          team_id: string | null
          match_id: string | null
          title: string
          slug: string
          excerpt: string | null
          content: string | null
          cover_image: string | null
          category: string | null
          featured: boolean | null
          published: boolean | null
          published_at: string | null
          author_id: string | null
          created_at: string
          updated_at: string
        },
        'title' | 'slug',
        [
          BelongsTo<'news_team_id_fkey', 'team_id', 'teams'>,
          BelongsTo<'news_match_id_fkey', 'match_id', 'matches'>,
        ]
      >
      news_media: WritableTable<
        {
          id: string
          news_id: string
          media_type: 'image' | 'video'
          media_url: string
          sort_order: number
          created_at: string
        },
        'news_id' | 'media_type' | 'media_url',
        [BelongsTo<'news_media_news_id_fkey', 'news_id', 'news'>]
      >
      galleries: WritableTable<
        {
          id: string
          team_id: string | null
          title: string
          slug: string
          description: string | null
          cover_image: string | null
          event_date: string | null
          published: boolean
          published_at: string | null
          sort_order: number
          created_at: string
          updated_at: string
        },
        'title' | 'slug',
        [BelongsTo<'galleries_team_id_fkey', 'team_id', 'teams'>]
      >
      gallery_images: WritableTable<
        {
          id: string
          gallery_id: string
          image_url: string
          caption: string | null
          sort_order: number
          created_at: string
          updated_at: string
        },
        'gallery_id' | 'image_url',
        [BelongsTo<'gallery_images_gallery_id_fkey', 'gallery_id', 'galleries'>]
      >
      club_seasons: ReadOnlyTable<{
        ordinal: number
        season: string
        matches: number
        record: string
        score: string
        points: number
        competition: string
        position: number
        incomplete: boolean
        outcome: 'promotion' | 'relegation' | null
        next_competition: string | null
        updated_at: string | null
      }>
      club_player_stats: ReadOnlyTable<{
        id: number
        name: string
        goals: number
        matches: number
        source_order: number
        facr_player_id: number | null
        active: boolean
        needs_review: boolean
        updated_at: string | null
      }>
    }
    Views: { [_ in never]: never }
    Functions: {
      /** True when the signed-in user may edit content (admin guard, RLS write policies). */
      can_edit_content: { Args: never; Returns: boolean }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

export type Tables<Name extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][Name]['Row']
