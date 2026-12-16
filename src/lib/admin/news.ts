import 'server-only'

import { toNewsCategory } from '@/config/news'
import type { ArticleInput } from '@/lib/admin/article-form'
import type { AuthClient } from '@/lib/admin/guard'
import { type AdminArticleSummary, sortNewestFirst } from '@/lib/admin/news-list'
import { isSyncStale } from '@/lib/admin/sync'
import { formatDate } from '@/lib/kickoff'
import { type MatchView, isUpcoming } from '@/lib/match-view'
import { getMatchDetail, getSeasonMatches } from '@/lib/matches'
import { type NewsArticle, queryArticle } from '@/lib/news'

/**
 * Admin reads of `news` and `news_media`, always with the editor's client: RLS shows drafts to
 * editors only. Never cached, the admin always sees the current state.
 */

/** Every post, published or not, newest first. */
export async function listArticles(supabase: AuthClient): Promise<AdminArticleSummary[]> {
  const { data, error } = await supabase
    .from('news')
    .select('id, title, slug, category, published, featured, published_at, created_at')

  if (error) throw new Error(`Loading articles for the admin failed: ${error.message}`)
  return sortNewestFirst(
    data.map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      category: row.category,
      published: row.published === true,
      featured: row.featured === true,
      publishedAt: row.published_at,
      createdAt: row.created_at,
    })),
  )
}

export type ArticleCounts = { published: number; drafts: number }

export async function getArticleCounts(supabase: AuthClient): Promise<ArticleCounts> {
  const count = (published: boolean) =>
    supabase.from('news').select('id', { count: 'exact', head: true }).eq('published', published)
  // Drafts are `published = false`; a null is treated as a draft too.
  const [published, drafts, unset] = await Promise.all([
    count(true),
    count(false),
    supabase.from('news').select('id', { count: 'exact', head: true }).is('published', null),
  ])
  for (const result of [published, drafts, unset]) {
    if (result.error) throw new Error(`Counting articles failed: ${result.error.message}`)
  }
  return { published: published.count ?? 0, drafts: (drafts.count ?? 0) + (unset.count ?? 0) }
}

export type SyncStatus = {
  /** Latest `matches.last_synced_at`: when the daily FAČR sync last wrote a match. */
  lastSyncedAt: string | null
  /** Older than 48 hours, or never. */
  stale: boolean
}

export async function getSyncStatus(supabase: AuthClient): Promise<SyncStatus> {
  const { data, error } = await supabase
    .from('matches')
    .select('last_synced_at')
    .not('last_synced_at', 'is', null)
    .order('last_synced_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(`Loading the last FAČR sync failed: ${error.message}`)
  const lastSyncedAt = data?.last_synced_at ?? null
  return { lastSyncedAt, stale: isSyncStale(lastSyncedAt, Date.now()) }
}

/** A saved post as the editor form starts from it. */
export type EditableArticle = {
  input: ArticleInput
  /** `news.category` as stored, to explain a value outside the fixed list. */
  storedCategory: string | null
}

export async function getArticleForEdit(
  supabase: AuthClient,
  id: string,
): Promise<EditableArticle | null> {
  const { data, error } = await supabase
    .from('news')
    .select(
      'id, title, slug, category, team_id, match_id, excerpt, content, cover_image, featured, published, published_at, news_media(id, media_type, media_url, sort_order, created_at)',
    )
    .eq('id', id)
    .order('sort_order', { referencedTable: 'news_media', ascending: true })
    .order('created_at', { referencedTable: 'news_media', ascending: true })
    .maybeSingle()

  if (error) throw new Error(`Loading article ${id} for editing failed: ${error.message}`)
  if (!data) return null

  const input: ArticleInput = {
    id: data.id,
    title: data.title,
    slug: data.slug,
    category: toNewsCategory(data.category) ?? '',
    teamId: data.team_id ?? '',
    matchId: data.match_id ?? '',
    excerpt: data.excerpt ?? '',
    content: data.content ?? '',
    coverImage: data.cover_image || null,
    featured: data.featured === true,
    published: data.published === true,
    publishedAt: data.published_at,
    media: data.news_media.map((item) => ({
      id: item.id,
      type: item.media_type,
      url: item.media_url,
    })),
  }
  return { input, storedCategory: data.category }
}

export type TeamOption = { id: string; slug: string; name: string; active: boolean }

export type MatchOption = {
  id: string
  /** `teams.slug` of our team in the match. */
  teamSlug: string
  label: string
  group: 'upcoming' | 'past' | 'other'
}

export type EditorOptions = { teams: TeamOption[]; matches: MatchOption[] }

/** "so 21. 3. 2027 · Lichnov – Hať · 2:1" */
function matchLabel(match: MatchView): string {
  const parts = [formatDate(match.kickoff), `${match.home.name} – ${match.away.name}`]
  if (match.score) parts.push(`${match.score.home}:${match.score.away}`)
  else if (match.status === 'awaiting-report') parts.push('čeká na zápis')
  else if (match.status === 'unknown') parts.push('neuvedeno')
  return parts.join(' · ')
}

/**
 * Choices for the team and match selects: active teams (plus the post's team if it is no longer
 * active) and the current season's matches of every team. A linked match from an earlier
 * season is added so the select can still show it.
 */
export async function getEditorOptions(
  supabase: AuthClient,
  current: { teamId: string; matchId: string },
): Promise<EditorOptions> {
  const [teamsResult, seasonMatches, linkedMatch] = await Promise.all([
    supabase
      .from('teams')
      .select('id, slug, name, active, sort_order')
      .order('sort_order', { ascending: true, nullsFirst: false })
      .order('name', { ascending: true }),
    getSeasonMatches(),
    current.matchId ? getMatchDetail(current.matchId) : null,
  ])
  if (teamsResult.error) {
    throw new Error(`Loading teams for the editor failed: ${teamsResult.error.message}`)
  }

  const teams = teamsResult.data
    .filter((team) => team.active || team.id === current.teamId)
    .map(({ id, slug, name, active }) => ({ id, slug, name, active }))

  const now = Date.now()
  const upcoming = seasonMatches.filter((match) => isUpcoming(match, now))
  const past = seasonMatches.filter((match) => !isUpcoming(match, now)).reverse()
  const matches: MatchOption[] = [
    ...upcoming.map((match) => ({
      id: match.id,
      teamSlug: match.team.slug,
      label: matchLabel(match),
      group: 'upcoming' as const,
    })),
    ...past.map((match) => ({
      id: match.id,
      teamSlug: match.team.slug,
      label: matchLabel(match),
      group: 'past' as const,
    })),
  ]
  if (linkedMatch && !matches.some((match) => match.id === linkedMatch.id)) {
    matches.push({
      id: linkedMatch.id,
      teamSlug: linkedMatch.team.slug,
      label: matchLabel(linkedMatch),
      group: 'other',
    })
  }

  return { teams, matches }
}

/** Any post by id for the editors' preview, drafts included. */
export async function getArticlePreview(
  supabase: AuthClient,
  id: string,
): Promise<(NewsArticle & { published: boolean }) | null> {
  const [article, status] = await Promise.all([
    queryArticle(supabase, { id }, { publishedOnly: false }),
    supabase.from('news').select('published').eq('id', id).maybeSingle(),
  ])
  if (status.error) throw new Error(`Loading article ${id} failed: ${status.error.message}`)
  if (!article) return null
  return { ...article, published: status.data?.published === true }
}
