import { matchCalendar, matchCalendarFileName } from '@/components/matches/match-calendar'
import { matchHref } from '@/lib/match-view'
import { getMatchDetail } from '@/lib/matches'
import { absoluteUrl } from '@/lib/site-url'

/**
 * /zapasy/<id>/kalendar: a scheduled match as a calendar file (.ics) for „Přidat do kalendáře".
 * Phones offer to add the event, computers download the file. Played matches, matches awaiting
 * their report and unknown ids answer 404. Not cached: data comes from the 5 minute match cache.
 */
export async function GET(_request: Request, ctx: RouteContext<'/zapasy/[id]/kalendar'>) {
  const match = await getMatchDetail((await ctx.params).id)

  if (!match || match.status !== 'scheduled') {
    return new Response('Tento zápas do kalendáře přidat nejde.', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' },
    })
  }

  const body = matchCalendar(match, { url: absoluteUrl(matchHref(match)), now: new Date() })
  return new Response(body, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${matchCalendarFileName(match)}"`,
      'X-Robots-Tag': 'noindex',
    },
  })
}
