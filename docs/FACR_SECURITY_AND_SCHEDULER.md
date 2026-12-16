# FAČR: verzování, pg_cron, bezpečnost hráčů a RLS

**Ověřeno proti živému projektu NFCLichnov: 16. 12. 2026.**

## Zdrojové kódy synchronizace

Všechna čtyři nasazená exportovaná `source/index.ts` jsou ve větvi `chatgpt/facr-data-privacy-hardening`, PR #44, soubory:

- `supabase/functions/sync-all/index.ts`
- `supabase/functions/sync-team/index.ts`
- `supabase/functions/sync-standings/index.ts`
- `supabase/functions/sync-match-details/index.ts`

U všech byla ověřena přesná shoda Git blob SHA s archivem ze Supabase Dashboardu. Kód není předělávaný ani znovu nasazený. Hodnoty `SYNC_SECRET`, `FACR_BEARER_TOKEN` a `SUPABASE_SERVICE_ROLE_KEY` nejsou verzované; zůstávají v Supabase Secrets.

## Způsob a čas spouštění — zjištěno z produkční databáze

**Ověřeno: pg_cron**, nikoliv cron-job.org nebo GitHub Actions.

| jobid | Název | Cron UTC | Aktivní |
| --- | --- | --- | --- |
| 1 | `nfc-sync-all-18utc` | `0 18 * * *` | ano |
| 2 | `nfc-sync-all-19utc` | `0 19 * * *` | ano |

Oba posílají `scheduled: true`. `sync-all` v takovém případě pokračuje pouze v hodině **20:00 Europe/Prague**. V létě odpovídá 18:00 UTC, v zimě 19:00 UTC, druhý běh se bezpečně přeskočí. V `cron.job_run_details` je za posledních sedm dní zaznamenáno 7 úspěšných spuštění každého jobu.

**Důležité — samostatná chyba FAČR synchronizace:** Stav úlohy v `pg_cron` potvrzuje jen odeslání požadavku, nikoli dokončení FAČR synchronizace. V `public.sync_logs` bylo při auditu **6 posledních `sync_all` běhů stále ve stavu `running` (11.–16. 12. 2026)** a v `sync_matches` bylo 12 chyb typu **timeout**, vždy dvakrát denně. Poslední plně úspěšný `sync_all` byl z 10. 12. 2026. **Nejde o prokázaný problém s tokenem**; konkrétní příčinu latence nebo nedostupnosti FAČR API je nutné zjistit z Edge Logs a případné síťové diagnostiky. Cron není potřeba znovu zakládat ani ručně měnit.

Pro bezpečné kontroly bez výpisu cron příkazů (mohou obsahovat tajné hlavičky) slouží `supabase/audit/20261216_facr_security_and_scheduler.sql`.

## Stav zabezpečení — před nasazením SQL

- Všech **18 tabulek** ve `public` má RLS zapnuté (ověřeno dotazem na `pg_class`).
- `anon` a `authenticated` stále mají efektivní `SELECT` na `players.birth_date` i sedm `source_payload` sloupců v `players`, `teams`, `matches`, `match_events`, `match_players`, `standings` a `staff`.
- `match_players` a `news_media` mají navíc zbytečné `anon` zápisové GRANTy; RLS již omezuje skutečné zápisy.
- `staff` má dvě veřejné SELECT policy: správnou pro aktivní členy a zbytečně širokou `staff public read` s `USING (true)`. Před auditem nebyly v tabulce neaktivní záznamy, ale pravidlo by je mohlo zpřístupnit později.
- Ostatní dostupné politiky publikování článků/alb, galerie, profilů a editora již rozlišují veřejné čtení od oprávněných zápisů. Bezpečnostní scanner navíc hlásil 7 volatelných `SECURITY DEFINER` funkcí a vypnutou ochranu uniklých hesel. Tyto **oddělené** nálezy vyžadují zvláštní vyhodnocení; automaticky nerušit triggerové funkce nebo CMS permission RPC.

## Oprava v PR #44

Migrace `supabase/migrations/20261216190000_facr_privacy_and_rls.sql` byla **přepsána pro skutečné schéma** a je cílená:

1. U citlivých tabulek odebere tabulkový `SELECT` pro browserové role, odstraní možné jednotlivé granty na `source_payload` a `birth_date` a vrátí pouze dříve přístupné **bezpečné sloupce**. Service-role přístup a vlastní data zůstávají nedotčeny.
2. Vytvoří `SECURITY INVOKER` pohledy `nfc_public_match_events` a `nfc_public_match_players` (a případné další existující zápasové tabulky) bez raw dat; frontend je již používá.
3. Přidá `nfc_admin_player_birth_date(uuid)`. Funkce vyžaduje přihlášeného uživatele s právy `can_edit_content()`, anonym ji nemůže volat.
4. Odebere `anon` INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER ze všech veřejných tabulek, **bez přepisování existujících RLS write policies**.
5. Odstraní jen širokou `staff public read` policy. Stávající `Public read active staff` a admin policies zůstávají.
6. V jednom SQL `BEGIN/COMMIT` provede důslednou následnou kontrolu citlivých sloupců, RLS všech tabulek a zápisů `anon`. Při selhání se transakce celá vrátí zpět.

**Důležité pro nasazení:** nasadit nový frontend z PR #44 **před** databázovým omezením. Starý frontend ještě používá `birth_date` a některé `SELECT *` dotazy, které po odebrání citlivých sloupců nemusí fungovat. Migraci nejdřív zkoušet na stagingu a mít připravenou zálohu. SQL migrace v GitHubu **neznamená automaticky nasazené SQL**.

## Kontrola po změnách

- Přes Supabase API s `anon` rolí požadovat `players?select=birth_date` a `matches?select=source_payload`: očekává se odmítnutí oprávnění.
- Ostatní veřejné údaje aktivních hráčů, zápasy, tabulky, média, sestavy a události musí dál fungovat.
- Editor může přes oprávněné `nfc_admin_player_birth_date(uuid)` zobrazit datum narození a upravovat profil; přihlášený ne-editor nesmí RPC využít.
- `anon` nemá žádné DML oprávnění ve schématu `public`; všech 18 tabulek má RLS.
- Ověřit následné běhy skutečné synchronizace v `sync_logs`, ne pouze `cron.job_run_details`.

Změny nesmí smazat FAČR záznamy ani vypnout současné plánování.

## Potvrzené produkční nasazení — 16. 12. 2026

**PR #44 byl úspěšně mergnut do `main` (merge commit `e1691ed`) a nová bezpečnostní SQL migrace byla nasazena v Supabase NFCLichnov.**

Přímá databázová kontrola **po nasazení**:

| Kontrola | Výsledek |
| --- | --- |
| Citlivé sloupce `birth_date` + `source_payload` | 8/8 nepřístupných pro `anon` i `authenticated` |
| Tabulky `public` s RLS | 18/18 |
| Tabulky s anonymním zápisovým GRANT | 0 |
| Bezpečné view `nfc_public_match_events` | `security_invoker=true`, bez raw payloadu |
| Bezpečné view `nfc_public_match_players` | `security_invoker=true`, bez raw payloadu |
| Editorové datum narození RPC | `anon`: EXECUTE false; `authenticated`: EXECUTE true; funkce samostatně kontroluje `can_edit_content()` |
| Přehnaně široká politika `staff public read` | odstraněna |

Kontrolní dotaz se skutečnou rolí `anon` po migraci úspěšně zobrazil počty 296 událostí, 703 účastí hráčů, 96 aktivních hráčů a 2 publikovaných alb. Nedocházelo k přímému čtení citlivých sloupců.

Původní poznámky v tomto dokumentu o *dosud nenainstalované* SQL migraci jsou historické — v produkčním projektu je nyní nainstalovaná. Může se ještě čekat na dokončení externího deploye statického frontendu; samotné `main` CI #272 sestavení ověřilo, nikoli nasazení Cloudflare.

### Provozní incident synchronizace — stále otevřený

Konfigurace `pg_cron` se nezměnila. V období 11.–16. 12. 2026 zůstalo šest `sync_all` logů ve stavu `running`; u `sync_matches` bylo v tomtéž období 12 timeout chyb. `pg_cron` úlohy jsou úspěšně spouštěné, ale FAČR import se tím nepotvrzuje. Poslední evidovaný dokončený `sync_all` měl `success` dne 10. 12. 2026.

**Příčina dosud nebyla prokázána** (API síťové timeouty versus dostupnost FAČR endpointu apod.). Kód funkcí ani tajné klíče nebyly měněny. Neprovádět opakované manuální spuštění, které by mohlo přidat souběžné dlouhé importy, bez další diagnostiky. Zkontrolovat Edge Function Logs na `sync-team` a dostupnost FAČR API, případně provést opatření pro timeouty, retry a uzavírání běhových logů po vytvoření reprodukčního testu.

### Další nezávislá doporučení z Supabase Security Advisor

Security Advisor hlásí historické veřejně spustitelné `SECURITY DEFINER` funkce (`can_edit_content`, `is_admin`, triggerové funkce atd.), rozšíření `pg_net` v `public` a vypnutou ochranu před uniklými hesly. **Tyto nálezy nebyly automaticky měněny** kvůli možné závislosti CMS a Auth; vyžadují zvláštní vyhodnocení.
