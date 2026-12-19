# NFC Lichnov web

New public website of NFC Lichnov, z.s., a Czech amateur football club. It is a Next.js frontend
on top of Daniel's existing Supabase project `honbljogigtdhidsglgg`. Supabase stays the backend:
tables, RLS, Edge Functions, auth and storage. FAČR data (fixtures, results, standings, players,
match events) is synced daily by a Supabase Edge Function; the frontend only reads it. Nothing in
Supabase changes from this repo unless a task says so explicitly.

## Stack

- Next.js 16.5 (App Router, Turbopack), React 19, TypeScript strict, `src/` dir, pnpm.
- This Next.js version differs from older docs and training data. Before using an API you are not
  sure about, read the bundled docs in `node_modules/next/dist/docs/`.
- `cacheComponents` is off: pages use route segment config such as `export const revalidate`.
- Tailwind CSS v4 via `@tailwindcss/postcss`. Tokens, type scale and utilities live in
  `src/app/globals.css`. Tailwind's default colours, shadows and radii are cleared on purpose.
- Figtree variable, self-hosted in `src/app/fonts/` (OFL), loaded with `next/font/local`.
- Supabase: `@/lib/supabase/server` (server, publishable key, no cookies, public reads) and
  `@/lib/supabase/browser` (client components). Types in `src/lib/supabase/types.ts` are
  hand-written; regenerate with `supabase gen types typescript --project-id honbljogigtdhidsglgg`
  once the CLI is available.
- Env names are documented in `.env.example`; local values live in `.env.local` (never committed).
- `supabase/` mirrors Daniel's migrations and Edge Functions (Deno). It is excluded from
  TypeScript and ESLint here.

Commands: `pnpm dev`, `pnpm build`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (vitest),
`pnpm format`, `pnpm format:check`.
CI runs install, lint, typecheck, test and build on every PR into `next`.

## Git workflow

- `main`: Daniel's live site, untouched until launch.
- `next`: integration branch of the new site. Never commit to it directly; changes land only via
  PR, squash merge.
- Every change on its own short-lived branch from `next`: `feat/<scope>-<short>`, `fix/...`,
  `chore/...`, `docs/...`. One focus per branch.
- Conventional Commits. No Co-Authored-By trailer, never mention Claude or AI in commits or PRs,
  never add collaborators.
- After a PR is squash-merged: delete the branch locally and on origin.
- Milestones get annotated tags on `next`: v0.1.0, v0.2.0, ... Launch = merge `next` into
  `main`, tag v1.0.0.
- Before any push: `gh auth switch -u spacekf` and verify with `gh auth status`.
- Reports in chat only (commit hash, PR link, 1 to 3 sentences, anything to watch). No report
  files in the repo. No screenshots saved to disk.

## Admin

- Public pages live in the `src/app/(site)` route group (header, footer); `src/app/admin` has its
  own shell. Same auth model as Daniel's old admin: a Supabase Auth session AND
  `can_edit_content()` = true; RLS write policies and the R2 Edge Functions check the same.
- `src/proxy.ts` runs for /admin only: refreshes the session, redirects visitors without one to
  /admin/prihlaseni, sets noindex and no-store. Every admin page calls `requireEditor` and every
  server action `editorForAction` (`src/lib/admin/guard.ts`); never rely on the proxy alone.
- `createAuthClient` (cookie session) is for admin code only; public pages keep `createClient`.
- Uploads: browser compresses, a server action (`createUploadUrl`, `createGalleryUploadUrl`)
  calls the `media-upload-url` Edge Function (scope `news` or `gallery`), the browser PUTs to
  R2. Gallery photos upload three at a time (`src/lib/admin/upload-queue.ts`). R2 files are
  deleted (`media-delete`) only after the save that stops using them succeeded completely, and
  only keys under `news/<article id>/` or `galleries/<gallery id>/`.
- Public news queries do not filter by `published_at`, so a published article dated in the
  future is refused (`FUTURE_PUBLISH_PROBLEM` in `src/lib/admin/article-form.ts`); there is no
  scheduled publishing. HEIC photos are tried (Safari converts them) and otherwise get an
  iPhone hint; MOV videos are refused with a YouTube hint.
- Article saves call `updateTag('news')` and `revalidatePath` for /, /aktuality and the post;
  gallery saves `updateTag('galleries')` and /, /galerie and the gallery.
- Drafts: both editors keep their unsaved values in sessionStorage of the tab (`useDraft` in
  `src/components/admin/use-draft.ts`, pure helpers in `src/lib/admin/draft.ts`), keyed per id
  (one key for a new post or gallery, whose draft keeps its id), removed once the form matches
  the saved version. On return `DraftNotice` offers „Obnovit neuložený text" or „Zahodit".
  Restored files of the lost session never join `sessionUploads`, so they are never deleted.
- Matches: editors have no write path in Supabase (no policy the old admin used, no RPC, no
  Edge Function), so there is no match editor and "Zápasy" stays greyed out in the admin nav.
  Never work around it (service role key, new policy) from this repo.

## Design

DESIGN.md is mandatory for all UI. Read it before any UI change and follow it exactly: tokens,
type scale, components, photography, language and the forbidden list.

## SEO

- The root layout sets the defaults (title template "%s | NFC Lichnov", description, Open Graph,
  Twitter card). Every public page sets its own title, description and
  `alternates.canonical`. Pages leave `openGraph` and `twitter` alone, or set them without
  `images` and keep a colocated `opengraph-image.tsx`; otherwise the share image is lost.
- Indexing: only a production build whose `NEXT_PUBLIC_SITE_URL` is nfclichnov.cz (and
  `VERCEL_ENV` unset or production) sends index; everything else is noindex (`isIndexable`).
  robots.txt answers per Host header (`robotsFor`): only nfclichnov.cz and www are open.
- Share images: `renderOgCard` in `src/lib/og.tsx` (fonts from `src/app/fonts`, covers converted
  with sharp because next/og draws WebP blank). Sitemap: `src/app/sitemap.ts` with
  `sitemapEntries` (drafts never get in, match pages of every state are in); new static pages go
  into `STATIC_PATHS`.
- Upcoming match pages offer „Přidat do kalendáře" (`/zapasy/<id>/kalendar`, an .ics built on the
  site by `src/lib/ics.ts` and `match-calendar.ts`, kickoff from `kickoff.ts`) and „Sdílet"
  (`ShareButton`: Web Share API or copy link). No calendar or share service from another host.
- JSON-LD only through `JsonLd` (`src/components/json-ld.tsx`), which escapes "<". Never put
  player names into structured data.

## Forms

- /kontakt and /nabor have public forms (`src/components/forms/`). The server actions in
  `src/lib/forms/actions.ts` send one plain-text e-mail through Resend and store nothing (no
  Supabase). Steps: honeypot and fill time (`spam.ts`), zod validation (`schema.ts`), rate limit
  per IP in memory, then `sendFormMail` (`mail.ts`).
- Env (server only, documented in `.env.example`): `RESEND_API_KEY`, `FORMS_FROM`,
  `FORMS_TO_CONTACT`, `FORMS_TO_RECRUITMENT` (recipients comma separated). Missing values never
  crash: the form shows the club e-mail and the server logs what is missing.
- The forms submit through `onSubmit` (`useFormSubmit`), not the form `action`: the fill time is
  measured in the browser, and React does not reset the fields after an error. They need
  JavaScript; without it a `noscript` note gives the club e-mail.
- Personal data stays minimal: the recruitment form asks only for the child's year of birth,
  never the full date. The team suggestion comes from `src/config/recruitment.ts` (FAČR U
  categories, season from 1 July).

## Data rules

- A played match is `state = 3`, scheduled is `state = 2`; never infer it from `final_score`
  (future matches carry 0:0). Use `MATCH_STATE` from `src/lib/match-view.ts`. Any other state
  (one `state = 1` row in 2026/2027, meaning not documented) shows as "neuvedeno" and never
  counts as a result. A `state = 2` match more than 24 h past its kickoff is `awaiting-report`
  ("čeká na zápis"): never upcoming, never a result, no kickoff time shown as if ahead.
- Match data goes through `src/lib/matches.ts` (server-only queries, cached 300 s) and
  `src/lib/match-view.ts` (pure mapping to `MatchView`, unit tested). Only played matches show
  events and lineups: other states can carry draft report data.
- Přípravky play without results: FAČR stores their played matches as 0:0. Never show a score,
  result or goals for them (`recordsScores` in `src/config/competitions.ts`).
- A draw decided by a penalty shoot-out counts as the federation counts it: `MatchView.result` is
  win or loss with `onPenalties` (`decidedResult`), shown as „pen." next to the result and the
  form circle. Form and record in the team hero only for Muži and Dorost (`showsTeamForm`).
- Readable competition names come from `src/config/competitions.ts`, not `competition_name`.
- `news.content` is plain text from the admin's textarea (blank line = new paragraph). Render it
  with `ArticleBody` (`contentParagraphs` in `src/lib/news-view.ts`), never as HTML. News data
  goes through `src/lib/news.ts`.
- Club texts live in src/content; they are not editable in the admin.
- Youth team FAČR ids live in `team_seasons`, not `teams`.
- Never select `players.birth_date` or any `source_payload` in frontend code. ESLint rejects
  string literals that name them.
- Never use `select('*')` on FAČR tables (matches, match_events, match_players, standings,
  players, staff, team_seasons, club_*). Column privileges are enforced in the database since
  16 Dec 2026; always list columns explicitly.
- `matches.playing_at` holds the Prague kickoff wall clock labelled as UTC (`15:00+00` means
  15:00 in Lichnov). Never format or compare it directly: use `src/lib/kickoff.ts`
  (`formatKickoff`, `kickoffInstant`, `toPlayingAt`).

## Privacy

- No names of youth players publicly unless consent exists; FAČR data has no consent flag, so
  youth names stay hidden. Only teams allowlisted in `src/config/teams.ts` (`showsPlayerNames`,
  today Muži) show names; everyone else is "Hráč". This covers scorers, events and lineups of
  both sides, and names are stripped in the data layer, not only in the UI.
- Gallery photos are published by the club; the site never adds names to photos of youth players.
- Public pages set no cookies and use no browser storage; the only cookies are the Supabase
  session of signed-in editors under /admin. The only browser storage is the admin editors'
  unsaved draft in sessionStorage (`useDraft`, see Admin), which the cookies section states. No analytics, tracking or third-party scripts, and
  images go through next/image, so a public page contacts no other host until a visitor clicks
  „Přehrát video" (youtube-nocookie, Vimeo dnt). That is why there is no cookie banner.
- /ochrana-osobnich-udaju (texts in `src/content/legal.ts`, cookies section `#cookies`) states
  all of this. When a form field, a processor (Resend, Vercel, Supabase, Cloudflare), a cookie
  or anything loaded from another service changes, update that file in the same PR. The form
  fields are typed records there, so a new field does not compile until it is described.

## Copy

- Czech UI copy with correct diacritics, Czech quotes „ ".
- No em dashes anywhere: UI copy, code, comments, docs, commits and PRs.
