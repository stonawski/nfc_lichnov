# DESIGN.md · NFC Lichnov

Vizuální identita webu, grafik a nástěnek NFC Lichnov, z.s. Verze 1, prosinec 2026. Tenhle soubor je závazný pro každou změnu UI; brand board (PNG) je jeho vizuální podoba.

## 1. Principy

1. Fotka nese stránku. Zelená je akcent, ne tapeta. Na fotce je dovolený jen tmavý přechod kvůli čitelnosti, nikdy zelený filtr.
2. Data jsou obsah. Příští zápas, odpočet, výsledek, tabulka, střelci. Čísla velká, tučná, tabulkové číslice.
3. Klidný, ne křiklavý. Nadpisy ve větné sazbě. Verzálky jen na štítcích, v navigaci a v hlavičkách karet. Žádné stíny, žádné zaoblení přes 2 px, žádné přechody mimo fotky.

## 2. Tokeny

```css
:root {
  --color-club-green: #00923F;  /* akcenty, štítky, pruhy, podtržení */
  --color-green-deep: #006B2E;  /* plná tlačítka, „doma/venku" na papíru */
  --color-forest:     #0F3B2A;  /* header, patička, karty zápasů, panely */
  --color-forest-2:   #0B2E1F;  /* vnitřní plochy v lesní, číslice odpočtu */
  --color-paper:      #FAF8F3;  /* pozadí stránek */
  --color-paper-2:    #F2EEE4;  /* střídavé sekce */
  --color-ink:        #1F1A17;  /* text, přechody na fotkách */
  --color-white:      #FFFFFF;  /* jen text na zelených plochách */
  --color-line:       rgb(31 26 23 / 0.15);
  --color-error:      #B3261E;  /* chyby formulářů, zrušené zápasy */

  --team-muzi: #00923F; --team-dorost: #1F6FB2; --team-starsi-zaci: #C0392B;
  --team-starsi-pripravka: #E67E22; --team-mladsi-pripravka: #8E44AD; --team-predpripravka: #16A085;
}
```

Poměr na stránce přibližně: papír 52 %, lesní 22 %, inkoust 14 %, klubová zelená 8 %, tmavá zelená 4 %.

### Kontrast (WCAG AA, 4.5:1 pro běžný text)

| Kombinace | Poměr | Použití |
|---|---|---|
| papír na lesní | 12.6 | text v kartách a patičce |
| lesní na papíru | 11.9 | nadpisy sekcí |
| bílá na green-deep | 6.7 | plná tlačítka |
| černá na klubové zelené | 5.2 | text štítků (chip) |
| bílá na klubové zelené | 4.05 | jen text od 19 px tučně |
| klubová zelená na lesní | 3.1 | jen skóre 44 px (výhra), nikdy běžný text |
| lesní na klubové zelené | 3.1 | nikdy |

Barva týmu je dekorativní: levý proužek štítku, tečka v hlavičce karty, barva události v kalendáři. Nikdy plocha, nikdy barva textu.

## 3. Typografie

Figtree variable (OFL, self-hosted, wght 300 až 900). Jeden font pro display i text. Nikdy Inter, Roboto, Arial ani systémové fonty pro viditelný text. Nikdy font z externího CDN.

| Styl | Velikost | Váha | Tracking | Řádkování | Sazba |
|---|---|---|---|---|---|
| display-xl | clamp(40px, 5vw, 72px) | 800 | -0.03em | 1.05 | věta |
| display-lg | clamp(32px, 3.6vw, 48px) | 800 | -0.025em | 1.10 | věta |
| display-md | clamp(22px, 2vw, 28px) | 700 | -0.015em | 1.20 | věta |
| skóre | 28 až 44 px | 900 | -0.02em | 1 | tabular-nums |
| číslo (fakta) | jako display-xl, clamp(40px, 5vw, 72px) | 900 | -0.02em | 1 | tabular-nums |
| eyebrow / štítek | 13px | 700 | +0.06 až +0.10em | 1 | VERZÁLKY |
| body-lg | 20px | 400 | 0 | 1.5 | |
| body | 18px (17px pod 768px) | 400 / 500 | 0 | 1.55 | |
| small | 15px | 400 | 0 | 1.4 | |
| tlačítko | 16px | 700 | +0.02em | 1 | věta |

Časy a skóre vždy `font-variant-numeric: tabular-nums`. Italic jen v citacích rich textu.

## 4. Logo

- Jediné logo je kruhový znak (1994). Nepřekresluje se, nemění se font v prstenci, míč zůstává.
- Varianty: plnobarevná (papír i lesní podklad), jednobarevná tmavá (#1F1A17, tisk, razítko), jednobarevná světlá (#FAF8F3, výšivka na tmavém). Soubory v `public/brand/`.
- Ochranná zóna 1/8 průměru. Minimum 24 px na obrazovce, 15 mm v tisku. Header 56 px (mobil 44 px), patička 64 px.
- Favicon: zjednodušený znak bez textu v prstenci.
- Slovní značka „NFC Lichnov" (Figtree 700). Plný název „NFC Lichnov, z.s." jen v patičce a dokumentech.
- Zakázáno: deformace, otočení, stín, obrys, znak jako vodoznak přes fotky hráčů, znak na trávě bez podkladu.

## 5. Fotografie

- Vždy Lichnov: zápas, trénink, areál, klubovna, ples. Nikdy fotobanka v produkci. Dočasné placeholdery jsou označené a před spuštěním se vymění.
- Žádné barevné filtry. Jediný zásah: přechod do inkoustu pod textem. Zespodu: 85 % u spodního okraje, 64 % ve 62 % výšky (měřeno odspodu), 0 % u horního okraje. Zleva: 60 % u levého okraje, 0 % na 55 % šířky. Požadavek: nejsvětlejší místo pod jakýmkoli textem má aspoň 65 % inkoustu, tedy kontrast papírového textu nejméně 5.0:1 i na bílé fotce.
- Ořezy: hero 16:9 (mobil 4:5), dlaždice 4:3, tým 3:2, hráč 1:1, OG 1200×630.
- Mládež: obličeje zblízka jen se souhlasem rodičů evidovaným v adminu (`consent`). Bez souhlasu záběry zezadu, z dálky, nebo bez dětí.
- Fallback bez fotky: lesní plocha se znakem v 8 % krytí v pravém dolním rohu. Nikdy šedý obdélník, nikdy ikona fotoaparátu.
- Loga soupeřů a fotky hráčů mužů přicházejí z FAČR; bez loga se zobrazí lesní čtverec s iniciálami klubu (Figtree 800, papír).

## 6. Komponenty

**Header**: lesní pozadí, 4px pruh klubové zelené nahoře, logo 56 px statické, navigace 17 px / 700 / verzálky / papír, aktivní položka s podtržením klubovou zelenou pod textem. Ikony sítí 18 px, „E-shop" za svislou linkou. Mobil: celoobrazovkové menu v lesní.

**Hero (homepage)**: nejnovější článek, fotka přes celou šířku, min 640 px, max 85svh. Štítek kategorie, display-xl v papíru, tlačítko „Přečíst více ›" (papír, lesní text). Bez panelu zápasu, bez zelené.

**Karta „Následující zápas"**: lesní, 1px okraj forest-2, hlavička 13px verzálky s tečkou barvy týmu, kolo a celý název soutěže. Znaky obou klubů, mezi nimi flip odpočet (DNY HOD MIN SEK, číslice Figtree 900, 40 px desktop / 28 px mobil, forest-2 pozadí, vlasová linka uprostřed, flip 400 ms, pod `prefers-reduced-motion` bez flipu). „doma/venku" v #7FD6A3 na lesní. Po výkopu „Právě se hraje" 120 minut, pak další zápas.

**Karta „Odehrané zápasy"**: dva poslední výsledky vedle sebe, skóre 44 px / 900: klubová zelená při výhře, papír při remíze, papír 70 % při prohře. Pod skóre střelci nebo hřiště a diváci, odkaz „Report ›" nebo „Detail ›".

**Řádek zápasu**: 64 px, sloupce skóre nebo čas (96 px, tabular), štítek týmu (180 px, obrys lesní, levý proužek 4 px v barvě týmu), soupeř (flex) se střelci v small pod ním, „doma/venku" s 3px pruhem klubové zelené, kolo vpravo (title = celý název soutěže). Mobil: stohované, druhý řádek „doma · 9. kolo".

**Dlaždice článku / týmu**: fotka 4:3, přechod do inkoustu od poloviny, štítek, display-md v papíru, datum small papír 80 %. Celá dlaždice je odkaz. Hover: scale 1.02, 300 ms.

**Štítek (chip)**: klubová zelená, černý text, 13px / 700 / verzálky / +0.06em, padding 6×12, bez zaoblení. Varianty: obrys lesní (týmy), papír (na lesní).

**Tlačítka**: 16px / 700, padding 14×22, bez zaoblení. solid = green-deep + bílá; forest = lesní + papír; paper = papír + lesní (na fotce a lesní); outline = 2px inkoust; link = text + 2px podtržení klubovou zelenou. Šipka „›" jen u primárních akcí.

**Formuláře**: pole na papíru, 1px linka, focus 2px klubová zelená, chyby v --color-error, popisky eyebrow. Úspěch nahradí formulář textem display-md „Díky, ozveme se."

**Patička**: lesní, forest-2 horní linka, logo 64 px, tři sloupce (Klub, Kontakt, Sledujte nás) s popisky 13px verzálky papír 70 %, spodní řádek © a „Web: spacekf.com" small papír 70 %.

**Pohyb**: 150 až 300 ms, `cubic-bezier(0.22, 1, 0.36, 1)`, žádný parallax, vše vypnuté pod `prefers-reduced-motion`.

## 7. Grafiky na sítě a nástěnku

Tři šablony, vždy s fotkou: Konec zápasu (skóre), Pozvánka (soupeř, den, čas), Program víkendu (seznam). Formáty 1080×1350 (4:5), 1080×1920 (story), A4 na výšku (nástěnka, text o třetinu větší, QR na program vpravo dole).

Skladba: znak vlevo nahoře stejné velikosti ve všech šablonách, štítek s typem, text v papíru, skóre nebo čas Figtree 900, přechod do lesní zelené zespodu s krytím 60 až 95 % podle fotky (ovládací prvek pro uživatele). Soupeř celým názvem. Žádné emoji, žádné vykřičníky.

## 8. Jazyk

Krátké věty, přítomný čas. Tykání ve výzvách rodičům a dětem („Přiveď dítě na fotbal"), vykání v kontaktech a dokumentech. Výsledek z pohledu čtenáře: nejdřív kdo s kým, pak skóre. Česká typografie: uvozovky „ ", nikdy pomlčky místo vět, žádné verzálky pro důraz, žádné emoji v nadpisech, žádné fráze z tiskových zpráv.

## 9. Zakázáno

Glassmorphism, stíny, zaoblení přes 2 px, přechody mimo fotky a odpočet, zelený překryv na fotkách, Inter a systémové fonty, ikony v kroužcích jako dekorace, symetrické mřížky karet s obrysy, verzálkové nadpisy, kódy soutěží („MLP A") místo názvů, fotobanka v produkci, emoji.

Výjimka: jemný přechod do papíru na okraji vodorovně posuvného řádku (např. přepínač týmů na mobilu), jen jako náznak dalšího obsahu.
