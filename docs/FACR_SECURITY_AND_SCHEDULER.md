# FAČR synchronizace, ochrana osobních údajů a RLS

## Stav v repozitáři k 16. 12. 2026

- Ve větvi `chatgpt/facr-data-privacy-hardening` jsou připravené změny frontendových dotazů, databázová migrace `supabase/migrations/20261216190000_facr_privacy_and_rls.sql` a read-only kontrola `supabase/audit/20261216_facr_security_and_scheduler.sql`.
- **Všechny čtyři nasazené FAČR Edge Functions jsou zazálohovány ve verzované podobě podle čtyř exportů Supabase Dashboardu:** `sync-all`, `sync-team`, `sync-standings` a `sync-match-details`. Jejich `source/index.ts` byly uloženy do `supabase/functions/<name>/index.ts` beze změn a kontrolní Git SHA každého souboru odpovídá ZIPu. Neproběhl redeploy.
- **Spouštěč FAČR synchronizace zatím není ověřený.** V repozitáři není naplánovaný GitHub Actions workflow; `pg_cron`, cron-job.org, externí server a jiný scheduler lze rozlišit teprve kontrolou skutečného projektu.
- **Nezapisujte žádný FAČR token ani service-role klíč do GitHubu, SQL audit výsledků nebo PR komentářů.** Nasazené secrets se obnovují zvlášť.

## 1. Verzionování nasazené FAČR Edge Function

### Kompletní export všech čtyř funkcí (16. 12. 2026)

Uživatel nahrál čtyři ZIP archivy stažené ze Supabase Dashboardu. Každý obsahoval jeden soubor `source/index.ts`, který je přesně zkopírován do `supabase/functions/<function>/index.ts` bez úprav a bez nového nasazení.

| Funkce | Kontrolní Git blob SHA (shodné s exportem) |
| --- | --- |
| `sync-all` | `6cca45b54cfcefac5948c52df249e060707708d3` |
| `sync-team` | `d32536f433b444000a0d64b49a6ef3ecba41ab05` |
| `sync-standings` | `cb9967e739b1ea062a1f772fbd701682278e1b1f` |
| `sync-match-details` | `806fd1d6f490733d1227b7478543d13b302867de` |

Všechny funkce čtou přístupové údaje přes `Deno.env.get`, žádné natvrdo zapsané hodnoty tokenů či service-role klíčů nebyly nalezeny. Názvy potřebných proměnných: `SYNC_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, a u tří podfunkcí také `FACR_BEARER_TOKEN`. Jejich **hodnoty nejsou v GitHubu**. Tento export neobsahuje konfiguraci Supabase secrets ani nastavení případného plánovače. Před obnovou nasazení je nutné tyto provozní podmínky samostatně ověřit.

`sync-all` postupně volá tyto **samostatně nasazené funkce**, každou pomocí POST, `Authorization: Bearer <server-only-key>` a `x-sync-secret`:

1. `sync-team` – synchronizace zápasů. Pokud selže, následující funkce pro daný tým se již nespouštějí.
2. `sync-standings` – synchronizace tabulek. Případná chyba nezastaví následující krok.
3. `sync-match-details` – detaily zápasů a hráči.

**Všechny tři podfunkce již byly samostatně exportovány, zkontrolovány a commitnuty.** Pro případné budoucí obnovení zálohy: Supabase Dashboard → Edge Functions → vybrat konkrétní funkci → Download. Nezaměňovat aktuální ZIP s jinou verzí deploye; po změně kódu zálohu aktualizovat.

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

Pokud dojde k novému nasazení a je potřeba obnovit export, nejprve porovnejte existující verzovanou funkci s nasazením a zabezpečte zálohu. Skript úmyslně odmítá přepis už existující složky. Pro aktualizaci zálohy si vytvořte novou větev a po kontrole:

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
