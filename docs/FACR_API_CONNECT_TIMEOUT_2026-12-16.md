# FAČR synchronizace — výpadek síťového spojení od 11. 12. 2026

**Datum analýzy:** 16. 12. 2026  
**Dotčená Edge Function:** `sync-team` (první krok `sync-all`)  
**Cílový server:** `https://is.mobil-api.fotbal.cz/v1`

## Ověřená pozorování

| Den | Celkový import | `sync_matches` | Doba |
| --- | --- | --- | --- |
| 10. 12. | úspěšně dokončen | pět úspěšných týmových importů | ~0,2–1,4 s / tým |
| 11.–16. 12. | šest záznamů `sync_all` zůstalo ve stavu `running` | celkem 12 chyb | 131–133 s / pokus |

Ze skutečných Edge Logs dne 16. 12., přibližně 19:00 UTC:

- `sync-team` zkusila `/v1/matches?competition_id=72171&...&page=1`; `fetch()` selhal na `tcp connect error: Connection timed out (os error 110)`. Před HTTP odpovědí se tedy neověřuje FAČR token; není zde potvrzené `401 Unauthorized`.
- Totéž se stalo u soutěže `72295`. `sync-team` se ukončovala jako HTTP 500 zhruba po 136 sekundách.
- `sync-all` se pak ukončila chybou platformy **546** po cca 153 sekundách bez dokončení aktualizace `sync_logs`. Podle dokumentace Supabase znamená 546 vyčerpání prostředků workeru, typicky limit délky běhu.
- Obě nasazené funkce měly verze z 18.–19. září 2026, tedy byly beze změny i v období 10.–11. prosince.
- Konfigurace `pg_cron` je správná: `nfc-sync-all-18utc` a `nfc-sync-all-19utc`, oba úkoly předávají `scheduled:true`; jen odpovídající čas 20:00 `Europe/Prague` pokračuje.

**Neověřeno:** zda se FAČR endpoint nedaří připojit všem klientům, nebo zda cílový firewall blokuje odchozí adresy ze Supabase regionu `eu-west-1`. Z prostředí použitého pro analýzu nebyl k dispozici nezávislý HTTPS test s funkčním DNS, takže ho nelze vydávat za potvrzení globálního výpadku. Žádné diagnostické volání s produkčním bearer tokenem nebylo provedeno.

## Připravená stabilizační oprava

Ve větvi `chatgpt/facr-sync-timeout-recovery`:

1. `sync-team` a `sync-standings` ukončí čekání na jednu HTTP odpověď FAČR maximálně po 15 sekundách; `sync-match-details` po 20 sekundách. Celá dávka má navíc vlastní 100sekundový bezpečnostní rozpočet.
2. `sync-all` má celkový limit 105 sekund a maximálně 30 sekund na volanou podfunkci (nebo kratší podle zbývajícího času). Tím nechává rezervu na zápis `error` do `sync_logs` ještě před limitem platformy.
3. Po síťovém timeoutu je výsledkem HTTP 503 z podfunkce a `sync_all` zapíše `status: error` místo trvale rozpracovaného běhu. **Nezvyšovat automaticky počet retry**, jinak by se opakovaly stejné síťově zablokované požadavky.
4. Normální úspěšný import, pokud upstream opět začne odpovídat, používá původní algoritmus zápisů. Cron joby a přístupové secrets se nemění.

**Tato oprava neřeší samotnou dostupnost upstreamu** a dokud není nasazena, neovlivní živé `sync_all`. Neprovádět opakovaný manuální sync bez odstranění přenosové chyby. Zápisy z 11.–16. prosince se nemění, aby se nesimulovaly časy dokončení.

## Bezpečný další postup

1. Nechat nové Edge Functions projít review. Na stagingu ověřit, že krátký síťový timeout vytvoří korektní `sync_logs.error`, a že běžný úspěšný import stále funguje.
2. Nasazovat funkce v pořadí **`sync-team` / `sync-standings` / `sync-match-details`** a nakonec **`sync-all`**; na produkci nezměnit `verify_jwt=true`, `SYNC_SECRET` ani `FACR_BEARER_TOKEN`.
3. Ověřit po příštím plánovaném běhu, že `sync_all` je `success` nebo `error` s `finished_at`, nikoliv `running`. Měřit délku a počet uložených zápasů.
4. **Zjistit upstream dostupnost:** kontaktovat technickou podporu/provozovatele FAČR API s datem změny a úplnou síťovou chybou, cílem `is.mobil-api.fotbal.cz:443` a regionem Supabase `eu-west-1`. Požádat o kontrolu změn firewallu, dostupnosti serveru a případného blokování cloudových IP. **Nesdělovat jim tokeny ani service-role klíče.**
5. Pokud se potvrdí omezení odchozí komunikace z hostované Supabase Edge, řešit oficiální povolení na straně FAČR nebo provoz synchronizace z autorizovaného prostředí se schválenou síťovou adresou. Nesnažit se obejít jejich přístupová pravidla.

## Užitečné odkazy

- [Supabase — Edge Functions limits](https://supabase.com/docs/guides/functions/limits)
- [Supabase — Edge Functions status 546](https://supabase.com/kb/troubleshooting/edge-function-546-error-response)
- [Supabase — Edge Functions logs](https://supabase.com/docs/guides/functions/logging)
- [FAČR administrace](https://is.fotbal.cz/)
