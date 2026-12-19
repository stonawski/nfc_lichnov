# DESIGN.md · NFC Lichnov

Vizuální podoba webu NFC Lichnov, z.s. Verze 2, prosinec 2026. Tenhle soubor je závazný pro každou změnu UI.

Základem je design Daniela Stonawského: Vite web na větvi `main`, živě na https://nfc-lichnov.stonawskidaniel.workers.dev/. Jeho podpis zůstává: plovoucí lišta navigace, velké zaoblené karty, tmavě zelené panely střídající se se světlým papírem, těžké display nadpisy, zelený akcent a znak klubu. Hodnoty jsou přečtené z kódu `main` (`tailwind.config.js`, `src/index.css`, `src/components`, `src/pages`) ke dni 18. 12. 2026 a sjednocené do jednoho systému tokenů. Co se oproti Danielovu webu mění a proč, shrnuje sekce 13. Verze 1 (lesní zelená, ostré hrany) už neplatí.

Co se designem nemění: datová vrstva, routy, logika adminu a pravidla v CLAUDE.md (stavy zápasů, přípravky bez výsledků, soukromí mládeže, čitelné názvy soutěží, `playing_at`). Design je musí umět zobrazit. Kde Danielův design daný stav nezná, doplňuje ho tento soubor a říká to.

**Jak číst.** Všechny hodnoty v tomto souboru platí tak, jak jsou napsané. Kde se liší od Danielova kódu, jde o rozhodnutí z prosince 2026 (dříve „Návrh úpravy NÚ-n"); odkaz NÚ-n v textu vede na řádek tabulky v sekci 13. Kde komponenta uvádí hodnotu mimo škály ze sekcí 2, 3 a 8, platí škála.

**Tokeny v kódu.** Tokeny verze 1 (`club-green`, `forest`, `paper`, `ink` a další), její utility `text-*` a komponenty jsou od prosince 2026 odstraněné; celý web včetně adminu používá jen tokeny z tohoto souboru (`src/app/globals.css`). Základní komponenty jsou v `src/components/ui/` (tlačítka, štítky, filtry a záložky, pole formulářů, kontejner, hero stránky, nadpis sekce, stavy dat, znak, ikony sítí). Typová škála (sekce 3) je v utilitách `type-*` (`type-h1`, `type-eyebrow`, `type-meta` a další), aby se nepletla s utilitami Tailwindu `text-*` pro velikost a barvu.

Kontrast je počítaný podle WCAG 2.2 (relativní jas sRGB). Průhledné plochy jsou smíchané s podkladem. Text na fotkách je měřený přímo na pixelech fotky `hero-lichnov-field.webp` s filtrem a závoji ze sekce 5.

## 1. Principy

1. Světlý, vzdušný základ. Písková stránka, krémové a bílé karty, tmavě zelené panely (brand-900) jako kontrast. Zelená `#00923F` je akcent: druhý řádek nadpisu, ikony, pruhy, tečky, fokus. Nikdy velká plocha.
2. Měkké tvary. Zaoblení a stíny jen ze škál (2.5, 2.6), plovoucí lišta z matného skla nad fotkou.
3. Areál jako kulisa. Fotka hřiště v Lichnově vpravo nahoře, rozpuštěná do pískové barvy stránky. Detailové stránky (článek, album) mají stejnou fotku s tmavým závojem.
4. Data jsou obsah. Příští zápas, výsledek, tabulka a čísla velkým písmem 900. Časy, skóre, data a tabulky vždy s tabulkovými číslicemi.
5. Nejdřív mobil. Při 390 px šířky vidí fanoušek na homepage další zápas a poslední výsledek bez dlouhého posouvání (6.2).
6. Klidný pohyb. Jen změny stavu, krátce. Žádný parallax, nic se nepřehrává samo.

## 2. Tokeny

### 2.1 Barvy

```css
:root {
  /* brand */
  --color-brand-50: #f5fff8; /* zvýrazněný řádek Lichnova, světlé štítky, box s časem výkopu */
  --color-brand-500: #00923f; /* akcentní text od 24 px (19 px tučně), ikony, pruhy, tečky, podtržení, fokus */
  --color-brand-600: #007a35; /* zelený text pod 24 px, malé zelené plochy s bílým textem (NÚ-2) */
  --color-brand-700: #14532d; /* najetí tmavých tlačítek, text na brand-50, záložní znak */
  --color-brand-900: #18352a; /* nadpisy, tmavé panely a karty, patička, aktivní filtr */
  --color-brand-950: #102b22; /* scéna aktualit, konec přechodu patičky, závoj článku, lightbox (NÚ-9) */
  --color-mint: #91d3a6; /* jediný zelený akcent na tmavých plochách: text, linky, proužky (NÚ-3) */

  /* světlé plochy (NÚ-9) */
  --color-sand-50: #faf8f3; /* pozadí stránky, theme-color */
  --color-sand-100: #f3efe6; /* střídavé sekce, najetí položek, dlaždice na bílé */
  --color-card: #fbfaf6; /* krémové karty, lišta navigace, dropdowny, mobilní menu */
  --color-white: #ffffff; /* bílé karty a sekce, pole formulářů */
  --color-sand-200: #e2ded4; /* dekorativní linky, okraje karet */

  /* text (NÚ-4, NÚ-5) */
  --color-ink-900: #202621; /* běžný text */
  --color-ink-500: #5f6862; /* doprovodný text, popisky, metadata, placeholder */
  --color-on-dark: #ffffff; /* text na tmavé, 100 % */
  --color-on-dark-muted: #bec6c3; /* bílá 72 % na brand-900, jako plná barva */
  --color-on-dark-subtle: #97a49f; /* bílá 55 % na brand-900, jako plná barva */

  /* ovládací prvky (NÚ-12) */
  --color-field-line: #80908a; /* okraj polí formuláře */
}
```

Danielův `brand-100` (definovaný, nepoužitý) se nepřebírá. Jeho jednorázové odstíny se nahrazují tokeny: sedm mátových (`#6AD094` až `#BAF0C7`) tokenem `mint`, krémové `#F7F7F2`, `#F5F2EA`, `#F4F1E9`, `#F8F4E8` tokeny `sand-100` nebo `card`, tmavé `#102B22`, `#143126`, `#10291F`, `#1B3B2F`, `rgb(9 25 19)` tokenem `brand-950`, zlatá čísla dresů `#E8D9A9` bílou na destičce (7, Pás hráčů).

Text nikdy není průhledný. Tlumený text na tmavé jsou plné barvy `on-dark-muted` a `on-dark-subtle` (bílá 72 % a 55 % spočítaná na brand-900), na světlé `ink-500`. Průhlednost je dovolená jen u ploch a linek: sklo lišty a dropdownů (card /90 až /95), linky na tmavé (bílá /10 až /16), linky na světlé (brand-900 /8 až /12), závoje na fotkách (5.3) a dekorativní záře. Výběr textu: pozadí `rgb(0 146 63 / 0.18)`, text brand-900.

Rytmus stránky: pozadí sand-50, sekce střídají bílou a sand-100, tmavé panely brand-900 sedí jako zaoblené bloky uvnitř světlých sekcí, scéna aktualit a patička jsou tmavé přes celou šířku. Patička: přechod brand-900 → brand-950 (115°) a jedna rozmazaná skvrna brand-900 vpravo nahoře jako dekorace; nic světlejšího než brand-900.

### 2.2 Stavové barvy

V Danielově kódu nejsou tokeny, bere je z výchozí palety Tailwindu. Na `next` je výchozí paleta vypnutá, proto zde dostávají jména (hodnoty beze změny).

| Token          | Hodnota   | Použití                                                         |
| -------------- | --------- | --------------------------------------------------------------- |
| `error`        | `#B91C1C` | text chyby, okraj chybného pole; 6.47 na bílé, 5.91 na error-bg |
| `error-bg`     | `#FEF2F2` | pozadí chybového stavu                                          |
| `error-line`   | `#FECACA` | okraj chybového stavu (dekorativní)                             |
| `error-accent` | `#EF4444` | proužek nad chybovým stavem (dekorativní)                       |
| `warning`      | `#B45309` | text upozornění, 4.84 na warning-bg                             |
| `warning-bg`   | `#FFFBEB` | pozadí upozornění                                               |
| `card-yellow`  | `#FACC15` | žlutá karta v zápase, text na ní ink-900                        |
| `card-red`     | `#DC2626` | červená karta v zápase, bílý text na ní 4.83                    |

### 2.3 Barvy týmů

Danielův design vlastní systém barev týmů nemá. Šest barev týmů z verze 1 zůstává:

```css
:root {
  --team-muzi: #00923f;
  --team-dorost: #1f6fb2;
  --team-starsi-zaci: #c0392b;
  --team-starsi-pripravka: #e67e22;
  --team-mladsi-pripravka: #8e44ad;
  --team-predpripravka: #16a085;
}
```

Barva týmu je jen akcent a vždy stojí vedle názvu týmu: tečka 8 px před názvem (dropdown Týmy, filtr a přepínač týmů, karta zápasu, karta týmu, štítek týmu). Nikdy plocha, nikdy barva textu, nikdy jediný nositel informace. Na tmavých plochách má tečka 2 px bílý lem (dorost, starší žáci a mladší přípravka mají na brand-900 pod 3:1).

### 2.4 Kontrast

WCAG AA: běžný text 4.5:1, velký text (od 24 px, nebo od 19 px při váze 700+) 3:1, ovládací prvky, hranice polí a fokus 3:1.

| Kombinace                        | Poměr | Použití                                       |
| -------------------------------- | ----- | --------------------------------------------- |
| ink-900 na sand-50               | 14.54 | běžný text                                    |
| brand-900 na bílé                | 13.28 | nadpisy                                       |
| brand-900 na sand-50             | 12.51 | nadpisy                                       |
| bílá na brand-900                | 13.28 | text na tmavé                                 |
| bílá na brand-700                | 9.11  | najetí tmavého tlačítka                       |
| brand-700 na brand-50            | 8.91  | světlé štítky                                 |
| mint na brand-950                | 8.68  | akcent na scéně aktualit                      |
| mint na brand-900                | 7.63  | akcent na tmavé                               |
| on-dark-muted na brand-900       | 7.62  | tlumený text na tmavé                         |
| on-dark-subtle na brand-900      | 5.15  | metadata na tmavé, nikdy na fotce             |
| ink-500 na bílé                  | 5.76  | doprovodný text                               |
| ink-500 na card                  | 5.52  | doprovodný text                               |
| ink-500 na sand-50               | 5.43  | doprovodný text                               |
| ink-500 na sand-100              | 5.02  | doprovodný text                               |
| brand-600 na bílé                | 5.48  | zelený text pod 24 px                         |
| brand-600 na brand-50            | 5.36  | zelený text pod 24 px                         |
| brand-600 na sand-50             | 5.16  | zelený text pod 24 px                         |
| brand-600 na sand-100            | 4.77  | zelený text pod 24 px                         |
| bílá na brand-600                | 5.48  | malé zelené plochy s bílým textem             |
| brand-500 na sand-50             | 3.82  | jen text od 24 px (19 px tučně), ikony, pruhy |
| brand-500 na sand-100            | 3.53  | jen text od 24 px (19 px tučně), ikony, pruhy |
| brand-500 na brand-900           | 3.28  | jen pruh a tečka; text na tmavé je vždy mint  |
| fokus brand-500 na sand-50       | 3.82  | ovládací prvek                                |
| fokus bílá na brand-900          | 13.28 | ovládací prvek na tmavé                       |
| okraj pole field-line na bílé    | 3.35  | hranice ovládacího prvku                      |
| okraj pole field-line na sand-50 | 3.15  | hranice ovládacího prvku                      |

### 2.5 Zaoblení

Jedna škála (NÚ-7). V Tailwindu `rounded-sm` až `rounded-full`.

```css
:root {
  --radius-sm: 12px;
  --radius-md: 16px;
  --radius-lg: 24px;
  --radius-xl: 32px;
  --radius-2xl: 40px;
  --radius-full: 9999px;
}
```

| Token | Role                                                                                                      |
| ----- | --------------------------------------------------------------------------------------------------------- |
| sm    | záložka v segmentové skupině, náhled v seznamu, ikonová dlaždice, destička čísla dresu, kartička události |
| md    | tlačítka (obě velikosti), pole formuláře, segmentová skupina, fotka v článku, znak v bílé dlaždici        |
| lg    | lišta navigace, dropdown, panel filtrů, fotka v albu, lightbox, box výkopu, vnitřní pole tabulky, řádek   |
| xl    | karty (zápas, aktualita, album, tým, kontakt, prázdný a chybový stav), mobilní menu                       |
| 2xl   | velké panely (tabulka v tmavém panelu, nejbližší zápas, hero detailu zápasu, galerie moment)              |
| full  | štítek, filtr, ikonové tlačítko, znak, avatar, kruhy formy, šipka v kartě alba                            |

Pod 640 px se karty a panely zaoblují o stupeň méně (xl → lg, 2xl → xl), aby rohy neubíraly obsah.

### 2.6 Stíny

Čtyři tokeny (NÚ-8), vždy v barvě brand-900. Jiné stíny ani černé stíny se nepoužívají.

```css
:root {
  --shadow-sm: 0 8px 24px rgb(24 53 42 / 0.06); /* segmentová skupina, malé karty, světlá tlačítka při najetí */
  --shadow-soft: 0 18px 60px rgb(24 53 42 / 0.08); /* karty při najetí, dropdowny, světlé panely */
  --shadow-lg: 0 24px 70px rgb(24 53 42 / 0.16); /* tmavé karty, velké panely, fotka v lightboxu, znak na fotce */
  --shadow-nav: 0 10px 40px rgb(24 53 42 / 0.07); /* lišta navigace; při najetí shadow-soft */
}
```

### 2.7 Mezery

Základní jednotka 4 px (výchozí škála Tailwindu). Používané hodnoty: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96 a 128 px. Mezery mimo násobky 4 px se nepoužívají (žádné `py-[13px]`). Výšky a šířky prvků (karty, dlaždice, ikony) jsou také násobky 4 px, šířky obsahu (6.1) jsou výjimka.

## 3. Typografie

Figtree variable (OFL), self-hosted z `src/app/fonts/` přes `next/font/local`, váhy 400 až 900. Jediná rodina pro display i text (NÚ-1). Daniel měl ve stacku Inter, ale nikde ho nenačítal, takže se jeho web zobrazoval v Segoe UI, Avenir Next nebo Robotu; Figtree je načtený vždy a sazba vypadá všude stejně. Vyhlazování `antialiased`, `font-synthesis: none`, `text-rendering: optimizeLegibility`. Kurzíva se nepoužívá.

Typová škála (NÚ-6, NÚ-15). Velikosti textu jsou jen 12, 14, 16, 18, 20, 24, 30, 36, 48 a 60 px plus display clampy.

Hodnoty v px platí pro výchozí velikost písma prohlížeče (16 px). V kódu jsou všechny velikosti písma v rem (16 px = 1rem: utility `type-*`, jinde `text-[0.875rem]`, nikdy `text-[14px]`), takže větší písmo nastavené v prohlížeči zvětší text spolu s mezerami. Prvky, které musí s větším písmem přestat stát vedle sebe, se přepínají podle rem (dotaz na šířku lišty v headeru, `basis-*`), ne podle px.

\* Spodní mez H1 je v kódu `min(3rem, 16vw − 0.4rem)`: 48 px od šířky 338 px, na užším telefonu (nebo s větším písmem) menší, aby se slovo jako „předpřípravky" vešlo do sloupce celé.

| Styl             | Velikost                         | Váha | Tracking | Řádkování | Použití                                                        |
| ---------------- | -------------------------------- | ---- | -------- | --------- | -------------------------------------------------------------- |
| h1               | clamp(3rem\*, 7vw, 6.5rem)       | 900  | -0.06em  | 0.94      | jediný styl H1: stránky, tým, článek, album                    |
| h2               | 30 / 36 / 48 px (base, 640, 768) | 900  | -0.045em | 1.0       | jediný styl H2: sekce, scéna aktualit, velké karty             |
| h3               | 24 px                            | 800  | -0.03em  | 1.15      | titulky karet a panelů                                         |
| subtitle         | 20 px                            | 800  | -0.02em  | 1.4       | názvy klubů v kartách, titulky prázdných stavů, položky menu   |
| display-wordmark | clamp(3.9rem, 13vw, 13.5rem)     | 900  | -0.07em  | 0.8       | „NFC Lichnov" v patičce; dekorace, `aria-hidden`, není nadpis  |
| score-xl         | 36 / 60 px (base, 768)           | 900  | -0.04em  | 1         | výsledek na homepage a v detailu zápasu                        |
| score            | 30 px                            | 900  | -0.04em  | 1         | výsledek v kartě zápasu                                        |
| figure           | 36 / 48 px (base, 768)           | 900  | -0.04em  | 1         | čísla statistik a faktů                                        |
| countdown        | 30 / 36 px (base, 768)           | 900  | 0        | 1         | číslice flip odpočtu                                           |
| lead             | 18 / 20 px (base, 768)           | 400  | 0        | 1.55      | perex pod H1                                                   |
| article          | 18 px                            | 400  | 0        | 1.7       | text článku, řádek nejvýš 70ch                                 |
| body             | 16 px na všech šířkách           | 400  | 0        | 1.6       | odstavce v kartách a sekcích, řádek nejvýš 70ch                |
| small            | 14 px                            | 500  | 0        | 1.5       | doprovodný text, popisky polí, data ve výpisech                |
| nav              | 14 px                            | 600  | 0        | 1.4       | položky navigace                                               |
| button           | 16 px (md), 14 px (sm)           | 700  | 0        | 1         | tlačítka, vždy věta                                            |
| eyebrow          | 12 px                            | 700  | +0.12em  | 1.4       | VERZÁLKY: nad nadpisem, popisky čísel, štítky, záhlaví tabulek |
| meta             | 12 px                            | 600  | 0        | 1.4       | krátké jednořádkové doplňky: počet, pozice, GPS, detail faktu  |

Nic není menší než 12 px. Styl 12 px je jen eyebrow (verzálky) a meta (krátké jednořádkové doplňky); souvislý text má nejméně 14 px, odstavce 16 px. Co se může zalomit do dalšího řádku (soutěž a kolo v kartách zápasů, nápověda pole, zdroj a legenda pod tabulkou), má small 14 px, ne meta. Řádkování nadpisů je o něco volnější než u Daniela (0.88 a 0.98), aby se háčky a čárky nad verzálkami (Č, Ř, Ž, Ú) nedotýkaly předchozího řádku. Velké karty (připnutá aktualita, hlavní album, karta Mužů, rozcestník klubu) mají vzhled H2 bez ohledu na úroveň elementu.

Nadpisy jsou ve větné sazbě a často končí tečkou. Typický Danielův prvek je dvoubarevný nadpis: první řádek brand-900, druhý (akcent) brand-500 jako blok pod ním („Fotbal v / Lichnově."); na tmavé bílá a `on-dark-muted`. Akcent brand-500 je dovolený, protože H1 a H2 mají vždy aspoň 30 px. Verzálky jen v eyebrow, popiscích a štítcích.

Časy, skóre, data, tabulky a čísla statistik vždy `font-variant-numeric: tabular-nums`.

## 4. Logo a znak

- Znak klubu se vždy zobrazuje v bílém kruhu: `rounded-full bg-white p-1 ring-1 ring-sand-200`, obrázek `object-contain`. Velikosti: sm 36 px, md 48 px, lg 64 px (80 px od 640 px), hero 96 / 160 / 208 / 224 px (padding 8 až 12 px, ring bílá /80, `shadow-lg`).
- Znak NFC Lichnov bere `next` z `public/brand/`. Znaky soupeřů přicházejí z FAČR.
- Bez znaku: kruh brand-700 s iniciálami klubu, bílé písmo 700. Nikdy šedý kruh, nikdy ikona štítu.
- Header: znak md (48 px, pod 640 px 40 px) a slovo „NFC Lichnov" 16 px / 800 / -0.03em / brand-900 na všech šířkách (rozhodnutí klubu, prosinec 2026: název patří i na telefon). Kde je lišta úzká (větší písmo na telefonu), zalomí se název do dvou řádků a tlačítko menu nevytlačí. Mobilní menu stejně.
- Patička nemá znak, ale velkou slovní značku „NFC Lichnov" (display-wordmark, bílá, zarovnaná vpravo, mírně přetéká okraj).
- Na stránce týmu sedí znak na bílé dlaždici 80 / 96 px (radius lg, `shadow-lg`). V pásu hráčů je znak v kruhu 64 px s 4 px lemem brand-900 na rozhraní sekcí.
- Zakázáno: deformace, otočení, obrys, znak bez bílého kruhu na fotce nebo na zelené, znak jako vodoznak přes fotky hráčů.
- Favicon: `favicon.ico` z `main` (na `next` už je).

## 5. Fotografie

### 5.1 Fotka hřiště jako kulisa

`/hero-lichnov-field.webp` (hřiště, smrky, Beskydy, modré nebe; 4624 × 2084) je jedna vrstva pod všemi veřejnými stránkami. Přepíná se jen průhledností a tónem:

- Rám: vpravo nahoře, `object-position: 66% center`. Od 1024 px šířka 72 %, výška min(55svh, 496 px). Pod 1024 px začíná rám až pod textovým blokem hero (NÚ-10): eyebrow, H1 a perex stojí na čisté sand-50, fotka běží pod nimi za kartami zápasů nebo za dalším obsahem hero, celá šířka, výška min(60svh, 480 px). Fotka v tomto rámu je mnohem širší než obrazovka (`object-cover` podle výšky), proto má fotka hřiště pro rám pod 1024 px vlastní výřez 1080 × 675 px (`hero-lichnov-field-mobile.webp`, stejný záběr při 66 %; ostřejší než dřív a pořád lehký) a `sizes` počítá se šířkou fotky, ne s 100vw. Horní hrana rámu pod 1024 px přechází do plochy stránky (závoj `1 → 0` na prvních 28 %), aby pod perexem nevznikla ostrá hrana.
- Filtr: `saturate(.82) contrast(.92) brightness(1.08)`. Jiné filtry nejsou.
- Světlý tón (výchozí): závoj sand-50 zleva `.98 (0 %) → .92 (34 %) → .45 (55 %) → .12 (75 %) → .02`, takže celý textový sloupec od 1024 px leží na aspoň 90 % písku, a zespodu `.02 → .06 (48 %) → .58 (78 %) → 1`. Nad tím `hero-glow` (dvě jemné radiální skvrny, brand-500 /9 a sand-100 /28, krytí 45 %).
- Tmavý tón (detail článku a alba): plocha brand-900, závoj brand-900 zleva `1 → .82 (24 %) → .40 (55 %) → .12` a zespodu `.04 → .12 (48 %) → .70 (78 %) → 1`.
- Stránka týmu má vlastní fotku týmu ve stejném rámu (82 % šířky od 1024 px) se silnějším pískovým závojem zleva `.98 → .92 (24 %) → .58 (40 %) → .28 (52 %) → .08 (64 %) → 0 (76 %)`; pod 1024 px platí stejné pravidlo jako u hero (fotka pod textem).

### 5.2 Fotky v obsahu

- Karty s fotkou mají tmavý závoj brand-900 zespodu, kotvený k textu (5.3).
- Detail článku: fotka přes celou šířku, závoje brand-950 zleva `.84 → .36 (58 %) → .12` a zespodu `.96 → .60 (nad horním řádkem titulku) → 0`.
- Scéna aktualit na homepage: fotka maskovaná radiálním a svislým přechodem do brand-950, smaragdová záře zleva, jemná textura. Jediné místo s maskou fotky.
- Galerie moment na homepage: `saturate(.94) contrast(.97) brightness(.96)`. Fotka se mění jen na pokyn uživatele.
- Najetí myší: zoom 1.02 za 420 ms (NÚ-16).

Ořezy: karta aktuality 16:10, fotka v článku 4:3, video 16:9, album v detailu v původním poměru (sloupce), karta člena realizačního týmu 4:4.2 (od 640 px), pás hráčů na výšku (`object-top`), OG 1200 × 630.

Obrázek pro sdílení (Open Graph a Twitter, `src/lib/og.tsx`): plocha brand-900 1200 × 630, fotka v pravém rámu 720 × 630 (titulní fotka článku nebo alba, fotka týmu, jinak fotka hřiště) pod závojem brand-900 zleva `1 → .90 (20 %) → .82 (34 %) → .30 (66 %) → .12`, takže textový sloupec (72 až 712 px) leží na aspoň 82 %. Vlevo nahoře znak v bílém kruhu 88 px a „NFC Lichnov" 32 px / 800 bílá, uprostřed linka 40 × 4 px mint a eyebrow mint (kategorie, „Fotogalerie", soutěž týmu), titulek 50 až 80 px / 800 bílá (nejvýš tři řádky), volitelný druhý řádek `on-dark-muted`, pod ním datum nebo počet fotek 28 px / 700 `on-dark-muted`; dole pruh 8 px brand-500. Výchozí obrázek: „Fotbal v / Lichnově." s fotkou hřiště.

Bez fotky: Danielova fotka hřiště v ploše brand-900 s krytím 35 až 70 % (podle karty), u hráčů `public/player-placeholder.webp`, u realizačního týmu `public/staff-placeholder.webp` (obojí z `main`). Nikdy šedý obdélník, nikdy ikona fotoaparátu.

Fotky jsou vždy z Lichnova (zápas, trénink, areál, klubovna, ples). Nikdy fotobanka v produkci. Mládež: obličeje zblízka jen se souhlasem rodičů evidovaným v adminu; bez souhlasu záběry zezadu, z dálky, nebo bez dětí. Web nikdy nepřidává jména k fotkám mládeže.

### 5.3 Text na fotce

Text na fotce musí mít kontrast 4.5:1 (velký text 3:1) i v nejhorším místě fotky pod ním, tedy i na bílém pixelu pod světlým textem a na černém pixelu pod tmavým textem. Závoj se kotví k textovému bloku, ne ke kartě (NÚ-11): krytí se měří od horní hrany nejvyššího řádku textu (titulek, metadata, štítek) a v celé ploše textu musí být aspoň hodnota z tabulky. Implementace jako dosavadní `tile-scrim` na `next`. Závoj je vždy brand-900, brand-950 nebo sand-50, nikdy černý ani zelený.

| Text                          | Závoj     | Nejmenší krytí pod textem         |
| ----------------------------- | --------- | --------------------------------- |
| bílá (`on-dark`), běžný text  | brand-900 | 66 %                              |
| bílá (`on-dark`), běžný text  | brand-950 | 59 %                              |
| `on-dark-muted` nebo `mint`   | brand-900 | 82 %                              |
| `on-dark-subtle`              |           | nikdy na fotce, jen na plné ploše |
| brand-900 nebo ink-900, běžný | sand-50   | 61 %                              |
| brand-900, velký text         | sand-50   | 49 %                              |
| brand-500, velký text         | sand-50   | 90 %                              |
| ink-500                       |           | nikdy na fotce                    |

Perex hero na fotce je proto ink-900, ne ink-500. Metadata v kartách s fotkou jsou `on-dark-muted` na aspoň 82 % závoje. Titulek článku: spodní závoj sahá nad nejvyšší řádek titulku. Číslo dresu v pásu hráčů stojí na plné destičce brand-900.

## 6. Rozvržení

### 6.1 Mřížka

- Obsah: `max-width: 1240px`, okraje 20 px, od 768 px 32 px. Užší bloky: 1180 px (tabulky, statistiky, galerie na homepage), 70ch (text článku a jednoduché textové stránky). Širší: lišta navigace 1210 px, patička 1460 px. E-shop drží text v šířce obsahu a jeho řada produktů běží od 1024 px až k pravému okraji obrazovky (u Daniela 1480 px).
- Breakpointy: výchozí Tailwind 640 / 768 / 1024 / 1280 px, navíc 480 px. Desktopová navigace od 1024 px.
- Sekce: 64 / 96 px nahoře i dole (`py-16 md:py-24`); kompaktní 56 / 80 px a 40 / 48 px. Odstup nadpisu sekce od obsahu 32 px.
- Mřížky karet: 1 / 2 (768 px) / 3 (1024 px) sloupce, mezera 16 px (od 1024 px 24 px). Homepage zápasy od 1024 px 12 sloupců: poslední výsledek 7, další zápas 5.
- Header je sticky a zabírá v toku 84 px (88 px od 640 px). Hero sekce se o tuto výšku posouvají nahoru (`-mt-[84px]`), aby fotka běžela pod plovoucí lištou. `scroll-padding-top: 112px`.
- Vodorovně posuvné řádky (dlouhé řady filtrů, výpis aktualit na mobilu, pás hráčů, e-shop, související články) skrývají posuvník a mají na okraji jemný přechod do barvy plochy jako náznak dalšího obsahu. Kde není přechod ani šipky, posuvník se neskrývá. Krátké řady filtrů a záložek (nejvýš šest položek: přepínač týmů, filtr týmů na `/zapasy`) se neposouvají, ale zalomí do dalšího řádku (7, Filtry a záložky).

### 6.2 Homepage

Rozvržení podle Daniela; dosavadní hero s článkem na `next` se ruší.

1. Hero: eyebrow, dvoubarevné H1 „Fotbal v / Lichnově.", přepínač týmů, tabule zápasů (poslední výsledek a další zápas s flip odpočtem, 7. Zápasy na homepage), perex, tlačítka a dvě čísla.
2. Aktuality: scéna aktualit.
3. Dál: tabulka Mužů v tmavém panelu, nadcházející zápasy všech týmů, týmy, galerie moment, pás hráčů Mužů, nábor, sociální sítě, e-shop (jen se skutečnou adresou obchodu), partneři, patička.

Mobil (pod 1024 px): pořadí v hero je eyebrow, H1, přepínač týmů, karta dalšího zápasu, karta posledního výsledku, teprve pak perex, tlačítka a čísla. Kontrola při 390 × 844: karta dalšího zápasu začíná nejvýš 520 px od horního okraje a karta posledního výsledku začíná v první výšce a půl obrazovky. Hero homepage nemá na mobilu pevnou výšku na celou obrazovku.

## 7. Komponenty

### Header

Sticky, `z-50`, vnější okraj 12 px (od 640 px 20 px vodorovně a 16 px nahoře). Plovoucí lišta: výška 72 px, max 1210 px, radius lg, pozadí card /90, okraj bílá /80, `shadow-nav`, `backdrop-blur-2xl`, při najetí `shadow-soft`. Při prvním načtení se jednou objeví (opacity a posun 8 px, 420 ms).

- Vlevo znak a slovo „NFC Lichnov" (sekce 4).
- Uprostřed (od 1024 px) položky nav 14 px / 600 / ink-900, padding 12 × 8 px, výška cíle 44 px. Najetí, fokus a aktivní stránka: text brand-600 a 2 px linka brand-500 pod textem, která se roztáhne zleva (200 ms). Aktivní položka má `aria-current="page"`.
- Rozbalovací položky (Týmy, Klub) mají šipku ChevronDown, která se při otevření otočí. Otevírají se najetím a klikem (Enter, mezerník), zavírá Esc a odchod fokusu z položky. Fokus z klávesnice panel sám neotevírá, aby Tab neprocházel všechny podpoložky obou panelů. Panel: radius lg, card /95, okraj bílá /85, `shadow-soft`, rozmazání; vyjede o 8 px (420 ms). Týmy: dva sloupce, 432 px, položka s tečkou barvy týmu, názvem 14 px / 600 a nápovědou meta podle obsahu stránky týmu: „Zápasy · hráči · statistiky" u dospělých, „Zápasy · tréninky" u mládeže. Klub: 328 px, položka s názvem, popisem meta a šipkou ArrowUpRight.
- Vpravo tlačítko „Kontakt" (tmavé, sm).
- Pod 1024 px tlačítko menu: bílá pilulka výšky 44 px, ring sand-200, ikona Menu 20 px a viditelné slovo „Menu" (14 px / 700 brand-900, padding 12 px vlevo a 16 px vpravo, najetí sand-100); samotná ikona se přehlížela (rozhodnutí klubu, prosinec 2026). Přepíná se podle šířky lišty, ne okna: položky nav a „Kontakt" se ukážou od vnitřní šířky lišty 59.375rem (950 px, lišta při okně 1024 px bez paddingu a okraje), takže s větším písmem zůstane tlačítko menu, dokud se položky do lišty nevejdou.

Obsah navigace (položky, Nábor, E-shop, sítě) se řídí `src/config/navigation.ts` na `next`, ne Danielovým seznamem.

### Mobilní menu

Překryv brand-900 /25 s rozmazáním. Panel zprava s okrajem 12 px: celá výška, max 448 px, radius xl, card, okraj bílá /70, `shadow-soft`, padding 20 px, vyjede o 20 px (420 ms). Položky subtitle 20 px / 600, výška 48 px, radius md, najetí bílá. Skupiny Týmy a Klub jako rozbalovací (ChevronDown, výška se animuje 420 ms), podpoložky 16 px / 500 se svislou linkou sand-200, výška 44 px. Dole tmavá karta brand-900 (radius lg) s eyebrow mint, větou „Fotbal v Lichnově. Od nejmenších až po muže." (subtitle, bílá) a světlým tlačítkem Kontakt. Fokus je uvnitř panelu; zavírá Esc, klik mimo a změna stránky, fokus se vrátí na tlačítko menu.

### Patička a pás partnerů

Pás partnerů stojí nad patičkou veřejných stránek (jako u Daniela), homepage ho neopakuje. Celou mřížku se všemi logy má jen homepage; ostatní stránky mají kompaktní pás jen s horní řadou (generální a hlavní partneři) a tlačítkem „Všichni partneři", protože celá mřížka měřila na mobilu kolem 890 px na každé stránce. `/klub/partneri` pás nemá, sama ukazuje všechny partnery (`partnerStripVariant` v `src/config/partners.ts`). Bílá, horní linka sand-200, eyebrow „Partneři klubu" a vpravo světlé tlačítko sm „Všichni partneři". Loga jsou vidět najednou v plné barvě, nic se neposouvá a nic se samo nehýbe (rozhodnutí klubu, prosinec 2026: na mobilu mřížka, ne vodorovně posuvná řada).

- Nahoře vlastní řada větších karet pro generálního a hlavní partnery v pořadí klubu: Obec Lichnov, Národní sportovní agentura, EPO Gearmot (`stripPartners` v `src/config/partners.ts`). Bílá, okraj sand-200, radius lg, výška aspoň 128 px (od 640 px 144 px), logo v ploše vysoké 64 px (od 640 px 80 px), pod ním role eyebrow ink-500 („Generální partner", „Hlavní partner"). Partner bez loga má na jeho místě název 16 px (od 640 px 18 px) / 800 brand-900. V kompaktním pásu stojí tři karty v jedné řadě i pod 640 px: odstup 8 px, logo v ploše vysoké 56 px, název bez loga 14 px, role se smí zalomit; od 640 px jsou stejné jako v celé mřížce.
- Pod ní ostatní loga v kartách vysokých 88 px (od 640 px 96 px): bílá, okraj sand-200, radius md, logo vyplní plochu uvnitř s odstupem 12 px (`object-contain`, takže malý soubor se na displeji 2× nezmenší).
- Mezery 8 px, od 640 px 12 px. Pod 640 px dva sloupce; lichá karta zabere celý řádek (v horní řadě první, tedy generální partner, dole poslední). Od 640 px stojí horní řada v jednom řádku, ostatní loga ve 3 až 4 sloupcích, od 1024 px ve 4 až 6. Počet sloupců volí `logoGridColumns` tak, aby byl poslední řádek plný, a když to nejde, aby v něm nezůstalo jedno samotné logo; neúplný řádek stojí na středu (dnes 10 log: 4 + 4 + 2 do 1023 px, od 1024 px 5 + 5).
- Karta partnera s webem je celá odkazem ven (skrytý text „(otevře se v novém okně)"), při najetí se zvedne o 2 px se `shadow-soft`.

Patička: brand-900 s přechodem a skvrnou (2.1), obsah max 1460 px, nahoře 56 / 64 / 80 px. Tři sloupce, od 1024 px oddělené svislou linkou bílá /14: Klub, Objevuj, Kontakt. Nadpisy sloupců eyebrow `on-dark-muted`, odkazy 16 px / 600 `on-dark-muted` s cílem 44 px (najetí bílá a posun o 2 px vpravo), text `on-dark-muted`. Sítě: kulatá tlačítka 44 px, okraj bílá /16, pozadí bílá /6, ikony 20 px. Pod tím slovní značka (display-wordmark) a spodní řádek meta `on-dark-subtle`: ©, odkazy na ochranu osobních údajů a cookies, autor webu.

### Hero stránky

Světlá kulisa (5.1). Eyebrow brand-600, H1 dvoubarevný, vpravo nebo pod ním perex (lead, ink-900) a volitelný doplněk (štítek s počtem, tlačítka, fakta). Výšku určuje obsah: nahoře výška headeru a 48 / 80 px, dole 48 / 64 px; jen homepage má vysoké hero. Fakta v hero: buňky s linkou brand-900 /10, číslo 24 px / 900 tabulkové, popisek eyebrow ink-500.

### Nadpis sekce

Eyebrow (brand-600, mezera 12 px), H2 brand-900 (dvoubarevný volitelně), volitelný perex body ink-500 (max 672 px). Vpravo nebo pod ním odkaz jako světlé tlačítko sm s ArrowRight. Na tmavé: eyebrow mint, H2 bílá, druhý řádek `on-dark-muted`, perex `on-dark-muted`.

### Tlačítka

Dvě velikosti, jeden radius md, vždy věta, nikdy verzálky (NÚ-14).

| Velikost | Písmo       | Výška | Padding vodorovně | Ikona |
| -------- | ----------- | ----- | ----------------- | ----- |
| md       | 16 px / 700 | 48 px | 24 px             | 20 px |
| sm       | 14 px / 700 | 44 px | 16 px             | 16 px |

| Varianta  | Vzhled                                            | Najetí                           |
| --------- | ------------------------------------------------- | -------------------------------- |
| tmavé     | brand-900, bílý text                              | brand-700                        |
| světlé    | bílá, brand-900 text, ring sand-200               | `shadow-sm`, posun o 2 px nahoru |
| na tmavé  | bílá, brand-900 text                              | brand-50                         |
| průhledné | bílá /6, okraj bílá /16, bílý text (jen na tmavé) | bílá /12                         |
| odkaz     | text brand-600, podtržení 2 px brand-500          | text brand-900                   |
| ikonové   | kruh 44 px, ring sand-200 (na tmavé bílá /16)     | sand-100 (na tmavé bílá /12)     |

Mezera mezi textem a ikonou 8 px. ArrowRight u výzev v rámci webu („Zobrazit zápasy"), ArrowLeft u návratu, ArrowUpRight jen v rohu karty a u odkazů ven; odkazy ven mají navíc skrytý text „(otevře se v novém okně)". Neaktivní tlačítko: sand-100, text ink-500, bez stínu.

### Štítky

Plně kulatý, eyebrow 12 px, padding 12 × 4 px (štítek není ovládací prvek). Na světlé: brand-50, brand-700, okraj brand-900 /10. Na tmavé: bílá /10, okraj bílá /16, bílý text. Na skle nad fotkou: bílá /75, okraj bílá /70, rozmazání, brand-900 text. Pořadí v tabulce a jiné malé zelené plochy: brand-600 a bílý text. Štítek týmu: světlý štítek s tečkou barvy týmu před názvem.

### Filtry a záložky

Jedna komponenta pro všechny výběry týmu, kategorie, metriky nebo stránky (NÚ-13); dvě podoby:

- Filtr: plně kulatý, 14 px / 700, výška 44 px, padding 16 px vodorovně. Aktivní brand-900 a bílý text; neaktivní bílá, ring sand-200, text ink-500; najetí text brand-900 a ring field-line. Počet uvnitř jako meta. Tečka barvy týmu před názvem týmu.
- Segmentová skupina: kontejner radius md, padding 4 px, na světlé sand-100, na fotce bílá /75 s rozmazáním a okrajem bílá /70; záložka radius sm, výška 44 px, stejné barvy jako filtr. Přepínač týmů na homepage, přepínač metrik, přepínač žebříčků.

Řada s nejvýš šesti položkami se na všech šířkách zalamuje, takže na telefonu stojí ve dvou řádcích a všechny volby jsou vidět; v zalomené segmentové skupině se záložky roztáhnou na šířku řádku (rozhodnutí klubu, prosinec 2026: přepínač týmů na homepage, filtr týmů na `/zapasy`; hranice `WRAP_MAX_ITEMS` v `src/components/ui/filter.tsx`). Delší řada (navigace sekcí u Mužů) je na mobilu vodorovně posuvná a od 768 px se zalamuje; přechod na okraji sleduje posun (`FadeRow`, 6.1), u záložek (tablist) stojí pevně vpravo. Sémantika podle funkce: odkazy na jiné URL `aria-current="page"`, přepínání obsahu na stránce `role="tablist"` a `aria-selected` se šipkami na klávesnici, přepínače `aria-pressed`. Navigace sekcí na stránce týmu je řada filtrů v liště radius lg, bílá /90 s rozmazáním, sticky od 768 px pod headerem.

### Zápasy na homepage

Nad kartami segmentový přepínač týmů, znak sm a název vybraného týmu (subtitle). Dvě karty, celé jsou odkazem na detail; od 1024 px vedle sebe (výsledek 7 sloupců vlevo, další zápas 5 vpravo), pod 1024 px nejdřív další zápas, pak výsledek (6.2).

- Poslední výsledek (světlá): bílá, okraj sand-200, radius xl, `shadow-soft`, min. výška 304 / 328 px, padding 24 / 32 px. Eyebrow „Poslední výsledek" brand-600, vpravo soutěž a kolo (small ink-500; pod 640 px pod eyebrow, aby se nezalamoval ani jeden). Uprostřed znaky lg, pod nimi názvy klubů 14 px / 800 (dlouhý název se zalomí, nikdy se neusekne), mezi nimi popisek „Konečný stav" (eyebrow ink-500), skóre score-xl brand-900 a pod ním štítek výsledku (Karta zápasu). Pod kluby střelci Lichnova „Góly: …" (small ink-500, na střed; jen týmy, které ukazují jména). Dole za linkou sand-200 datum (small ink-500).
- Další zápas (tmavá): brand-900, radius xl, `shadow-lg`, radiální záře brand-500 /34 vpravo nahoře (dekorace). Eyebrow „Další zápas" mint, znaky a názvy klubů bílé, mezi nimi flip odpočet DNY HOD MIN SEK: číslice countdown v dlaždicích bílá /7, radius sm, vlasová linka uprostřed, popisky eyebrow `on-dark-muted`. Pod odpočtem den a čas výkopu (16 px / 700, čas mint, tabulkové); padne-li výkop do jiného kalendářního roku, den má i rok („neděle 21. 3. 2027"). Dole datum `on-dark-muted` a odkaz „Na mapě" do map (průhledné tlačítko sm s MapPin). Od výkopu „Právě se hraje" 120 minut, pak další zápas (beze změny logiky). Je-li výkop dál než 14 dní (`isFarAhead`), stojí místo dlaždic jen „za 92 dní" (countdown, bílá, tabulkové; kalendářní dny v Praze) a pod tím den a čas výkopu; nic neběží. Flip odpočet se ukáže až posledních 14 dní.
- Číslice odpočtu jsou pro čtečky skryté (`aria-hidden`); čtečka dostane jednou větu s datem a časem výkopu.
- Bez zápasu: stejná karta s vnitřním polem (sand-50, resp. bílá /6) a větou „Pro tento tým zatím nemáme naplánovaný zápas." nebo „Pro tento tým zatím nemáme odehraný zápas."

### Stavy zápasu (bez Danielova ekvivalentu)

Daniel rozlišuje jen „budoucí" (podle času) a „odehraný" (podle skóre). Pravidla z CLAUDE.md vyžadují víc stavů:

| Stav (CLAUDE.md)                          | Místo skóre                                                       |
| ----------------------------------------- | ----------------------------------------------------------------- |
| naplánovaný, `state = 2`                  | čas výkopu (box brand-50 v kartě, odpočet nebo den a čas v tmavé) |
| odehraný, `state = 3`                     | skóre, tabulkové číslice                                          |
| odehraný zápas přípravky                  | štítek „Odehráno", žádné skóre, střelci ani barva výsledku        |
| čeká na zápis (`state = 2`, výkop > 24 h) | štítek „čeká na zápis" (sand-100, ink-500), bez času a bez skóre  |
| jiný stav                                 | štítek „neuvedeno" ve stejném stylu                               |

Události a sestavy jen u odehraných zápasů. Forma týmu (V / R / P) a barvy výsledku jen z odehraných zápasů, nikdy u přípravek; formu a bilanci v hero týmu mají jen Muži a dorost (`showsTeamForm` v `src/config/teams.ts`).

Penalty: remíza rozhodnutá penaltovým rozstřelem se počítá jako u svazu (Muži mají v tabulce 6 / 0 / 7), tedy jako výhra nebo prohra s poznámkou „pen." (`decidedResult` v `src/lib/match-view.ts`). Pod skóre stojí řádek „pen. 4:3" (meta) a pod ním štítek „Výhra" nebo „Prohra"; ve formě kruh V nebo P a pod ním „pen." (meta ink-500).

### Karta zápasu (výpis zápasů)

Odkaz přes celou kartu: card, okraj sand-200, radius xl, padding 20 / 24 px; najetí bílá, `shadow-soft`, posun o 2 px nahoru. Nahoře tečka a název týmu 14 px / 700 brand-900 a datum small ink-500, vpravo ChevronRight. Uprostřed domácí a hosté: znak v bílé dlaždici 44 px (radius md, ring sand-200), název 16 px / 800 (dlouhý název se zalomí, nikdy se neusekne, na všech šířkách); mezi nimi skóre score nebo box výkopu (brand-50, radius lg, čas 16 px / 900 tabulkový, popisek „Výkop" eyebrow brand-600) nebo štítek stavu. Dole za linkou soutěž, kolo, hřiště (small ink-500). Pod výpisem světlé tlačítko md „Zobrazit další (n)" s ChevronDown.

Štítek výsledku: pod skóre odehraného zápasu stojí štítek „Výhra", „Remíza" nebo „Prohra" z pohledu Lichnova (karta zápasu, poslední výsledek na homepage, pruh v hero týmu, hero detailu zápasu). Tvar štítku, barvy jako kruhy formy: výhra brand-600 a bílá, remíza bílá s okrajem sand-200 a brand-900, prohra sand-100 a ink-500; na tmavé výhra mint a brand-900, remíza bílá a brand-900, prohra bílá /10 s okrajem bílá /16 a bílý text. Význam nese slovo, ne barva. Barvy výsledku jen u odehraných zápasů (`state = 3`) soutěží se skóre, nikdy u přípravek, u zápasu, který čeká na zápis, ani u neuvedeného stavu. Čtečka slyší „2:1, výhra", po penaltách „2:2, pen. 4:3, výhra na penalty".

Nejbližší zápas nad výpisem: tmavá karta brand-900, radius 2xl, dvě radiální záře, znaky v dlaždicích 64 / 80 px (radius lg), názvy bílé 16 px / 800 pod 480 px, subtitle od 480 px, h3 od 768 px (stejně v hero detailu zápasu; sloupec klubu má při 390 px jen 78 px, „Lokomotiva" v 20 px má 106), zalomené, nikdy useknuté, uprostřed box bílá /7 (radius lg) s odpočtem nebo dnem (countdown, malým písmem jako všude: „ne 21. 3.") a časem mint; dole soutěž, kolo, hřiště s ikonami Trophy a MapPin, `on-dark-muted`.

Zimní přestávka na `/zapasy`: když je nejbližší zápas dál než 14 dní (nebo žádný není) a tým už aspoň jeden zápas odehrál, jdou odehrané zápasy první (bílá sekce) a program až pod nimi (sand-100, nejbližší zápas nahoře v sekci). Pod hero stojí bílá lišta (radius lg, ring sand-200, `shadow-sm`) s větou „Nejbližší zápas: neděle 21. 3. 2027, za 92 dní." (body, začátek tučně brand-900) a světlým tlačítkem sm „Program" s ArrowDown na `#program`. Před prvním zápasem sezóny zůstává program nahoře, aby stránka nezačínala prázdnými výsledky.

### Detail zápasu

Hero: tmavá karta brand-900 (radius 2xl) s fotkou hřiště v krytí 12 % a přechodem brand-900 → brand-700 /82. Nahoře soutěž a tým jako eyebrow `on-dark-muted`, uprostřed týmy a skóre score-xl se štítkem výsledku na tmavé nebo box výkopu (bílá /7, radius lg) nebo štítek stavu. Nad znakem každého klubu popisek „Domácí" a „Hosté" (eyebrow `on-dark-muted`); oba stojí v jedné řadě mřížky (subgrid), takže znaky začínají ve výšce skóre nebo boxu výkopu, i když se jeden název zalomí. U týmů, které ukazují jména, stojí pod každým klubem jeho góly: ikona Goal, střelec (small `on-dark-muted`) a minuty bílé tabulkové („Dominik Kremzer 41′, 80′"), aby je fanoušek na mobilu viděl hned v hero. Dole za linkou bílá /10 datum a hřiště (small `on-dark-muted` s ikonami CalendarDays a MapPin), pod nimi v řadě: před výkopem průhledná tlačítka sm „Přidat do kalendáře" (CalendarPlus) a „Sdílet" (Share2), pak průhledné tlačítko sm „Hřiště na mapě" a u domácího zápasu na našem hřišti odkaz na tmavé „Jak se k nám dostat" s ArrowRight na `/klub/areal#kde-nas-najdete`. Naše hřiště má celou adresu („Hřiště NFC Lichnov, Lichnov 286, 742 75 Lichnov"; druhý Lichnov je u Bruntálu), cizí hřiště popisek ze svazu. Mapa: naše hřiště přesný bod, cizí hřiště hledání „klub domácích, popisek hřiště" bez povrchu („TJ Děrné, Děrné"), protože holý popisek („Suchdol", „Kunčice") je víceznačný. Vedle (od 1024 px, 344 px) panel card, radius xl, okraj sand-200, s fakty o zápase; před výkopem má řádek „Kontakt" s telefonem klubu (odkaz, cíl 44 px) a pod fakty větu small ink-500 „Termíny přebíráme ze svazu jednou denně; v den zápasu volejte klub."

Kalendář a sdílení (jen před výkopem): „Přidat do kalendáře" je obyčejný odkaz (ne `next/link`, ten by soubor přednačítal) na `/zapasy/<id>/kalendar`, který vrací soubor .ics vygenerovaný na webu, bez cizí služby: název jako titulek stránky, začátek ve skutečném čase výkopu z `src/lib/kickoff.ts` (v UTC, kalendář ho ukáže v čase telefonu), délka 2 hodiny, místo jako v hero, v popisu soutěž a kolo, věta, že termíny přebíráme ze svazu jednou denně, telefon klubu a odkaz na stránku. Telefon nabídne přidání události, počítač soubor stáhne. „Sdílet" otevře systémové sdílení (Web Share API), kde ho prohlížeč má, jinak zkopíruje odkaz a na 2.5 s ukáže „Odkaz zkopírován" s ikonou Check (čtečka to slyší). Odehraný zápas ani zápas čekající na zápis tlačítka nemá.

Cesta na zápas: před domácím zápasem na našem hřišti (stav naplánovaný) stojí v bílé sekci nad prázdným stavem zápisu H2 ve vzhledu h3 „Cesta na zápas", věta body ink-500 (Lichnov v okrese Nový Jičín, ne u Bruntálu) a tři dlaždice ContactCard (Klubové stránky): adresa hřiště s GPS a odkazem „Otevřít na Mapy.cz", telefon klubu, sportovní areál.

Průběh zápasu: svislá linka sand-200 uprostřed (na mobilu vlevo), minuta v kruhu 40 px s lemem 4 px card, barva kruhu podle události (gól brand-900 a bílý text, žlutá karta `card-yellow` a ink-900, červená `card-red` a bílý text 14 px / 800), událost v bílé kartičce (radius sm, ring sand-200): typ 14 px / 800 brand-900, hráč 16 px / 600, detail meta ink-500. Gól má za typem průběžný stav („Gól · 2:1", domácí první, 900 tabulkové), ale jen když góly v zápisu dávají dohromady konečné skóre; góly Lichnova jsou v kartičce brand-50 s okrajem brand-900 /10 (stranu nese i sloupec a název klubu). Konec: kruh „90'" brand-900 a štítek „Konec". Karty v sestavě: obdélníček 8 × 12 px v barvě karty.

Sestavy: seznam v bílých dlaždicích radius md, ring sand-200, číslo tabulkové a pozice meta ink-500. Jména podle CLAUDE.md (jen povolené týmy, jinak „Hráč").

Hřiště se základní sestavou (port z `main`, jen náš tým a jen týmy s `showsPlayerNames`, dnes Muži): plocha brand-900 v poměru 2:3, nejvýš 416 px široká a vycentrovaná, radius lg (pod 640 px md), pruhy sekání bílá /3, čáry bílá /16, náš tým útočí nahoru. Hráč je kruh 40 px (bílá, brankář mint) s číslem 14 px / 800 brand-900 tabulkovým, pod ním příjmení meta bílá; kapitán má štítek „K" 20 px brand-600 s lemem brand-900. Zápis svazu rozestavení nemá (pozici uvádí jen u brankáře), proto stojí na hřišti jen hráči se známou obvyklou pozicí z klubové databáze, každý ve své řadě (brankář, obrana, defenzivní záloha, záloha, ofenzivní záloha, útok) na místě své pozice; kde by si v řadě zakryli jména, rozestoupí se rovnoměrně. Nikdo nedostane pozici, kterou klub nezadal (Daniel doplňoval mezery do 4-4-2). Ostatní hráči základní sestavy jsou pod hřištěm v seznamu „Bez uvedené pozice", pod hřištěm věta small ink-500, že rozestavení vychází z obvyklých pozic. Hřiště se ukáže od pěti hráčů se známou pozicí (`MIN_PITCH_PLAYERS` v `src/lib/formation.ts`), jinak zůstává seznam. Události (góly, karty) se na hřiště nekreslí, jsou v průběhu zápasu vedle.

### Tabulka soutěže

Bílá, okraj sand-200, radius xl. Záhlaví eyebrow ink-500 (`th` se `scope`). Sloupce podle stávající tabulky; pod 640 px jen # / Tým / Z / B, od 640 px celými slovy Zápasy a Body, V / R / P zůstávají písmena (tři další slova by v panelech vzala místo názvům klubů). Pod tabulkou small ink-500 legenda písmen, která jsou právě vidět (pod 640 px „Z zápasy · B body", od 640 px „V výhry · R remízy · P prohry", písmeno 700 ink-900), a pod ní zdroj s datem synchronizace. Zkratka nikdy jen v `title` (na dotyku se nezobrazí); čtečka slyší v záhlaví vždy celé slovo (`ColumnHead`, `TableLegend` v `src/components/abbr.tsx`). Řádky small 14 px, padding 12 px (hustá varianta 8 px), linka sand-200. Řádek Lichnova: pozadí brand-50, pořadí brand-600, název brand-900 / 700; ostatní pořadí ink-500 / 800. Body 800 ink-900, všechna čísla tabulková. Znaky 24 px.

Tabulka sedí v tmavém panelu brand-900 (radius 2xl): vlevo eyebrow mint, H2 bílá, perex `on-dark-muted`, štítky sezóny (tmavý štítek) a pořadí (brand-600, bílý text), od 1024 px sticky. Vpravo vnitřní pole card, radius lg, padding 8 / 12 px.

### Scéna aktualit (homepage)

Tmavá plocha brand-950 přes celou šířku, od 1024 px výška 800 px. Vlevo aktivní článek: fotka (5.2), řada meta (linka 32 × 2 px mint, tmavý štítek kategorie s mint textem, štítek „K zápasu", datum `on-dark-muted`), titulek H2 bílá, perex body bílá (2 řádky), tlačítko na tmavé md „Přečíst článek" s ArrowRight. Má-li článek zápas, nad titulkem znaky obou klubů a skóre nebo „VS" (znaky hero, skóre score-xl bílé, `shadow-lg` pod znaky).

Vpravo (344 / 392 px) seznam až pěti článků: záhlaví „Vyber aktualitu" (eyebrow) a počet, položky s náhledem 88 × 64 px (radius sm), kategorií eyebrow mint, titulkem 14 px / 800 bílá a datem meta `on-dark-subtle`. Vybraná položka: plocha brand-900 a 4 px mint proužek (na mobilu dole, na desktopu vlevo). Výběr klikem a klávesnicí (tablist, šipky), ne najetím. Dole odkaz „Všechny aktuality" s ArrowRight. Na mobilu je seznam vodorovně posuvný.

### Karta aktuality

Odkaz přes celou kartu: bílá, okraj sand-200, radius xl; najetí `shadow-soft` a posun o 2 px nahoru, fotka zoom 1.02. Fotka 16:10 (bez fotky viz 5.2; má-li článek zápas, přes fotku znaky a skóre se závojem podle 5.3). Text padding 24 px: kategorie eyebrow brand-600, štítek „Zápas", vpravo ArrowUpRight; titulek h3 brand-900; perex body ink-500 (3 řádky); za linkou datum small ink-500.

Připnutá aktualita: tmavá karta s fotkou, radius xl, min. výška 304 px, štítek „Připnutá aktualita" s ikonou Pin, titulek ve vzhledu H2 bílá, perex bílá. Panel filtrů pod hero: card, radius lg, okraj sand-200, `shadow-sm`; pole hledání podle Formulářů s ikonou Search.

Výpis `/aktuality`: první strana začíná nejnovějším článkem v podobě připnuté aktuality (štítek „Nejnovější" na skle, bez ikony Pin, od 1024 px výška 480 px), ostatní články jsou karty v mřížce na sand-100. Panel filtrů nese druhy zpráv; hledání zatím není (potřebuje změnu dotazu). Stránkování: filtry (Novější, čísla stran, Starší).

### Detail článku

Hero fotka přes celou šířku (5.2), min. výška 528 / 608 / 688 px, obsah dole. Řada meta: kategorie mint, tečka, datum `on-dark-muted`, eyebrow. Titulek H1 bílá (max 1020 px), perex lead bílá.

Text: bílá sekce, sloupec 70ch. Nad textem proužek 48 × 4 px brand-500 a eyebrow. Odstavce article ink-900 (`ArticleBody`, prostý text). Fotky a videa pod textem: nadpis h3 s ikonou Images, mřížka 2 sloupce, fotky 4:3 radius md, video 16:9 na celou šířku na brand-900. Pod textem tmavé tlačítko md „Zpět na aktuality" s ArrowLeft a tlačítko pro zkopírování odkazu. Související články: sand-100, vodorovně posuvné karty 328 px (radius lg, bez okraje, `shadow-sm`).

### Galerie

Karta alba: odkaz přes celou kartu, plocha brand-900, radius xl, `shadow-sm` (najetí `shadow-soft`). Náhled ze tří fotek vedle sebe jako akordeon: od 640 px se fotka pod myší nebo s fokusem rozšíří (flex 3.25, 420 ms) a ukáže pořadí v rohu. Dole závoj brand-900 kotvený k textu (5.3) s metadaty meta `on-dark-muted` (datum · počet fotek, tečka brand-500), titulkem h3 bílá (hlavní album ve vzhledu H2 a s perexem) a kulatou šipkou 44 px (bílá /10, okraj bílá /20). Hlavní album zabírá dva řádky mřížky, výška 440 / 520 / 592 px, ostatní 304 / 336 px (nejmenší výšky; vedle hlavního alba se karty natáhnou na výšku řádku). Náhled tvoří titulní fotka a další fotky alba v jeho pořadí, nejvýš tři (`galleryPreviews`); album s jednou fotkou ji má přes celou kartu. Perex hlavního alba je popis galerie, body bílá, nejvýš dva řádky.

Detail alba: tmavá kulisa (5.1), odkaz „Zpět na galerie" s ArrowLeft, eyebrow mint, H1 bílá, datum `on-dark-muted`, popis bílá. Fotky ve sloupcích 1 / 2 / 3 (mezera 16 px), radius lg, pozadí sand-100, najetí zoom 1.02; popisek fotky v bílém pruhu pod ní (small ink-500, popisek bývá celá věta). Jednorázový nástup fotek při načtení (krok 95 ms, nejvýš prvních 12 fotek).

Lightbox: plná brand-950 přes celou obrazovku (při 95 i 98 % prosvítala lišta a titulek stránky), fotka max 82vh, radius lg, `shadow-lg`; ovládání kulatá tlačítka 44 px bílá /10 (najetí /20) se šipkami a X; pod fotkou pořadí „3 / 24" (small 14 px / 700 bílá, tabulkové) a popisek small `on-dark-muted`. Esc, šipky, potažení na dotyku, klik mimo zavírá. Otevření 420 ms, zavření 200 ms. Fokus uvnitř, po zavření zpět na fotku.

Galerie moment na homepage: fotka v panelu brand-900 (radius 2xl, 84 % šířky od 1024 px), přes ni tmavá karta (432 px, radius xl) s ikonou Images v dlaždici bílá /10 (radius sm), eyebrow mint, H2 „Život klubu / v obrazech.", textem, vybraným albem a tlačítkem na tmavé „Otevřít fotogalerii" s ArrowRight. Fotky se samy nestřídají; album se přepíná šipkami 44 px.

### Týmy

Výpis: karty radius xl, padding 24 / 32 px, min. výška 232 px, najetí posun o 2 px nahoru a `shadow-soft`. První karta (Muži) tmavá s fotkou hřiště v krytí 12 % a přechodem, znak v bílé dlaždici (radius lg); ostatní card, okraj sand-200, najetí bílá. Dole eyebrow s tečkou barvy týmu „kategorie · sezóna" („Mládež · 2026/2027"; bez známé sezóny jen kategorie), název ve vzhledu H2, pod ním soutěž (body 700, brand-900, na tmavé bílá) a řádek tréninku (body ink-500, na tmavé `on-dark-muted`).

Stránka týmu:

- Hero s fotkou týmu (5.1): znak v dlaždici, eyebrow „NFC Lichnov" ink-500 a štítky kategorie a sezóny (sklo), vpravo tlačítko „Fotogalerie" (tmavé, sm, ArrowRight) na `/galerie?tym=<slug>`, jen když má tým aspoň jedno zveřejněné album; pod 640 px se zalomí pod znak. Soutěž jako eyebrow brand-600, H1, pod linkou brand-900 /12 fakta: popisek eyebrow, hodnota 20 px / 900, detail meta; forma jako kruhy 32 px s písmeny (V: brand-600 a bílá; R: bílá, ring sand-200, brand-900; P: sand-100, ink-500) a pod nimi viditelná legenda small ink-500 („Posledních 5 zápasů, zleva nejstarší." a „V výhra, R remíza, P prohra", písmena 700 ink-900). Výsledek z penalt má pod kruhem „pen." (meta ink-500) a legenda pak končí „pen. na penalty". Forma a bilance jen u Mužů a dorostu (`showsTeamForm`), nikdy u žáků a přípravek; ti mají z faktů jen místo v tabulce a tréninky.
- Pod hero pruh bílá /90 s rozmazáním: poslední výsledek a další zápas vedle sebe (eyebrow, znaky 32 px v dlaždici radius sm, skóre 24 px / 900, po penaltách řádek „pen. 4:3", štítek výsledku, nebo den a čas) a odkaz „Všechna utkání" s ArrowRight.
- Navigace sekcí (jen sekce, které na stránce jsou): filtry (7, Filtry a záložky).
- Tabulka v tmavém panelu. Statistiky sezóny: přepínač metriky (segmentová skupina: Góly, Zápasy, Žluté karty, Červené karty, Góly na zápas), dvě karty souhrnu (radius lg: lídr a hodnota; když nikdo nemá víc než 0, „Zatím nikdo"), tabulka hráčů (od 640 px min. šířka 760 px s vodorovným posunem, radius xl, záhlaví eyebrow, avatar 40 px v kruhu, hodnoty tabulkové, sloupec vybrané metriky tučně, prvních 10 řádků a „Zobrazit všechny"). Pod 640 px je tabulka široká jako její sloupce, avatar se skrývá a pořadí se jménem stojí na místě (sticky), čísla se posouvají pod nimi; jméno a pozice se ve sloupci zalomí, nikdy se neuseknou. Záhlaví metrik jsou od 640 px celá slova, pod 640 px písmena (G, Z, ŽK, ČK, G/Z) s legendou small ink-500 pod tabulkou (jako Tabulka soutěže). Statistiky jen u týmů s `showsPlayerNames`; mládež je nemá vůbec.
- Pás hráčů (u týmů s `showsPlayerNames` nahrazuje mřížku soupisky jako sekce „Soupiska") a realizační tým (níže), galerie moment týmu.
- Tréninky: tři dlaždice (ContactCard) Dny, Čas, Místo s odkazem „Otevřít mapu", pod nimi řádek body ink-900 s ikonou Info brand-600 (od kdy rozpis platí, poznámka týmu a upozornění, že se v zimě čas a místo mohou měnit). U mládeže tmavý blok brand-900 (radius xl, pod 640 px lg): h3 subtitle „Spojíme tě s trenérem.", věta `on-dark-muted` (klub spojí s trenérem, jména hráčů mládeže web neuvádí), tlačítko na tmavé „Přihláška na trénink" na formulář `/nabor#prihlaska` a vpravo (pod 1024 px pod textem) dlaždice telefonu a e-mailu klubu na tmavé. Kontakty na trenéry web neuvádí, dokud je klub nedodá.
- Prázdný realizační tým: prázdný stav s větou „Trenéry tady brzy představíme. Do té doby tě s trenérem spojí klub." a dvěma světlými tlačítky sm (telefon klubu, „Napsat e-mail").

Rozpis tréninků je v `src/config/trainings.ts` (dny, čas, místo s mapou, volitelně `validFrom` a `note`); stejné údaje ukazují karty týmů (homepage, `/tymy`, `/klub`: řádek „Trénink …" a pod ním poznámka small, je-li), karty na `/nabor` (místo jako odkaz do mapy s cílem 44 px; týmy od nejmladšího) a stránka týmu.

### Pás hráčů

Tmavý pás brand-900 přes celou šířku se 4 px proužkem brand-500 nahoře. Nad kartami nadpis sekce na tmavé (eyebrow mint, H2 bílá) a vpravo v jedné řadě volitelný odkaz (průhledné tlačítko sm) a šipky 44 px (ikonová tlačítka na tmavé, na krajích neaktivní, skryté, když se všechny karty vejdou). Karty hráčů vodorovně posuvné, tažení myší, šipky a klávesnice (šipky o kartu, Home a End na kraj); samy se neposouvají. Pořadí karet podle počtu odehraných zápasů. Bez pozice stojí pod jménem „Hráč". Výška 352 / 392 / 424 px, šířka 72vw (max 312 px), 42vw, 31vw a od 1024 px sedm na řádek; svislé linky bílá /10. Fotka zespodu (92 % výšky, `object-top`), závoj brand-950 zespodu podle 5.3, číslo dresu 30 px / 900 bílé tabulkové na plné destičce brand-900 (radius sm), jméno subtitle bílá, pozice eyebrow `on-dark-muted`. Pod pásem 8 px linka brand-900 se znakem v kruhu 64 px uprostřed, který přesahuje do další sekce.

Soukromí: pás hráčů jen pro týmy s `showsPlayerNames` v `src/config/teams.ts` (dnes Muži). Ostatní týmy mají soupisku bez jmen („Hráč") a bez fotek obličejů, podle CLAUDE.md.

Realizační tým: karty card, okraj sand-200, radius xl; na mobilu fotka 112 px vlevo, od 640 px fotka 4:4.2 nahoře; role eyebrow brand-600, jméno subtitle, popis small ink-500 (3 řádky). Mřížka vycentrovaná, max 392 px na kartu.

### Klubové stránky

Hero jako hero stránky s fakty. Sekce střídají bílou, sand-100 a tmavé panely. Dlaždice:

- Rozcestník (ExploreCard): sand-100 na bílé sekci, card na sand-100, radius xl, min. výška 248 px, eyebrow, ArrowUpRight v rohu, název ve vzhledu H2, text body; najetí bílá, `shadow-soft`, posun o 2 px nahoru.
- Číslo (StatCard): card, okraj sand-200, radius xl, číslo figure, popisek eyebrow.
- Kontakt (ContactCard): card, radius xl, ikona v dlaždici 48 px brand-50 / brand-700 (radius md), popisek eyebrow, hodnota subtitle. Dlaždice s odkazem (e-mail, telefon, stránka) je odkazem celá, aby cíl měl aspoň 44 px, a na konci má ChevronRight brand-600 (odkaz ven ArrowUpRight), protože na dotykovém displeji najetí není; najetí bílá, `shadow-soft`, hodnota brand-600 a podtržení. Dlouhá hodnota (e-mail při 320 px) se zalomí kdekoli, stránku nerozšíří.
- Osoby (PersonRow): řádky s rolí (eyebrow, sloupec 160 px) a jménem 16 px / 800.
- Záznamy a statistiky klubu: karty radius xl, `shadow-soft`, tabulky jako u týmu, přepínač žebříčků (segmentová skupina). Tabulka ročníků má záhlaví celými slovy (Zápasy, Bilance, Místo / Umístění) a pod sebou větu, co bilance uvádí.

Stránky jen na `next` (Partneři, Nábor, historie s časovou osou, archivní tabulky sezon) přebírají tytéž dlaždice, nadpis sekce a tabulku.

Partneři (`/klub/partneri`): pořadí stejné jako v pásu partnerů (generální, hlavní, partneři, podporovatelé, uvnitř úrovně podle `src/config/partners.ts`). Generální partner jako jedna široká karta, ostatní úrovně v mřížce karet log 2 / 3 (768 px) / 4 (1024 px) sloupce (bílá, okraj sand-200, radius xl, logo v ploše vysoké 64 px a nejvýš 256 px široké, pod ním název small ink-500). Pod 768 px zabírá logo ve tvaru pruhu (poměr od 2.5 : 1, `isWideLogo`) oba sloupce, stejně jako poslední karta lichého zbytku, aby v řadě nezůstala díra (`fullRowPartners`). Výzva ke spolupráci vede přímo na formulář na `/kontakt` se začátkem zprávy („Ozvěte se", `contactFormHref('spoluprace')`) a na e-mail s předmětem „Spolupráce s NFC Lichnov"; karta „Partnerství" na `/kontakt` vede na tentýž formulář, ne zpět na `/klub/partneri`.

Klubové statistiky (`/klub/statistiky`, port Danielovy stránky): pod hero tři karty rekordů (StatCard s ikonou v dlaždici 48 px; první tmavá brand-900 jako první karta týmu): nejvíce zápasů, nejlepší střelec a počet ročníků v „Minutách pravdy"; číslo figure s jednotkou small 700, držitel subtitle. Stejné karty stojí na `/klub/historie` s odkazem na statistiky. Pořadí hráčů na bílé sekci (segmentová skupina by na sand-100 splynula): přepínač Nejvíce gólů a Nejvíce zápasů, filtr „Jen aktivní" (`aria-pressed`), pole hledání bez ohledu na diakritiku, štítek „Aktivní" u hráčů dnešních soupisek; hledání ukáže všechny shody a ponechá pořadí v celém žebříčku. „Zlomové sezóny": postupy a sestupy mužů jako vodorovně posuvná řada karet (card, okraj sand-200, radius xl, nahoře 4 px pruh brand-500 u postupu a sand-200 u sestupu, štítek s ArrowUp nebo ArrowDown, sezóna h3, soutěž před a po, místo, skóre a body) se šipkami 44 px, od nejstarší. Pak tabulka „Minuty pravdy" a tmavý panel zpět na historii.

Sportovní areál (`/klub/areal`, port Danielovy stránky): hero s fakty (kapacita, krytá místa, rozměry hřiště, rok trávníku; hodnoty fakt zarovnané nahoru, i když se popisek zalomí), pod ním tmavý panel „Zázemí" s textem a čtyřmi dlaždicemi na tmavé, galerie moment s albem „Areál" (jedno album bez šipek, tlačítko „Otevřít album" vede na stránku alba místo Danielova překryvu) a sekce „Kde nás najdete" na sand-100 se třemi dlaždicemi: adresa s GPS a odkazem do map, program zápasů, telefon. Texty jsou v `src/content/areal.ts`.

Dokumenty (`/ochrana-osobnich-udaju`, včetně části Cookies s kotvou `#cookies`): hero stránky bez fakt, pod ním tři dlaždice „V kostce" (ContactCard s jednou větou jako hodnotou), pak bílá sekce s textem ve sloupci 70ch. Části textu jsou H2 ve vzhledu h3 (deset H2 ve vzhledu sekce by přebilo text), mezi nimi linka sand-200, odstavce body ink-900, seznamy s tečkou brand-500, odkazy v textu brand-600 s podtržením 2 px brand-500. Obsah stránky: od 1024 px sticky sloupec 320 px vlevo (eyebrow brand-600, odkazy 16 px / 600 ink-900 s výškou 44 px u svislé linky sand-200, najetí brand-600 a linka brand-500), pod 1024 px zavřená karta card (radius xl, pod 640 px lg) se shrnutím „Obsah stránky" a ChevronDown. Texty jsou v `src/content/legal.ts`.

### Formuláře a pole

Pole: výška 48 px, bílá, radius md, okraj 1 px field-line (NÚ-12), text 16 px / 500 ink-900 na všech šířkách (bez zoomu na iOS), placeholder ink-500. Fokus: okraj 2 px brand-500 a fokusový obrys. Popisek nad polem small 14 px / 700 ink-900, nepovinná pole „(nepovinné)", nápověda pod polem small ink-500. Chyba: okraj `error`, text small `error` s ikonou pod polem, `aria-invalid` a `aria-describedby`; při odeslání s chybami fokus na první chybné pole. Zaškrtávací pole 24 px, okraj field-line, zaškrtnuté brand-600. Pole hledání: stejné pole s ikonou Search ink-500 vlevo. Úspěch nahradí formulář nadpisem h3 „Díky, ozveme se." a jednou větou. Admin používá stejná pole.

Veřejné formuláře (Kontakt, Nábor): bílá sekce, vlevo nadpis sekce (od 1024 px vedle formuláře, sticky), vpravo karta card s okrajem sand-200, radius xl (pod 640 px lg), `shadow-sm`, padding 24 / 40 px. Skupiny polí (Dítě, Rodič) mají legendu ve stylu eyebrow brand-600, druhá skupina začíná linkou sand-200. Tmavé tlačítko md s ArrowRight („Odeslat zprávu", „Odeslat přihlášku"), při odesílání neaktivní s textem „Odesílám…". Pod ním řádek small ink-500 s odkazem na ochranu osobních údajů. Když odeslání selže (chybí nastavení, výpadek služby, příliš mnoho zpráv), nad tlačítkem stojí zpráva v chybových barvách s telefonem a e-mailem klubu (oba jako odkazy) a dostane fokus, aby ho klávesnice ani čtečka neztratily; vyplněné údaje zůstávají v polích. Chybové věty polí jsou neutrální (bez „ty" i „vy"), protože je oba formuláře sdílejí. Návrh týmu podle roku narození se ukáže jen pro rok, který formulář přijme. Úspěch má nad nadpisem dlaždici 48 px brand-50 s ikonou Check a pod větou světlé tlačítko sm pro další zprávu.

### Načítání, prázdný a chybový stav

Každý datový blok (zápasy, tabulka, aktuality, galerie, týmy, statistiky, partneři) má všechny tři stavy:

- Načítání: skeleton ve tvaru výsledného obsahu (řádky 80 px radius lg, karty ve tvaru karet), bílá, okraj sand-200, lesk přejíždějící 1.4 s (pod `prefers-reduced-motion` stojí). Skeleton se ukáže až po 150 ms. Kontejner má `aria-busy="true"` a skrytý text „Načítám…". Načítání celé stránky (`loading.tsx`) je vysoké aspoň jednu obrazovku (`PageLoading`): React u velkých stránek ukáže nejdřív tuto zálohu a stránku dosadí až po chvíli, a kratší záloha by nechala pás partnerů a patičku v obraze, takže by je dosazení posunulo (CLS).
- Prázdný stav: card, okraj sand-200, radius xl, padding 40 × 24 px, uprostřed proužek 40 × 4 px brand-500, titulek subtitle brand-900, text body ink-500. Věta říká, co se děje a co bude dál, například „Pro tento tým zatím nemáme naplánovaný zápas. Rozpis doplníme, jakmile ho svaz zveřejní."
- Chyba: stejný tvar, okraj `error-line`, pozadí `error-bg`, proužek `error-accent`, titulek „Tohle se nepodařilo načíst", text „Zkuste stránku načíst znovu. Když to nepomůže, napište nám." a tlačítko „Zkusit znovu" (tmavé, sm). Nikdy technický kód nebo výpis chyby. Chyba jednoho bloku nerozbije zbytek stránky.
- Na tmavé ploše: vnitřní pole bílá /6, okraj bílá /16, text bílý a `on-dark-muted`.

### Sociální sítě a e-shop (homepage)

Sociální sítě: jen odkazy, které jsou v `src/config/club.ts` nebo na `main`. Bílá sekce, nadpis „Navštivte nás na / sociálních sítích.", karta pro každou síť (card, radius lg, min. výška 208 px), ikona v bílé dlaždici 56 px (radius md) v barvě sítě, název subtitle, profil small ink-500 a na homepage od 640 px jedna věta small ink-900 (`src/content/socials.ts`). Pod 640 px je karta jeden kompaktní řádek (ikona, název, šipka). Najetí: posun o 2 px nahoru a `shadow-soft`; karta se nevyplňuje barvou sítě (bílý text na barvách sítí nemá 4.5:1). Barva sítě jen na ikoně.

E-shop: jen pokud existuje skutečná adresa obchodu (`club.eshopUrl`). Bílá sekce s horní linkou sand-200 (navazuje na bílou sekci sítí; na sand-100 by akcent nadpisu přes nápis FANSHOP neměl 3:1), obří nápis „FANSHOP" brand-500 /14 (clamp(9rem, 20vw, 20rem)) jako dekorace s `aria-hidden`, vlevo eyebrow s ikonou ShoppingBag, nadpis „NFC nosíme / i mimo hřiště.", perex a tmavé tlačítko „Otevřít e-shop" (odkaz ven), vpravo (pod 1024 px pod nadpisem) eyebrow „Vybrané produkty", šipky 44 px a vodorovně posuvné karty produktů 280 až 328 × 480 až 512 px: bílá, okraj sand-200, radius lg, `shadow-sm`, cena ve štítku (card, 14 px / 800, tabulkové číslice; ne eyebrow, verzálky by z „Kč" udělaly „KČ"), kategorie eyebrow brand-600, název h3, kulatá šipka 44 px (brand-50, při najetí brand-900). Celá karta je odkaz na produkt v novém okně. Řada se posouvá dotykem, tažením myší (tažení produkt neotevře), šipkami a klávesami (šipky mezi kartami, Home a End). Pod řadou věta „Aktuální ceny a velikosti najdete v e-shopu." Výběr produktů a ceny jsou v `src/content/eshop.ts`, fotky jako kopie z obchodu v `public/shop/`.

### Admin

Admin (`/admin`) používá tokeny, pole, tlačítka, štítky a stavy dat z tohoto souboru. Liší se jen tam, kde je pracovním nástrojem, ne prezentací klubu:

- Lišta: brand-900 přes celou šířku s 4 px pruhem brand-500 nahoře, aby se admin nikdy nepletl s veřejným webem. Znak v bílém kruhu 40 px a „Administrace" (subtitle, bílá). Položky 14 px / 600 `on-dark-muted`, najetí a aktivní sekce bílá s 2 px linkou mint pod textem; sekce, která ještě není („Zápasy"), `on-dark-subtle` s doplňkem „připravujeme" (meta). Fokus bílý.
- Nadpis stránky (H1) má vzhled H2: ve vzhledu H1 by na pracovní obrazovce zabral půlku výšky. Přihlášení a obnova hesla jsou karta card (radius xl, `shadow-soft`, max 460 px) s titulkem h3.
- Seznamy článků a galerií: bílý rám (radius xl, okraj sand-200), záhlaví eyebrow ink-500, název 16 px / 700 brand-900, stav jako štítek (Publikováno světlý, Koncept a Skrytá stavový). Pole hledání podle Formulářů. Prázdný seznam je prázdný stav.
- Editor: pole podle Formulářů, povinná pole bez značky, nepovinná „(nepovinné)", název článku nebo galerie 20 px / 700. Nadpisy panelů eyebrow brand-600 nad linkou sand-200. Výběry bez nativní šipky, s ChevronDown ink-500. Ukládací lišta přilepená dole: card s horní linkou sand-200, tmavé tlačítko „Uložit" a stav uložení (úspěch brand-600, chyba `error`, jinak ink-500). Textové akce (Náhled, Podle názvu, Vrátit) ve vzhledu odkazu s výškou 44 px, vedlejší akce světlá tlačítka sm, posun položek ikonová tlačítka 44 px se šipkami. Bez titulní fotky ukazuje náhled fotku hřiště (5.2). Pod 1024 px jde editor článku v pořadí název, adresa, perex, Publikace, Zařazení, Titulní fotka a teprve pak dlouhý text a fotky; od 1024 px stojí panely vpravo. Nápověda polí, jejichž text jde na web (text článku, popis galerie, popisky fotek), končí větou „U mládeže nepište jména dětí.“ tučně v ink-900. U nahrávání stojí nápověda pro fotky z iPhonu (HEIC) a pro video MOV.
- Mazání: tlačítko bílé s okrajem a textem `error`, při najetí plné `error`; potvrzovací dialog card (radius xl, `shadow-lg`), překryv brand-900 /40.
- Zprávy (uloženo, chyba, informace): pole radius lg; úspěch brand-50 a brand-700 s ikonou Check, chyba `error-bg` a `error` s ikonou CircleAlert, informace card s okrajem sand-200.
- Neuložené změny: editory si je průběžně odkládají v prohlížeči. Po návratu na stránku je pod nadpisem informační zpráva s tučnou větou brand-900 („Našli jsme neuložené změny z 19. 12. v 14:32."), vysvětlením, u starší verze větou „Pozor:" a akcemi tmavé tlačítko sm „Obnovit neuložený text" a odkaz „Zahodit". Po volbě zpráva zmizí a fokus jde na pole Název.

### Ikony

lucide-react (ISC), tah 2 všude, velikosti 16, 20 a 24 px. Používané: ArrowRight, ArrowUpRight, ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, Menu, X, MapPin, CalendarDays, CalendarClock, CalendarPlus, Share2, Clock3, Trophy, Images, Play, Pin, Search, ShieldCheck, Shield, Users, UsersRound, Building2, Mail, Phone, Flag, Goal, House, ShoppingBag, Check, ArrowUp, ArrowDown, CircleAlert (chyba pole), RotateCw („Zkusit znovu"). lucide-react 1.x nemá značky sítí, proto jsou Facebook, Instagram a TikTok vlastní SVG ve stylu lucide se stejným tahem (`SocialIcon` v `src/components/ui/social-icon.tsx`). Ikony v kruzích jen jako ovládací prvky nebo ikona v dlaždici u kontaktu a galerie, ne jako dekorace odstavců. Dekorativní ikony mají `aria-hidden`, ikonová tlačítka `aria-label`.

## 8. Pohyb

Pohyb jen pro změnu stavu (NÚ-16).

- Křivka: `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)` pro všechno.
- `--duration-fast: 200ms`: změny stavu (barva, okraj, stín, podtržení, šipka, otočení ChevronDown, posun karty o 2 px, přepnutí filtru), zavření lightboxu.
- `--duration-base: 420ms`: větší přechody (menu, dropdown, rozbalení výšky, otevření lightboxu, přepnutí karty v přepínači týmů, zoom fotky, rozšíření fotky v kartě alba, flip číslice odpočtu, jednorázové objevení headeru).
- `--duration-slow: 700ms`: jen jednorázový nástup sekce nebo mřížky při prvním zobrazení (posun 8 px, krok 95 ms); nikdy opakovaně.
- Žádný parallax. Nic se nepřehrává samo: žádné automaticky se střídající fotky, žádný nekonečný posun log, žádné automatické video. Výjimky jsou jen odpočet a lesk skeletonu.
- Pod `prefers-reduced-motion: reduce` zůstává jen změna průhlednosti (nejvýš 200 ms). Posuny, zoom, flip, rozšiřování, lesk skeletonu a plynulý scroll jsou vypnuté.

## 9. Přístupnost

- WCAG 2.2 AA. Kontrast 4.5:1, velký text 3:1, ovládací prvky, fokus a hranice polí 3:1 (2.4). Text na fotkách podle 5.3.
- Fokus: `outline: 2px solid` brand-500, odsazení 3 px, jen `:focus-visible`. Na tmavých plochách a fotkách bílý obrys. Obrys se nikdy neodstraňuje bez náhrady. Karta jako odkaz má fokus na celé kartě.
- Odkaz „Přeskočit na obsah": brand-900, bílý text 14 px / 700, radius sm, vlevo nahoře, viditelný jen při fokusu.
- Cíle dotyku nejméně 44 × 44 px: tlačítka, filtry, záložky, ikonová tlačítka, šipky karuselů, odkazy v menu a v patičce (svislým paddingem). Výjimka jen pro odkazy uvnitř souvislého textu.
- Celá karta jako odkaz: překryvný odkaz s `aria-label` (kdo s kým, nebo titulek), vnořené ovládací prvky (odkaz do map) nad ním.
- Přepínač týmů a výběr v scéně aktualit `role="tablist"` a `aria-selected`, filtry `aria-pressed` nebo `aria-current`, karusely `aria-roledescription="carousel"` a šipky na klávesnici, dialogy (menu, lightbox) `aria-modal`, Esc a návrat fokusu. Nic není dostupné jen najetím myší.
- Jeden H1 na stránce, nadpisy bez přeskakování úrovní. Tabulky s `th`, `scope` a skrytým `caption`.
- Barva nikdy nenese informaci sama: forma má písmena V / R / P, barva týmu stojí vedle názvu, aktivní záložka má i jinou plochu.
- Obrázky: obsahové s `alt`, dekorativní (kulisa, závoje, náhledy v seznamu) s `alt=""` a `aria-hidden`.
- Pohyb podle sekce 8. Písmo polí 16 px.
- Větší písmo v prohlížeči: velikosti v rem (sekce 3). Stránky se ověřují s písmem 150 % (390 px) a 200 % (1440 px): nic se neusekne a stránka se nerozšíří; tabulky se při nedostatku místa posouvají do stran ve svém rámu. Mřížky mají i na mobilu sloupec `grid-cols-1` (`minmax(0, 1fr)`), aby je široký obsah nerozšířil.
- `lang="cs"`, světlý režim, bez tmavého režimu.

## 10. Grafiky na sítě a OG obrázek

Danielův design šablony pro sociální sítě a nástěnku nemá. Šablony z verze 1 neplatí; když budou potřeba, vzniknou z tokenů tohoto souboru. OG obrázky (1200 × 630; výchozí, článek, galerie, tým, nábor) přebírají tokeny: fotka se závojem brand-900 podle 5.3 (bez fotky plocha brand-900 s fotkou hřiště), znak v bílém kruhu, titulek Figtree 900 bílý z lokálních souborů fontu, kategorie mint.

## 11. Jazyk

Krátké věty, přítomný čas. Tykání ve výzvách rodičům a dětem („Přiveď dítě na fotbal"), vykání v kontaktech a dokumentech. Výsledek z pohledu čtenáře: nejdřív kdo s kým, pak skóre. Česká typografie: uvozovky „ ", nikdy pomlčky místo vět, žádné verzálky pro důraz, žádné emoji v nadpisech, žádné fráze z tiskových zpráv. Prázdné a chybové stavy mluví lidsky a říkají, co bude dál. Texty jsou z `src/content` a `src/config` na `next`, ne z Danielova webu.

## 12. Zakázáno

- Barvy mimo tokeny sekce 2 (výjimky: barvy sociálních sítí na jejich ikonách, stavové barvy).
- Text pod 4.5:1 (velký text pod 3:1), i na fotkách, měřeno v nejhorším pixelu.
- brand-500 jako text pod 24 px (19 px tučně): použij brand-600. brand-500 jako text na tmavé: použij mint.
- Průhledný text (bílá /x, ink /x, brand-900 /x): použij `on-dark-muted`, `on-dark-subtle` nebo ink-500.
- Text menší než 12 px; 12 px jinde než v eyebrow a meta.
- Zaoblení, stíny, délky pohybu a mezery mimo škály (2.5, 2.6, 2.7, 8).
- Jiný font než Figtree, font z externího CDN, nenačtený font.
- Verzálkové nadpisy a verzálková tlačítka. Verzálky jen v eyebrow, popiscích a štítcích.
- Barva týmu jako plocha nebo barva textu.
- Barevný filtr na fotkách (jediný filtr je ten z 5.1), černý nebo zelený závoj. Fotobanka v produkci.
- Matné sklo (rozmazání) mimo lištu navigace, dropdowny, překryv mobilního menu, štítky a lišty nad fotkou.
- Znak bez bílého kruhu na fotce nebo na zelené, znak jako vodoznak přes fotky hráčů.
- Jména mládeže a obličeje mládeže bez souhlasu (CLAUDE.md, Soukromí).
- Kódy soutěží („MLP A") místo názvů, emoji, dlouhé pomlčky.
- Parallax, automatické přehrávání (střídání fotek, nekonečný posun, video) a pohyb, který se nevypne pod `prefers-reduced-motion`.
- Ovládání dostupné jen najetím myší.
- Datový blok bez stavu načítání, prázdného a chybového stavu.

Danielův design naopak výslovně používá to, co verze 1 zakazovala, a v2 to přebírá: zaoblení, stíny, matné sklo, přechody a závoje v barvě brand-900, druhou barvu v nadpisu.

## 13. Změny oproti Danielovu webu

Rozhodnutí z prosince 2026. Sloupec „Daniel" je stav na `main`, sloupec „v2" platí.

| Č.    | Oblast            | Daniel (`main`)                                                 | v2                                                                                                                             |
| ----- | ----------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| NÚ-1  | Font              | Inter ve stacku, nikde nenačtený (zobrazí se systémový font)    | Figtree variable self-hosted přes `next/font/local`, jediná rodina                                                             |
| NÚ-2  | Zelený malý text  | brand-500 i pro text 10 až 14 px (3.53 až 4.05)                 | brand-600 `#007A35` pro zelený text pod 24 px (4.77 až 5.48); brand-500 pro velký text, ikony, plochy                          |
| NÚ-3  | Akcent na tmavé   | brand-500 (3.28) a sedm mátových odstínů                        | jeden token mint `#91D3A6` (7.63)                                                                                              |
| NÚ-4  | Tlumená bílá      | bílá /35 až /90 v mnoha krocích (od 3.00)                       | jen bílá, 72 % a 55 % (nejméně 5.15), jako plné barvy `on-dark-muted` a `on-dark-subtle`                                       |
| NÚ-5  | Šedý text         | ink-500 `#6B746E` (4.21 na sand-100) a průhledné šedé (od 1.84) | ink-500 `#5F6862` (5.02 na sand-100), text nikdy průhledný                                                                     |
| NÚ-6  | Drobné písmo      | popisky 8, 9 a 10 px (169 výskytů)                              | nic pod 12 px; eyebrow 12 px / 700 / +0.12em, meta 12 px                                                                       |
| NÚ-7  | Zaoblení          | 24 hodnot, stejná role 24 až 34 px                              | škála 12 / 16 / 24 / 32 / 40 px a kulaté; pod 640 px o stupeň méně                                                             |
| NÚ-8  | Stíny             | 56 zápisů, černé stíny Tailwindu                                | čtyři tokeny sm, soft, lg, nav; žádné černé stíny                                                                              |
| NÚ-9  | Plochy            | sedm krémových a šest tmavě zelených odstínů                    | světlé sand-50, sand-100, card, bílá; tmavé brand-900, brand-950                                                               |
| NÚ-10 | Hero na mobilu    | text přes nebe a smrky (perex p10 1.12 při 390 px)              | pod 1024 px fotka pod textovým blokem, od 1024 px závoj aspoň 90 % pod textem                                                  |
| NÚ-11 | Tmavé závoje      | závoj kotvený ke kartě (metadata 3.55, titulek až 1.92)         | závoj kotvený k textu, krytí podle tabulky 5.3; číslo dresu na destičce                                                        |
| NÚ-12 | Hranice polí      | okraj pole 1.15 až 1.34                                         | field-line `#80908A` (3.35), fokus 2 px brand-500, placeholder ink-500                                                         |
| NÚ-13 | Filtry a záložky  | šest podob téže funkce                                          | jedna komponenta: kulatý filtr 14 px / 44 px a segmentová skupina                                                              |
| NÚ-14 | Tlačítka          | radius 13 až 16 px, tři paddingy, jedno verzálkové              | dvě velikosti (md 48 px, sm 44 px), jeden radius 16 px, vždy věta                                                              |
| NÚ-15 | Nadpisy           | sedm variant H1, tři varianty H2, další display styly           | jeden H1, jeden H2, jeden H3; řádkování 0.94 / 1.0 kvůli diakritice                                                            |
| NÚ-16 | Pohyb             | 22 délek od 180 do 1050 ms                                      | 200 ms stav, 420 ms větší přechod, 700 ms jen jednorázový nástup; reduced motion jen průhlednost                               |
| +1    | Základní text     | 14 px na mobilu, 16 px od 640 px; článek 16 / 17 px             | text 16 px na všech šířkách, článek 18 px, řádek nejvýš 70ch                                                                   |
| +2    | Homepage          | hero s H1 a zápasy (na `next` hero s článkem)                   | Danielovo pořadí: H1 a tabule zápasů s flip odpočtem v kartě dalšího zápasu, pak aktuality, pak zbytek; hero s článkem se ruší |
| +3    | Mobilní hero      | výsledek nad dalším zápasem, perex před kartami                 | pod 1024 px nejdřív další zápas, pak výsledek, perex až pod kartami                                                            |
| +4    | Cíle dotyku       | ikonová tlačítka 40 px, filtry kolem 30 px                      | všechny ovládací prvky nejméně 44 × 44 px                                                                                      |
| +5    | Automatický pohyb | nekonečný pás partnerů, střídání fotek v galerii moment         | pás partnerů stojí, fotky se mění jen na pokyn                                                                                 |
| +6    | Hero podstránek   | min(900 px, 100svh)                                             | výška podle obsahu, data jsou hned pod ním                                                                                     |
| +7    | Sociální sítě     | karta se při najetí vyplní barvou sítě                          | barva sítě jen na ikoně (bílý text na barvách sítí nemá 4.5:1)                                                                 |
| +8    | Scéna aktualit    | výběr článku i najetím myší                                     | výběr klikem a klávesnicí                                                                                                      |
| +9    | Barvy týmů        | žádné (vše brand-900 a brand-500)                               | šest barev týmů z verze 1 jako tečka 8 px vedle názvu                                                                          |
| +10   | Stavy dat         | jen některé bloky mají skeleton a chybu                         | každý datový blok má načítání, prázdný a chybový stav                                                                          |
| +11   | Navigace a ikony  | nav 13 px, ikony sítí s tahem 1.8, tlačítko „Kontakt ↗"         | nav 14 px, tah ikon 2 všude, „Kontakt" bez ikony                                                                               |
