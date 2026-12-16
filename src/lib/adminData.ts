import { supabase } from './supabase'
import { collectAllPages } from './collectPages'
import type { Gallery, GalleryImage, NewsArticle, NewsMedia, NewsMatchOption, Player, Staff, Team } from './types'
import { preferDorostOverMen } from './playerIdentity'

export type CreateGalleryInput = {
  title: string
  slug: string
  description?: string
  event_date?: string
  team_id?: string | null
}

export async function setTeamHeroImage(
  id: string,
  heroImageUrl: string | null,
): Promise<string | null> {
  const { data, error } = await supabase.rpc('set_team_hero_image', {
    p_team_id: id,
    p_hero_image_url: heroImageUrl,
  })

  if (error) throw error
  return typeof data === 'string' ? data : null
}


const gallerySelect =
  'id,team_id,title,slug,description,cover_image,event_date,published,published_at,sort_order,created_at,updated_at'

export async function fetchAdminGalleries(): Promise<Gallery[]> {
  const { data, error } = await supabase
    .from('galleries')
    .select(gallerySelect)
    .order('sort_order', { ascending: true })
    .order('event_date', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as Gallery[]
}

export async function createGallery(input: CreateGalleryInput): Promise<Gallery> {
  const { data, error } = await supabase
    .from('galleries')
    .insert({
      title: input.title.trim(),
      slug: input.slug.trim(),
      description: input.description?.trim() || null,
      event_date: input.event_date || null,
      team_id: input.team_id || null,
      published: false,
      sort_order: 0,
    })
    .select(gallerySelect)
    .single()

  if (error) throw error
  return data as Gallery
}

export async function setGalleryPublished(id: string, published: boolean): Promise<Gallery> {
  const { data, error } = await supabase
    .from('galleries')
    .update({
      published,
      published_at: published ? new Date().toISOString() : null,
    })
    .eq('id', id)
    .select(gallerySelect)
    .single()

  if (error) throw error
  return data as Gallery
}

export async function fetchAdminGalleryImageCounts(): Promise<Record<string, number>> {
  const ids = await collectAllPages(async (start, end) => {
    const { data, error } = await supabase
      .from('gallery_images')
      .select('gallery_id')
      .order('gallery_id', { ascending: true })
      .order('id', { ascending: true })
      .range(start, end)
    if (error) throw error
    return data ?? []
  })

  return ids.reduce<Record<string, number>>((counts, row) => {
    const galleryId = row.gallery_id as string
    counts[galleryId] = (counts[galleryId] ?? 0) + 1
    return counts
  }, {})
}

export async function fetchAdminGalleryById(id: string): Promise<Gallery | null> {
  const { data, error } = await supabase
    .from('galleries')
    .select(gallerySelect)
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return data as Gallery | null
}

export async function fetchAdminGalleryImages(galleryId: string): Promise<GalleryImage[]> {
  return collectAllPages(async (start, end) => {
    const { data, error } = await supabase
      .from('gallery_images')
      .select('id,gallery_id,image_url,caption,sort_order,created_at,updated_at')
      .eq('gallery_id', galleryId)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .range(start, end)

    if (error) throw error
    return (data ?? []) as GalleryImage[]
  })
}

export async function addGalleryImage(
  galleryId: string,
  imageUrl: string,
): Promise<GalleryImage> {
  const { data: latest, error: latestError } = await supabase
    .from('gallery_images')
    .select('sort_order')
    .eq('gallery_id', galleryId)
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (latestError) throw latestError

  const nextOrder = typeof latest?.sort_order === 'number' ? latest.sort_order + 1 : 0

  const { data, error } = await supabase
    .from('gallery_images')
    .insert({
      gallery_id: galleryId,
      image_url: imageUrl,
      caption: null,
      sort_order: nextOrder,
    })
    .select('id,gallery_id,image_url,caption,sort_order,created_at,updated_at')
    .single()

  if (error) throw error
  return data as GalleryImage
}

export async function setGalleryCover(id: string, coverImage: string): Promise<Gallery> {
  const { data, error } = await supabase
    .from('galleries')
    .update({ cover_image: coverImage })
    .eq('id', id)
    .select(gallerySelect)
    .single()

  if (error) throw error
  return data as Gallery
}


export async function deleteGalleryImage(id: string): Promise<void> {
  const { error } = await supabase.from('gallery_images').delete().eq('id', id)
  if (error) throw error
}

export async function clearGalleryCover(id: string): Promise<void> {
  const { error } = await supabase
    .from('galleries')
    .update({ cover_image: null })
    .eq('id', id)

  if (error) throw error
}

export async function deleteGalleryRecords(id: string): Promise<void> {
  const { error: imagesError } = await supabase
    .from('gallery_images')
    .delete()
    .eq('gallery_id', id)

  if (imagesError) throw imagesError

  const { error: galleryError } = await supabase.from('galleries').delete().eq('id', id)
  if (galleryError) throw galleryError
}


const newsSelect =
  'id,team_id,match_id,title,slug,excerpt,content,cover_image,category,featured,published,published_at,created_at'
const legacyNewsSelect =
  'id,team_id,title,slug,excerpt,content,cover_image,category,featured,published,published_at,created_at'

export type CreateNewsInput = {
  title: string
  slug: string
}

export type UpdateNewsInput = {
  title: string
  slug: string
  excerpt: string | null
  content: string | null
  cover_image: string | null
  category: string | null
  team_id: string | null
  featured: boolean
  match_id: string | null
}

export async function fetchAdminNews(): Promise<NewsArticle[]> {
  const query = () => supabase.from('news')
  const result = await query().select(newsSelect)
    .order('published', { ascending: false })
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })

  if (!result.error) return (result.data ?? []) as NewsArticle[]
  if (!/match_id/.test(result.error.message)) throw result.error

  const legacy = await query().select(legacyNewsSelect)
    .order('published', { ascending: false })
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
  if (legacy.error) throw legacy.error
  return (legacy.data ?? []).map((row) => ({ ...row, match_id: null })) as NewsArticle[]
}

export async function fetchAdminNewsById(id: string): Promise<NewsArticle | null> {
  const result = await supabase.from('news')
    .select(newsSelect)
    .eq('id', id)
    .maybeSingle()
  if (!result.error) return result.data as NewsArticle | null
  if (!/match_id/.test(result.error.message)) throw result.error

  const legacy = await supabase.from('news')
    .select(legacyNewsSelect)
    .eq('id', id)
    .maybeSingle()
  if (legacy.error) throw legacy.error
  return legacy.data ? { ...legacy.data, match_id: null } as NewsArticle : null
}

export async function createNewsDraft(input: CreateNewsInput): Promise<NewsArticle> {
  const { data, error } = await supabase
    .from('news')
    .insert({
      title: input.title.trim(),
      slug: input.slug.trim(),
      excerpt: null,
      content: null,
      cover_image: null,
      category: null,
      team_id: null,
      featured: false,
      published: false,
      published_at: null,
    })
    .select(newsSelect)
    .single()

  if (error) throw error
  return data as NewsArticle
}

export async function updateNewsArticle(
  id: string,
  input: UpdateNewsInput,
): Promise<NewsArticle> {
  const { data, error } = await supabase
    .from('news')
    .update({
      title: input.title.trim(),
      slug: input.slug.trim(),
      excerpt: input.excerpt?.trim() || null,
      content: input.content?.trim() || null,
      cover_image: input.cover_image || null,
      category: input.category?.trim() || null,
      team_id: input.team_id || null,
      featured: input.featured,
      match_id: input.match_id || null,
    })
    .eq('id', id)
    .select(newsSelect)
    .single()

  if (error) throw error
  return data as NewsArticle
}

export async function setNewsPublished(
  id: string,
  published: boolean,
): Promise<NewsArticle> {
  const { data, error } = await supabase
    .from('news')
    .update({
      published,
      published_at: published ? new Date().toISOString() : null,
    })
    .eq('id', id)
    .select(newsSelect)
    .single()

  if (error) throw error
  return data as NewsArticle
}

export async function setNewsCover(
  id: string,
  coverImage: string | null,
): Promise<NewsArticle> {
  const { data, error } = await supabase
    .from('news')
    .update({ cover_image: coverImage })
    .eq('id', id)
    .select(newsSelect)
    .single()

  if (error) throw error
  return data as NewsArticle
}

export async function deleteNewsArticle(id: string): Promise<void> {
  const { error } = await supabase.from('news').delete().eq('id', id)
  if (error) throw error
}


const newsMediaSelect = 'id,news_id,media_type,media_url,sort_order,created_at'

export async function fetchAdminNewsMedia(newsId: string): Promise<NewsMedia[]> {
  const { data, error } = await supabase
    .from('news_media')
    .select(newsMediaSelect)
    .eq('news_id', newsId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error && ['42P01', 'PGRST205'].includes(error.code ?? '')) return []
  if (error) throw error
  return (data ?? []) as NewsMedia[]
}

export async function addNewsMedia(
  newsId: string,
  mediaType: NewsMedia['media_type'],
  mediaUrl: string,
): Promise<NewsMedia> {
  const { data: lastMedia, error: orderError } = await supabase
    .from('news_media')
    .select('sort_order')
    .eq('news_id', newsId)
    .order('sort_order', { ascending: false })
    .limit(1)
  if (orderError) throw orderError
  const nextOrder = (lastMedia?.[0]?.sort_order ?? -1) + 1
  const { data, error } = await supabase
    .from('news_media')
    .insert({ news_id: newsId, media_type: mediaType, media_url: mediaUrl, sort_order: nextOrder })
    .select(newsMediaSelect)
    .single()
  if (error) throw error
  return data as NewsMedia
}

export async function deleteNewsMedia(id: string): Promise<void> {
  const { error } = await supabase.from('news_media').delete().eq('id', id)
  if (error) throw error
}

export async function fetchNewsMatchOptions(teamId?: string): Promise<NewsMatchOption[]> {
  const fields = 'id,team_id,home_team_name,away_team_name,playing_at,score_home,score_away,final_score'
  const now = new Date().toISOString()
  let played = supabase.from('matches').select(fields)
    .lte('playing_at', now).order('playing_at', { ascending: false }).limit(60)
  let upcoming = supabase.from('matches').select(fields)
    .gt('playing_at', now).order('playing_at', { ascending: true }).limit(60)

  if (teamId) {
    played = played.eq('team_id', teamId)
    upcoming = upcoming.eq('team_id', teamId)
  }

  const [past, future] = await Promise.all([played, upcoming])
  if (past.error) throw past.error
  if (future.error) throw future.error
  return [...(future.data ?? []), ...(past.data ?? [])] as NewsMatchOption[]
}

// Ordinary authenticated users must not be able to read minors' birth dates
// just by using a browser's publishable key. The editor gets DOB only through
// the permission-checked RPC below.
const playerSelect =
  'id,team_id,facr_player_id,first_name,last_name,number,position,photo_url,facr_photo_url,bio,matches_count,goals_count,yellow_cards,red_cards,active,sort_order'

export type CreatePlayerInput = {
  team_id: string
  first_name: string
  last_name: string
  number?: number | null
  position?: string | null
}

export type UpdatePlayerProfileInput = {
  first_name?: string | null
  last_name?: string | null
  number: number | null
  position: string | null
  photo_url: string | null
  bio: string | null
  active: boolean
  sort_order: number | null
}

export async function createPlayer(input: CreatePlayerInput): Promise<Player> {
  const { data, error } = await supabase
    .from('players')
    .insert({
      team_id: input.team_id,
      facr_player_id: null,
      first_name: input.first_name.trim(),
      last_name: input.last_name.trim(),
      number: input.number ?? null,
      position: input.position?.trim() || null,
      photo_url: null,
      bio: null,
      active: true,
      sort_order: null,
    })
    .select(playerSelect)
    .single()

  if (error) throw error
  return data as Player
}

export async function fetchAdminPlayers(teamId?: string): Promise<Player[]> {
  const [playersResult, teamsResult] = await Promise.all([
    supabase
      .from('players')
      .select(playerSelect)
      .order('sort_order', { ascending: true, nullsFirst: false })
      .order('last_name', { ascending: true })
      .order('first_name', { ascending: true }),
    supabase
      .from('teams')
      .select('id,name,short_name,slug,category,logo_url,active,sort_order,season')
      .eq('active', true),
  ])

  if (playersResult.error) throw playersResult.error
  if (teamsResult.error) throw teamsResult.error

  const canonicalPlayers = preferDorostOverMen(
    (playersResult.data ?? []) as Player[],
    (teamsResult.data ?? []) as Team[],
  )

  return teamId
    ? canonicalPlayers.filter((player) => player.team_id === teamId)
    : canonicalPlayers
}

export async function fetchAdminPlayerById(id: string): Promise<Player | null> {
  const { data, error } = await supabase
    .from('players')
    .select(playerSelect)
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  if (!data) return null

  const { data: birthDate, error: birthDateError } = await supabase.rpc(
    'nfc_admin_player_birth_date',
    { p_player_id: id },
  )

  if (birthDateError) {
    // During rollout the frontend can precede the security migration. Only
    // use the legacy read when the RPC itself is not installed yet.
    if (!['PGRST202', '42883'].includes(birthDateError.code ?? '')) {
      throw birthDateError
    }
    const legacy = await supabase.from('players').select('birth_date').eq('id', id).maybeSingle()
    if (legacy.error) throw legacy.error
    return { ...data, birth_date: legacy.data?.birth_date ?? null } as Player
  }

  return { ...data, birth_date: birthDate ?? null } as Player
}

export async function updatePlayerProfile(
  id: string,
  input: UpdatePlayerProfileInput,
): Promise<Player> {
  const { data, error } = await supabase
    .from('players')
    .update({
      ...(input.first_name !== undefined ? { first_name: input.first_name?.trim() || null } : {}),
      ...(input.last_name !== undefined ? { last_name: input.last_name?.trim() || null } : {}),
      number: input.number,
      position: input.position?.trim() || null,
      photo_url: input.photo_url || null,
      bio: input.bio?.trim() || null,
      active: input.active,
      sort_order: input.sort_order,
    })
    .eq('id', id)
    .select(playerSelect)
    .single()

  if (error) throw error
  return data as Player
}

export async function setPlayerPhoto(id: string, photoUrl: string | null): Promise<Player> {
  const { data, error } = await supabase
    .from('players')
    .update({ photo_url: photoUrl })
    .eq('id', id)
    .select(playerSelect)
    .single()

  if (error) throw error
  return data as Player
}


const staffSelect =
  'id,team_id,facr_person_id,name,role,photo_url,bio,active,sort_order'

export type CreateStaffInput = {
  team_id: string
  name: string
  role?: string | null
}

export type UpdateStaffInput = {
  name?: string | null
  role: string | null
  photo_url: string | null
  bio: string | null
  active: boolean
  sort_order: number | null
}

export async function fetchAdminStaff(teamId?: string): Promise<Staff[]> {
  let query = supabase
    .from('staff')
    .select(staffSelect)
    .order('sort_order', { ascending: true, nullsFirst: false })
    .order('name', { ascending: true })

  if (teamId) query = query.eq('team_id', teamId)

  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as Staff[]
}

export async function fetchAdminStaffById(id: string): Promise<Staff | null> {
  const { data, error } = await supabase
    .from('staff')
    .select(staffSelect)
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return data as Staff | null
}

export async function createStaffMember(input: CreateStaffInput): Promise<Staff> {
  const { data: latest, error: latestError } = await supabase
    .from('staff')
    .select('sort_order')
    .eq('team_id', input.team_id)
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (latestError) throw latestError

  const nextSortOrder =
    typeof latest?.sort_order === 'number' ? latest.sort_order + 1 : 0

  const { data, error } = await supabase
    .from('staff')
    .insert({
      team_id: input.team_id,
      facr_person_id: null,
      name: input.name.trim(),
      role: input.role?.trim() || null,
      photo_url: null,
      bio: null,
      active: true,
      sort_order: nextSortOrder,
    })
    .select(staffSelect)
    .single()

  if (error) throw error
  return data as Staff
}

export async function updateStaffMember(
  id: string,
  input: UpdateStaffInput,
): Promise<Staff> {
  const { data, error } = await supabase
    .from('staff')
    .update({
      ...(input.name !== undefined ? { name: input.name?.trim() || null } : {}),
      role: input.role?.trim() || null,
      photo_url: input.photo_url || null,
      bio: input.bio?.trim() || null,
      active: input.active,
      sort_order: input.sort_order,
    })
    .eq('id', id)
    .select(staffSelect)
    .single()

  if (error) throw error
  return data as Staff
}

export async function setStaffPhoto(id: string, photoUrl: string | null): Promise<Staff> {
  const { data, error } = await supabase
    .from('staff')
    .update({ photo_url: photoUrl })
    .eq('id', id)
    .select(staffSelect)
    .single()

  if (error) throw error
  return data as Staff
}

export async function deleteStaffMember(id: string): Promise<void> {
  const { error } = await supabase.from('staff').delete().eq('id', id)
  if (error) throw error
}
