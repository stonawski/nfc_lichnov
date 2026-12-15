# NFC Lichnov

Nový veřejný web fotbalového klubu NFC Lichnov, z.s. Frontend v Next.js nad stávajícím
Supabase projektem (tabulky, RLS, Edge Functions, auth, storage). Data FAČR se do Supabase
synchronizují jednou denně.

Větev `next` je integrační větev nového webu. Živý web běží z větve `main`.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4
- Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- pnpm

## Lokální spuštění

```bash
pnpm install
cp .env.example .env.local   # doplň hodnoty
pnpm dev
```

Web poběží na http://localhost:3000.

## Skripty

| Příkaz              | Co dělá                     |
| ------------------- | --------------------------- |
| `pnpm dev`          | vývojový server             |
| `pnpm build`        | produkční build             |
| `pnpm start`        | spuštění produkčního buildu |
| `pnpm lint`         | ESLint                      |
| `pnpm typecheck`    | kontrola typů               |
| `pnpm test`         | unit testy (Vitest)         |
| `pnpm format`       | Prettier                    |
| `pnpm format:check` | kontrola formátování        |

## Dokumenty

- `DESIGN.md`: vizuální identita, závazná pro každou změnu UI
- `CLAUDE.md`: pravidla projektu, git workflow a pravidla pro data
- `docs/`: dokumentace původního webu (audit, handover, launch checklist)
- `supabase/`: migrace a Edge Functions backendu
