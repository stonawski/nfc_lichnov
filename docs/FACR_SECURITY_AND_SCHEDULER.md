# FAČR synchronizace, ochrana osobních údajů a RLS

## Stav v repozitáři k 16. 12. 2026

- Ve větvi `chatgpt/facr-data-privacy-hardening` jsou připravené změny frontendových dotazů, databázová migrace `supabase/migrations/20261216190000_facr_privacy_and_rls.sql` a read-only kontrola `supabase/audit/20261216_facr_security_and_scheduler.sql`.
- **`sync-all` stažena z uživatelem poskytnutého exportu Supabase Dashboardu a přesně zaverzována:** `supabase/functions/sync-all/index.ts`. Kontrolní Git blob SHA `6cca45b54cfcefac5948c52df249e060707708d3` přesně odpovídá obsahu souboru `source/index.ts` ze ZIPu. **Zbývá stáhnout a zaverzovat tři nasazené podfunkce** `sync-team`, `sync-standings`, `sync-match-details`; samotná `sync-all` jejich zdrojový kód neobsahuje.
- **Spouštěč FAČR synchronizace zatím není ověřený.** V repozitáři není naplánovaný GitHub Actions workflow; `pg_cron`, cron-job.org, externí server a jiný scheduler lze rozlišit teprve kontrolou skutečného projektu.
- **Nezapisujte žádný FAČR token ani service-role klíč do GitHubu, SQL audit výsledků nebo PR komentářů.** Nasazené secrets se obnovují zvlášť.

## 1. Verzionování nasazené FAČR Edge Function

### Aktuální export: `sync-all`

Uživatel nahrál `sync-all.zip` stažený z Dashboardu. Archiv obsahuje pouze `source/index.ts`, který je přesně zkopírován do `supabase/functions/sync-all/index.ts` bez úprav a redeploye. Tajné hodnoty jsou čteny ze `SYNC_SECRET` a `SUPABASE_SERVICE_ROLE_KEY` přes `Deno.env.get`, nejsou vloženy do repozitáře.

`sync-all` postupně volá tyto **samostatně nasazené funkce**, každou pomocí POST, `Authorization: Bearer <server-only-key>` a `x-sync-secret`:

1. `sync-team` – synchronizace zápasů. Pokud selže, následující funkce pro daný tým se již nespouštějí.
2. `sync-standings` – synchronizace tabulek. Případná chyba nezastaví následující krok.
3. `sync-match-details` – detaily zápasů a hráči.

**Tyto tři funkce je nutné exportovat zvlášť.** Supabase Dashboard → Edge Functions → rozkliknout název funkce → **Download** (v pravém horním rohu). Po bezpečnostní kontrole ZIPů uložit jejich `source/index.ts` do odpovídající složky v `supabase/functions/`. Na nasazených funkcích nic neměnit.

### Zjištění k plánování

Funkce podporuje JSON parametr `{"scheduled": true}`. V tomto režimu synchronizaci provede pouze při místní hodině 20 v časové zóně `Europe/Prague`; jinak vrací `skipped: true`. **Neurčuje tím samotný cron zdroj.** Bez konfigurace `cron.job` či externího scheduleru nelze potvrdit, kdo a jak často endpoint skutečně volá. Pokud volající `scheduled` neposílá, hodinový filtr se nepoužije.

### CLI alternativa k ručnímu exportu

Použijte terminál v kořeni tohoto Git repozitáře (přístup k Supabase projektu potřebuje osobní přihlášení do CLI):

```bash
npx --yes supabase login
npx --yes supabase functions list --project-ref <PROJECT_REF>
# Nahraďte přesným názvem ze seznamu, nic nepředpokládejte.
bash scripts/download-facr-function.sh <PROJECT_REF> <EXACT_FUNCTION_NAME>
```

Poté zkontrolujte `supabase/functions/<EXACT_FUNCTION_NAME>/` včetně konfiguračních souborů a případných importů. Zkontrolujte, že nejsou přítomny tokeny, osobní údaje nebo připojovací řetězce. Až po kontrole:

```bash
git add supabase/functions/<EXACT_FUNCTION_NAME>
git commit -m "Track deployed FACR synchronization Edge Function"
```

**Důležité:** stažení nezajišťuje přesnou identitu provozní funkce automaticky, pokud ji předtím někdo editoval/deploynul jiným způsobem. Nejdříve porovnejte zdroj stažené funkce s jejím nasazením a nastavením JWT/scheduling. Při verzionování nesmí vzniknout nový deploy ani výpadek synchronizace.

Oficiální CLI používá `supabase functions download <NAME> --project-ref <PROJECT_REF> --use-api`.

## 2. Zjištění spouštěče

V Supabase SQL Editoru spusťte **pouze read-only soubor**:

```text
supabase/audit/20261216_facr_security_and_scheduler.sql
```

Poslední sekce vypíše do `NOTICE` pouze `jobid`, `jobname`, `schedule` a příznak, zda text příkazu obsahuje `facr`/`sync`. **Nevypisuje samotný `cron.job.command`**, který by mohl obsahovat tajný klíč.

- Nalezené odpovídající `cron.job` je důkazem konfigurace **pg_cron**, ne nutně úspěšného pravidelného provedení; provozní logy jsou další kontrola.
- Chybějící záznam v `cron.job` **nevylučuje** externí spouštění; zkontrolujte cron-job.org, Supabase Dashboard / Edge Function invocations, GitHub Actions (žádný `schedule:` tu nyní není) a případný externí server.
- Bez přístupu k dané konfiguraci není možné poctivě určit konkrétní scheduler ani interval.

## 3. GDPR a řízení přístupu

Migrace `supabase/migrations/20261216190000_facr_privacy_and_rls.sql`:

1. Zruší celotabulkové SELECT granty na tabulkách, které obsahují `source_payload`, a na `players` s `birth_date`. Obě browserové role (`anon`, `authenticated`) získají SELECT pouze na ostatní sloupce.
2. Vytvoří RLS-aware views `nfc_public_match_*` bez `source_payload` pro veřejné sestavy a události.
3. Přidá úzce vymezenou `nfc_admin_player_birth_date(uuid)` RPC. Datum narození se vrací pouze přihlášenému uživateli, kterému `can_edit_content()` potvrdí právo spravovat obsah.
4. Odstraní anonymní INSERT/UPDATE/DELETE z veřejného schématu a pro existující RLS tabulky vytvoří restriktivní podmínky, které dovolují browserové zápisy pouze editorům. FAČR Edge Function s `service_role` zůstává na serverové straně.
5. Zapne RLS také pro známé FAČR tabulky, kde dosud nebylo zapnuté, a zkontroluje výsledné sloupcové granty. Nepublikovaná alba a články ponechává pod stávajícími selektivními RLS pravidly.

**Bezpečné pořadí rolloutů:** otestovat na stagingu (včetně anon API a CMS), nasadit nový frontend, **bezprostředně poté** SQL migraci; SQL první může starý frontend rozbít, protože má požadavky na `birth_date` a `SELECT *` z historických událostí. Zpětný editorový fallback je určen pouze pro krátké období před migrací.

**Neexistuje důkaz úspěšného produkčního nasazení tohoto SQL jen proto, že je commitnuté.** Po nasazení znovu spusťte celý audit soubor a zkontrolujte:
- `anon_can_read = false` a `authenticated_can_read = false` pro `birth_date` a všechna `source_payload`.
- `anon_insert/anon_update/anon_delete = false` pro každou tabulku.
- `rls_enabled = true` na všech tabulkách. Tabulky mimo známé FAČR schéma, u nichž je RLS stále vypnuté, vyžadují **individuální opravnou migraci podle jejich dat**. Bez přístupu do živého DB nelze bezpečně odhadovat, které jejich řádky jsou veřejné.
- RLS pro `news`, `galleries`, `gallery_images`, `news_media` musí pořád bránit čtení nepublikovaných položek; `authenticated` bez práva editora nesmí měnit žádný obsah.

## 4. Minimální staging ověřovací scénáře

- `anon`: čte aktivní hráče bez data narození; přímý pokus `GET players?select=birth_date` musí skončit na chybě oprávnění. Přímý `GET matches?select=source_payload` musí stejně selhat.
- `authenticated` bez `can_edit_content`: nesmí číst `birth_date` ani `source_payload`, vyvolat admin datum narození RPC nebo zapisovat přes Data API.
- Editor: smí pracovat s CMS; při otevření detailu hráče vidí datum narození z RPC, změna prezentace hráče dál funguje.
- Veřejnost: detail zápasu vykreslí sestavy, střelce a události bez chyb 403 / 42703; rozpracované články a alba jsou nepřístupné.
- FAČR sync: service-role požadavky dál ukládají aktualizace; na anonymním klientovi žádný token ani surová API odpověď není dostupná.
- Opakovat kontrolu RLS a grantů po každé budoucí migraci přidávající tabulku s osobními údaji.

RLS filtruje řádky, nikoli citlivé sloupce; nutné jsou současně sloupcové granty, bezpečné SELECT dotazy a RLS. Výsledky kontroly z živé DB je potřeba ověřit, nikoli jen odvodit ze souborů v GitHubu.
