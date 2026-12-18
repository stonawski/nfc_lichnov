# DESIGN.md · NFC Lichnov

Vizuální podoba webu NFC Lichnov, z.s. Verze 2, prosinec 2026. Tenhle soubor je závazný pro každou změnu UI.

Základem je design Daniela Stonawského: Vite web na větvi `main`, živě na https://nfc-lichnov.stonawskidaniel.workers.dev/. Hodnoty jsou přečtené z kódu `main` (`tailwind.config.js`, `src/index.css`, `src/components`, `src/pages`) ke dni 18. 12. 2026. Verze 1 (vlastní brand identita, lesní zelená, ostré hrany, Figtree) už základem není.

Co se designem nemění: datová vrstva, routy, logika adminu a pravidla v CLAUDE.md (stavy zápasů, přípravky bez výsledků, soukromí mládeže, čitelné názvy soutěží, `playing_at`). Design je musí umět zobrazit. Kde Danielův design daný stav nezná, doplňuje ho tento soubor a říká to.

**Jak číst.** Text bez označení popisuje Danielův design tak, jak je, a platí. Blok **Návrh úpravy (NÚ-n)** označuje místo, kde Danielův design neprojde kontrolou kontrastu nebo je vnitřně nekonzistentní: obsahuje problém, naměřenou hodnotu a navržené řešení. O každém návrhu se rozhodne před PR, který danou část předělává; bez rozhodnutí platí Danielova hodnota. Přehled všech návrhů je v sekci 13.

Kontrast je počítaný podle WCAG 2.2 (relativní jas sRGB). Průhledné barvy jsou smíchané s podkladem. Text na fotkách je měřený přímo na pixelech fotky `hero-lichnov-field.webp` s Danielovým CSS filtrem a závoji.

## 1. Principy

1. Světlý, vzdušný základ. Písková stránka, krémové a bílé karty, tmavě zelené panely (brand-900) jako kontrast. Zelená `#00923F` je akcent: druhý řádek nadpisu, eyebrow, linky, tečky, fokus. Nikdy velká plocha.
2. Měkké tvary. Velká zaoblení, jemné zelenkavé stíny, plovoucí prvky z matného skla (průsvitná krémová + rozmazání) nad fotkou.
3. Areál jako kulisa. Fotka hřiště v Lichnově vpravo nahoře, rozpuštěná do pískové barvy stránky. Detailové stránky (článek, album) mají stejnou fotku s tmavým závojem.
4. Data jsou obsah. Výsledek, výkop, tabulka a čísla velkým písmem 900 s těsným prokladem. Časy a skóre tabulkové číslice.
5. Klidný pohyb. Jemné vyjetí, prolínání, zvednutí karty při najetí. Vše vypnuté pod `prefers-reduced-motion`.

## 2. Tokeny

### 2.1 Barvy

Danielovy tokeny z `tailwind.config.js` a dvě barvy, které v kódu tokenem nejsou, ale používají se konzistentně (zde pojmenované, hodnota je jeho).

```css
:root {
  /* brand */
  --color-brand-50: #f5fff8; /* zvýrazněný řádek Lichnova, světlé štítky, box s časem výkopu */
  --color-brand-100: #e8f7ed; /* definovaný, nepoužitý */
  --color-brand-500: #00923f; /* akcent: druhý řádek nadpisu, eyebrow, linky, podtržení, fokus */
  --color-brand-700: #14532d; /* hover tmavých tlačítek, text na brand-50, záložní znak */
  --color-brand-900: #18352a; /* nadpisy, tmavé panely a karty, patička, aktivní filtr */

  /* sand */
  --color-sand-50: #faf8f3; /* pozadí stránky, theme-color */
  --color-sand-100: #f3efe6; /* střídavé sekce, hover položek */
  --color-sand-200: #e2ded4; /* linky, okraje karet, ring tlačítek */

  /* ink */
  --color-ink-900: #202621; /* běžný text (body), text článku */
  --color-ink-500: #6b746e; /* doprovodný text, popisky, metadata */

  /* bez tokenu v kódu, hodnoty od Daniela */
  --color-card: #fbfaf6; /* krémové karty, lišta navigace, dropdowny, mobilní menu (34×) */
  --color-stage: #102b22; /* tmavá scéna aktualit na homepage (6×) */
  --color-white: #ffffff; /* bílé karty a sekce, text na tmavé */
}
```

Doplňkové hodnoty, které Daniel používá jednorázově: přechod patičky `#1B3B2F → #18352A → #143126 → #10291F` (115°) se dvěma rozmazanými skvrnami `#20513E` 34 % a `#2A5A46` 30 %; závoj článku `rgb(9 25 19)`; mátové akcenty na tmavé `#6AD094`, `#7BD19A`, `#91D3A6`, `#9BD9AD`, `#A3DDB3`, `#B1D4B8`, `#BAF0C7`; krémové plochy `#F7F7F2`, `#F5F2EA`, `#F4F1E9`, `#F8F4E8`; zlatá čísla dresů `#E8D9A9`. Viz NÚ-3 a NÚ-9.

Průhlednosti jsou součást palety: bílá na tmavé v krocích /35 až /90, brand-900 jako linka (/7 až /15) a jako závoj, `#FBFAF6` /90 až /95 pro sklo. Výběr textu: pozadí `rgb(0 146 63 / 0.18)`, text brand-900.

Rytmus stránky: pozadí sand-50, sekce střídají bílou a sand-100, tmavé panely brand-900 sedí jako zaoblené bloky uvnitř světlých sekcí, scéna aktualit a patička jsou tmavé přes celou šířku.

### 2.2 Stavové barvy

V Danielově kódu nejsou tokeny, bere je z výchozí palety Tailwindu. Na `next` je výchozí paleta vypnutá, proto zde dostávají jména (hodnoty beze změny).

| Token          | Hodnota   | Použití u Daniela                                 |
| -------------- | --------- | ------------------------------------------------- |
| `error`        | `#B91C1C` | text chyby (red-700), 5.91 na `error-bg`          |
| `error-bg`     | `#FEF2F2` | pozadí chybového stavu (red-50, Daniel /70)       |
| `error-line`   | `#FECACA` | okraj chybového stavu (red-200)                   |
| `error-accent` | `#EF4444` | proužek nad chybovým stavem (red-500)             |
| `warning`      | `#B45309` | text upozornění (amber-700), 4.84 na `warning-bg` |
| `warning-bg`   | `#FFFBEB` | pozadí upozornění (amber-50)                      |
| `card-yellow`  | `#FACC15` | žlutá karta v zápase (yellow-400)                 |
| `card-red`     | `#DC2626` | červená karta v zápase (red-600)                  |

### 2.3 Barvy týmů

Danielův design vlastní systém barev týmů nemá: všechny kategorie používají brand-900 a brand-500 a odlišují se jen názvem. Šest barev týmů z verze 1 proto zůstává:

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

Barva týmu je dekorativní a vždy stojí vedle názvu týmu: tečka 6 px před názvem (dropdown Týmy místo Danielovy tečky brand-500/60, přepínač týmů, karta zápasu), levý proužek 3 px štítku týmu, barva události v kalendáři. Nikdy plocha, nikdy barva textu, nikdy jediný nositel informace.

Jako grafický prvek na brand-900 nemají dorost (2.51), starší žáci (2.44) a mladší přípravka (2.26) kontrast 3:1, na bílé starší přípravka (2.85). Protože informaci nese vždy i název, nevadí to; na tmavých plochách dostane tečka 2 px bílý lem.

### 2.4 Kontrast

WCAG AA: běžný text 4.5:1, velký text (od 24 px, nebo od 19 px při váze 700+) 3:1, ovládací prvky a fokus 3:1.

| Kombinace                    | Poměr        | Výsledek             |
| ---------------------------- | ------------ | -------------------- |
| ink-900 na sand-50           | 14.54        | AA                   |
| brand-900 na bílé            | 13.28        | AA                   |
| brand-900 na sand-50         | 12.51        | AA                   |
| bílá na brand-900            | 13.28        | AA                   |
| bílá na brand-700            | 9.11         | AA                   |
| brand-700 na brand-50        | 8.91         | AA                   |
| `#91D3A6` na stage           | 8.68         | AA                   |
| bílá /72 na brand-900        | 7.62         | AA                   |
| bílá /55 na brand-900        | 5.14         | AA                   |
| ink-500 na bílé              | 4.83         | AA                   |
| ink-500 na card              | 4.62         | AA                   |
| ink-500 na sand-50           | 4.55         | AA, těsně            |
| ink-500 na sand-100          | 4.21         | jen velký text, NÚ-5 |
| bílá /45 na brand-900        | 3.97         | jen velký text, NÚ-4 |
| bílá na brand-500            | 4.05         | jen velký text, NÚ-2 |
| brand-500 na bílé            | 4.05         | jen velký text, NÚ-2 |
| brand-500 na sand-50         | 3.82         | jen velký text, NÚ-2 |
| brand-500 na sand-100        | 3.53         | jen velký text, NÚ-2 |
| brand-500 na brand-900       | 3.28         | jen velký text, NÚ-3 |
| bílá /38 na patičce          | 3.08 až 3.43 | jen velký text, NÚ-4 |
| bílá /35 na brand-900        | 3.00         | jen velký text, NÚ-4 |
| fokus brand-500 na sand-50   | 3.82         | AA (ovládací prvek)  |
| fokus brand-500 na brand-900 | 3.28         | AA (ovládací prvek)  |
| okraj pole sand-200 na bílé  | 1.34         | nevyhovuje, NÚ-12    |

> **Návrh úpravy NÚ-2: zelený akcent jako malý text na světlých plochách**
>
> Problém: brand-500 je u Daniela barva eyebrow (10 až 12 px verzálky, 91 výskytů), názvu týmu v kartě zápasu, linků v článku a štítku „Výkop". Na světlých plochách nemá 4.5:1: sand-50 3.82, bílá 4.05, card 3.88, sand-100 3.53, brand-50 3.96. Totéž obráceně: bílý text 10 px na brand-500 (odznak výhry „V", štítek „1. místo") 4.05.
>
> Návrh: nový token `--color-brand-600: #007A35` (stejný odstín, tmavší) pro zelený text pod 24 px (19 px tučně) a pro malé zelené plochy s bílým textem. Kontrast: sand-50 5.16, bílá 5.48, card 5.24, sand-100 4.77, brand-50 5.36, bílá na brand-600 5.48. brand-500 zůstává pro velký akcentní řádek nadpisu (3.82 na sand-50, 3.53 na sand-100, obojí nad 3:1), pruhy, tečky, podtržení a fokus.

> **Návrh úpravy NÚ-3: zelený a mátový akcent na tmavé**
>
> Problém: na brand-900 používá Daniel jako akcentní text brand-500 (eyebrow „Soutěž", „Klub očima fotografií", čas výkopu 14 px v tmavé kartě): 3.28, na stage 3.73. Jinde na tmavé používá pro stejnou roli sedm různých mátových odstínů (`#6AD094` až `#BAF0C7`, seznam v 2.1).
>
> Návrh: jeden token `--color-mint: #91D3A6` pro akcentní text a linky na tmavých plochách: 7.63 na brand-900, 8.68 na stage, 8.88 na konci přechodu patičky. Ostatní mátové odstíny zrušit. brand-500 na tmavé jen jako pruh, tečka nebo text od 24 px.

> **Návrh úpravy NÚ-4: tlumený bílý text na tmavé**
>
> Problém: Daniel tlumí bílý text v mnoha krocích. Pod 4.5:1 jsou bílá /35 (3.00), /38 (3.27; v patičce 3.08 až 3.43), /40 (3.45), /45 (3.97) a /48 (4.30) na brand-900. Používají se pro 9 až 10 px popisky (nadpisy sloupců patičky, „Výkop", soutěž a kolo v tmavé kartě), tedy nejmenší písmo s nejmenším kontrastem.
>
> Návrh: tři úrovně textu na tmavé: bílá (13.28), bílá /72 (7.62) a bílá /55 (5.14 na brand-900, 4.73 na nejsvětlejší skvrně patičky). Nic pod /55. Na fotkách platí sekce 5.3.

> **Návrh úpravy NÚ-5: šedý text na sand-100 a průhledný šedý text**
>
> Problém: ink-500 na sand-100 má 4.21 (sekce aktualit, galerie, statistik jsou sand-100). Daniel navíc ink-500 zesvětluje průhledností: /80 3.27, /70 2.74, /60 2.31, /45 1.84 na bílé (nápovědy, počty ve filtrech, „Táhni myší…"). Totéž u brand-900 /55 na sand-100 (3.20, počet alb) a /50 na sand-50 (2.87, „NFC Lichnov" nad názvem týmu).
>
> Návrh: ink-500 ztmavit na `#5F6862` (sand-100 5.02, sand-50 5.43, card 5.52, bílá 5.76, brand-50 5.64), na text nepoužívat průhlednost. brand-900 jako tlumený text nejméně /75 (5.55 na sand-100).

### 2.5 Zaoblení

Daniel přidal do Tailwindu `4xl` 2 rem a `5xl` 2.5 rem, jinak píše hodnoty přímo. Skutečné hodnoty podle role:

| Role                                    | Daniel                                            |
| --------------------------------------- | ------------------------------------------------- |
| lišta navigace                          | 22 px                                             |
| dropdown, skupina záložek, panel filtrů | 24 px, 16 px (homepage), 28 px (aktuality)        |
| mobilní menu                            | 30 px, karta v něm 26 px                          |
| karta (zápas, aktualita, album, stav)   | 30 px; 32 px (homepage, týmy); 34 px (připnutá)   |
| velký panel                             | 36, 38 a 42 px (tabulka, featured zápas, galerie) |
| tlačítko                                | 13, 14, 15 a 16 px                                |
| záložka, filtr                          | 11, 12 a 16 px nebo plně kulatý                   |
| štítek (pill)                           | plně kulatý                                       |
| pole formuláře                          | 16 px                                             |
| fotka v článku / v albu / v lightboxu   | 20 / 28 / 24 px                                   |
| znak, avatar, ikonové tlačítko          | plně kulatý                                       |
| šipka v kartě alba                      | 0 (čtverec)                                       |

> **Návrh úpravy NÚ-7: škála zaoblení**
>
> Problém: v kódu je 24 různých poloměrů (2, 4, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38 a 42 px) a stejná role má různé hodnoty: karty 24 až 34 px, tlačítka 13 až 16 px, filtry 11 px, 16 px i kulaté. Šipka v kartě alba je jako jediná ikona hranatá.
>
> Návrh: šest hodnot. `--radius-sm` 12 px (záložka ve skupině, náhled, ikonová dlaždice), `--radius-md` 16 px (tlačítko, pole, skupina záložek, fotka v článku), `--radius-lg` 24 px (lišta navigace, dropdown, panel filtrů, fotka v albu, lightbox), `--radius-xl` 32 px (karta, mobilní menu), `--radius-2xl` 40 px (velký panel), `--radius-full` (štítek, filtr, ikonové tlačítko, znak, avatar; i šipka v kartě alba).

### 2.6 Stíny

Tokeny: `shadow-soft` `0 18px 60px rgb(24 53 42 / 0.08)` (karty při najetí, dropdowny, panely) a `shadow-nav` `0 10px 40px rgb(24 53 42 / 0.07)` (lišta navigace, při najetí `0 18px 48px` /0.13). Ostatní stíny jsou zapsané přímo, vždy v barvě brand-900, například `0 22px 60px` /0.08 (světlá karta zápasu), /0.16 (tmavá karta zápasu), `0 24px 70px` /0.12 až /0.22 (panely galerie), `0 12px 34px` /0.05 (karta alba), `0 8px 24px` /0.05 (skupina záložek). Na fotkách a znacích černé stíny (`drop-shadow 0 6px 16px rgb(0 0 0 / 0.55)`).

> **Návrh úpravy NÚ-8: škála stínů**
>
> Problém: 56 různých zápisů stínu a k tomu výchozí stíny Tailwindu (`shadow-sm` až `shadow-2xl`, černé), které na `next` neexistují.
>
> Návrh: čtyři tokeny. `--shadow-sm` `0 8px 24px rgb(24 53 42 / 0.06)` (skupina záložek, malé karty, tlačítka), `--shadow-soft` beze změny (karty, hover, dropdowny), `--shadow-lg` `0 24px 70px rgb(24 53 42 / 0.16)` (tmavé karty a velké panely), `--shadow-nav` beze změny. Černý stín jen pod znakem na fotce.

> **Návrh úpravy NÚ-9: plochy**
>
> Problém: sedm téměř bílých ploch pro dvě role (`#FAF8F3`, `#F3EFE6`, `#FBFAF6`, `#F7F7F2`, `#F5F2EA`, `#F4F1E9`, `#F8F4E8`) a šest tmavě zelených (`#18352A`, `#102B22`, `#143126`, `#10291F`, `#1B3B2F`, `rgb(9 25 19)`).
>
> Návrh: světlé plochy jen sand-50 (stránka), sand-100 (střídavá sekce), card (krémová karta) a bílá. Tmavé jen brand-900 a `--color-brand-950: #102B22` (dosavadní stage, scéna aktualit, konec přechodu patičky, závoj článku). Přechod patičky a skvrny zůstávají jako dekorace z těchto dvou barev.

## 3. Typografie

Danielův font: `Inter, "Avenir Next", "Segoe UI", "Helvetica Neue", Arial, sans-serif`, vyhlazování `antialiased`, `font-synthesis: none`, `text-rendering: optimizeLegibility`. Použité váhy 500, 600, 700, 800, 900; nadpisy a čísla 900 s výrazně záporným prokladem. Kurzíva se nepoužívá.

> **Návrh úpravy NÚ-1: font se nenačítá**
>
> Problém: Inter je jen první položka ve stacku. Web ho nikde nenačítá (žádný `@font-face`, žádný odkaz na fonty), takže se zobrazí jen tam, kde je Inter nainstalovaný v systému. Ve skutečnosti se web zobrazuje v Segoe UI (Windows), Avenir Next (macOS, iOS) a Robotu (Android). Těsné proklady (-0.05 až -0.082em při váze 900) proto vypadají na každém systému jinak.
>
> Návrh: Inter variable (OFL) self-hosted přes `next/font/local`, váhy 400 až 900, jen latin a latin-ext. Alternativa: ponechat Figtree, který je už self-hosted. Doporučení: Inter, protože odpovídá Danielovu záměru. Pozor: CLAUDE.md (sekce Stack) zmiňuje Figtree; při přijetí se upraví ve stejném PR jako font.

Typová škála, jak ji Daniel používá:

| Styl              | Velikost                     | Váha       | Tracking           | Řádkování  | Použití                                  |
| ----------------- | ---------------------------- | ---------- | ------------------ | ---------- | ---------------------------------------- |
| display-hero      | clamp(3.15rem, 7vw, 6.5rem)  | 900        | -0.072em           | 0.88       | H1 stránek, viz NÚ-15                    |
| display-wordmark  | clamp(3.9rem, 13vw, 13.5rem) | 900        | -0.082em           | 0.7        | „NFC Lichnov" v patičce                  |
| display-team      | 48 / 60 / 82 px              | 900        | -0.07em            | 0.88       | H1 stránky týmu                          |
| display-article   | clamp(2.7rem, 6.3vw, 6.4rem) | 900        | -0.06em            | 0.94       | H1 článku na fotce                       |
| display-spotlight | clamp(2.6rem, 5vw, 5.1rem)   | 900        | -0.058em           | 0.94       | titulek ve scéně aktualit                |
| section-title     | 30 / 36 / 48 px (sm, md)     | 900        | -0.05em            | 0.98       | H2 sekcí                                 |
| card-title-lg     | 30 / 36 px                   | 900        | -0.05em            | 0.98       | připnutá aktualita, album, karta týmu    |
| card-title        | 24 px                        | 800        | -0.04em            | 1.05       | karta aktuality                          |
| subtitle          | 20 px                        | 800        | -0.035em           | 28 px      | názvy v panelech, prázdné stavy          |
| score-xl          | 36 / 60 px                   | 900        | -0.075em           | 1          | výsledek na homepage                     |
| score             | 30 px karta, 36 px detail    | 900        | -0.055 až -0.07em  | 1          | výsledek v kartě a v detailu             |
| kickoff           | 30 px den, 14 px čas         | 900 / 700  | -0.06em / 0        | 1          | výkop                                    |
| figure            | 36 až 48 px                  | 900        | -0.055 až -0.065em | 1          | čísla statistik a faktů                  |
| lead              | 16 / 18 px                   | 400        | 0                  | 28 / 32 px | perex pod H1                             |
| body              | 14 / 16 px (sm)              | 400        | 0                  | 24 / 28 px | odstavce v kartách a sekcích             |
| article           | 16 / 17 px (sm)              | 400        | 0                  | 32 / 36 px | text článku, ink-900                     |
| nav               | 13 px                        | 600        | 0                  | 1.5        | položky navigace                         |
| button            | 14 px (malé 12 px)           | 600 až 800 | 0                  | 1.5        | tlačítka, věta                           |
| eyebrow           | 10 / 12 px (sm)              | 700        | +0.18em            | 1.5        | VERZÁLKY nad nadpisem                    |
| label             | 8 až 10 px                   | 700 až 900 | +0.12 až +0.16em   | 1.5        | VERZÁLKY: popisky čísel, štítky, záhlaví |
| meta              | 11 / 12 px                   | 500 / 600  | 0                  | 16 px      | datum, soutěž, kolo, hřiště              |

Nadpisy jsou ve větné sazbě a často končí tečkou. Typický Danielův prvek je dvoubarevný H1: první řádek brand-900, druhý (akcent) brand-500 jako blok pod ním („Fotbal v / Lichnově."), na tmavé bílá a bílá /48. Verzálky jen v eyebrow, popiscích a štítcích.

Časy a skóre vždy `font-variant-numeric: tabular-nums` (u Daniela jen na dvou místech, zde povinné). Platí i pro tabulky a čísla statistik.

> **Návrh úpravy NÚ-6: drobné písmo**
>
> Problém: popisky v 8 px (15 výskytů: statistiky v hero týmu, záhlaví tabulek statistik, štítky v kartách), 9 px (54) a 10 px (100). Ve verzálkách a s tlumenou barvou jsou to nejhůře čitelné texty webu, často zároveň pod 4.5:1 (NÚ-4, NÚ-5).
>
> Návrh: nejmenší písmo 11 px. Eyebrow 11 px, od 640 px 12 px. Popisky a štítky 11 px. Metadata 12 px.

> **Návrh úpravy NÚ-15: nadpisy**
>
> Problém: H1 stránek má sedm variant clampu (3.0 až 3.3rem, 6.6 až 7vw, 6.2 až 6.7rem; proklad -0.068 až -0.075em; řádkování 0.86 až 0.91). H2 sekcí střídá 30/36/48 px s 36/48 px a proklad -0.05, -0.055 a -0.06em.
>
> Návrh: jeden `display-hero` clamp(3.15rem, 7vw, 6.5rem) / 900 / 0.88 / -0.072em (hodnota PublicPageHero) a jeden `section-title` 30/36/48 px / 900 / 0.98 / -0.05em (hodnota SectionHeading). Ostatní display styly z tabulky zůstávají, protože mají vlastní roli.

## 4. Logo a znak

- Znak klubu se vždy zobrazuje v bílém kruhu: `rounded-full bg-white p-1 ring-1 ring-sand-200`, obrázek `object-contain`. Velikosti: sm 36 px, md 48 px, lg 64 px (80 px od 640 px), hero 96 / 160 / 208 / 224 px (`p-2.5` až `p-3`, ring bílá /80, stín `0 14px 36px rgb(0 0 0 / 0.28)`).
- Znak NFC Lichnov bere `next` z `public/brand/` (Daniel ho bral z `teams.logo_url`). Znaky soupeřů přicházejí z FAČR.
- Bez znaku: kruh brand-700 s iniciálami klubu, bílé písmo 700. Nikdy šedý kruh, nikdy ikona štítu.
- Header: znak md (48 px) a slovo „NFC Lichnov" 15 px / 800 / -0.035em / brand-900 (od 640 px). Mobilní menu stejně.
- Patička nemá znak, ale velkou slovní značku „NFC Lichnov" (display-wordmark, bílá, zarovnaná vpravo, mírně přetéká okraj).
- Na stránce týmu sedí znak na bílé dlaždici 80 / 96 px (radius 24 px, stín `shadow-xl`). V pásu hráčů je znak v kruhu 68 px s 4px lemem brand-900 na rozhraní sekcí.
- Zakázáno: deformace, otočení, obrys, znak bez bílého kruhu na fotce nebo na zelené, znak jako vodoznak přes fotky hráčů.
- Favicon: `favicon.ico` z `main` (na `next` už je).

## 5. Fotografie

### 5.1 Fotka hřiště jako kulisa

`/hero-lichnov-field.webp` (hřiště, smrky, Beskydy, modré nebe; 4624 × 2084) je jedna vrstva pod všemi veřejnými stránkami. Přepíná se jen průhledností (300 ms) a tónem:

- Rám: vpravo nahoře. Pod 640 px celá šířka, výška min(70svh, 588 px); od 640 px min(76svh, 638 px); od 1024 px šířka 72 %, výška min(55svh, 495 px). `object-position: 66% center`.
- Filtr: `saturate(.82) contrast(.92) brightness(1.08)`. Jiné barevné filtry nejsou.
- Světlý tón (výchozí): závoj sand-50 zleva `.98 → .72 (22 %) → .28 (48 %) → .08 (72 %) → .02` a zespodu `.02 → .06 (48 %) → .58 (78 %) → 1`, nad tím `hero-glow` (dvě jemné radiální skvrny, zelená /9 a béžová /28, krytí 45 %).
- Tmavý tón (detail článku a alba): plocha brand-900, závoj brand-900 zleva `1 → .82 (24 %) → .40 (55 %) → .12` a zespodu `.04 → .12 (48 %) → .70 (78 %) → 1`.
- Stránka týmu má vlastní fotku týmu ve stejném rámu (82 % šířky od 1024 px) se silnějším pískovým závojem zleva `.98 → .86 (12 %) → .58 (26 %) → .28 (42 %) → .08 (58 %) → 0 (72 %)`.

### 5.2 Fotky v obsahu

- Karty s fotkou mají tmavý závoj brand-900 zespodu (album: `brand-900 → /82 → 0`, připnutá aktualita: `/0.06 → /0.38 (48 %) → /0.97`).
- Detail článku: fotka přes celou šířku, závoje `rgb(9 25 19)` zleva `.84 → .36 (58 %) → .12` a zespodu `.96 → .36 (55 %) → 0`.
- Scéna aktualit na homepage: fotka maskovaná radiálním a svislým přechodem do stage, smaragdová záře zleva, jemná textura. Jediné místo s maskou fotky.
- Galerie moment na homepage: `saturate(.94) contrast(.97) brightness(.96)`, prolínání fotek 1050 ms.
- Najetí myší: zoom 1.02 za 500 až 700 ms.

Ořezy: karta aktuality 16:10, fotka v článku 4:3, video 16:9, album v detailu v původním poměru (sloupce), karta člena realizačního týmu 4:4.2 (od 640 px), pás hráčů na výšku 310 × 350 až 420 px (`object-top`), OG 1200 × 630.

Bez fotky: Danielova fotka hřiště v ploše brand-900 s krytím 35 až 70 % (podle karty), u hráčů `player-placeholder.webp`, u realizačního týmu `staff-placeholder.webp`. Nikdy šedý obdélník, nikdy ikona fotoaparátu.

Fotky jsou vždy z Lichnova (zápas, trénink, areál, klubovna, ples). Nikdy fotobanka v produkci. Mládež: obličeje zblízka jen se souhlasem rodičů evidovaným v adminu; bez souhlasu záběry zezadu, z dálky, nebo bez dětí. Web nikdy nepřidává jména k fotkám mládeže.

### 5.3 Text na fotce

Text na fotce musí mít kontrast 4.5:1 (velký text 3:1) i v nejhorším místě fotky pod ním, tedy i na bílém pixelu pod světlým textem a na černém pixelu pod tmavým textem. Z toho plynou nejmenší krytí závoje přímo pod textem:

| Text                  | Závoj     | Nejmenší krytí pod textem  |
| --------------------- | --------- | -------------------------- |
| bílá, běžný text      | brand-900 | 66 %                       |
| bílá /80              | brand-900 | 75 %                       |
| bílá /70              | brand-900 | 81 %                       |
| bílá /55              | brand-900 | 94 %                       |
| bílá, běžný text      | brand-950 | 59 %                       |
| brand-900, běžný text | sand-50   | 61 %                       |
| brand-900, velký text | sand-50   | 49 %                       |
| brand-500, velký text | sand-50   | 90 %                       |
| ink-500               | sand-50   | 100 %, tedy nikdy na fotce |

> **Návrh úpravy NÚ-10: světlý závoj hero na mobilu a tabletu**
>
> Problém: na homepage leží H1 a perex přes modré nebe a linii smrků, kde světlý závoj k pravému konci textu klesá pod 30 % (390 px: asi 17 % na konci H1, pod perexem většinou pod 10 %). Měřeno na pixelech fotky s Danielovým filtrem a závoji (p10 = hodnota, pod kterou je 10 % pixelů pod textem):
>
> | Šířka   | Text                         | Potřeba | p10  | Medián |
> | ------- | ---------------------------- | ------- | ---- | ------ |
> | 390 px  | „Lichnově." brand-500, 52 px | 3:1     | 2.44 | 3.33   |
> | 390 px  | perex ink-500, 16 px         | 4.5:1   | 1.12 | 2.05   |
> | 768 px  | „Lichnově." brand-500        | 3:1     | 2.86 | 3.30   |
> | 768 px  | perex ink-500, 18 px         | 4.5:1   | 1.15 | 2.57   |
> | 1440 px | „Lichnově." brand-500, 80 px | 3:1     | 3.76 | 3.82   |
> | 1440 px | perex ink-500, 18 px         | 4.5:1   | 3.53 | 4.55   |
>
> Řádek „Fotbal v" v brand-900 vyhovuje všude (390 px: p10 7.24).
>
> Návrh: pod 1024 px začíná rám fotky až pod textovým blokem hero (text stojí na čisté sand-50, fotka pokračuje pod ním a za kartami zápasů). Od 1024 px závoj zleva drží aspoň 90 % přes celý textový sloupec (perex končí asi na 30 % šířky rámu), potom teprve klesá. Perex na fotce jen v brand-900, ne v ink-500.

> **Návrh úpravy NÚ-11: tmavé závoje pod drobným textem**
>
> Problém: Danielovy závoje jsou kotvené ke kartě, ne k textu, a tlumený text na nich nemá rezervu. Metadata bílá /55 v kartě alba a aktuality leží zhruba na 82 % brand-900: na světlém místě fotky 3.55. Horní řádky dlouhého titulku článku leží jen pod levým závojem (asi 29 % při 70 % šířky): bílá na bílém pixelu 1.92. Číslo dresu `#E8D9A9` v pásu hráčů leží nad 20 % černé: 1.67 na světlém dresu.
>
> Návrh: závoj kotvit k textovému bloku jako dosud `tile-scrim` na `next` (krytí měřené od horní hrany textu), s krytím podle tabulky 5.3: bílý text nejméně 66 %, metadata bílá /80 a nejméně 75 % (místo bílé /55). Titulek článku: spodní závoj sahá nad nejvyšší řádek titulku. Číslo dresu na vlastním štítku brand-900 /80, nebo bílé s černým stínem textu a závojem 66 %.

## 6. Rozvržení

- Obsah: `max-width: 1240px`, okraje 20 px, od 768 px 32 px. Užší bloky: 1180 px (tabulky, statistiky, galerie na homepage), 860 px (text článku), 900 px (jednoduché stránky). Širší: lišta navigace 1210 px, patička 1460 px, e-shop 1480 px.
- Breakpointy: výchozí Tailwind 640 / 768 / 1024 / 1280 px, navíc 480 px (od něj se v kartách zápasů zobrazují názvy klubů). Desktopová navigace od 1024 px.
- Sekce: `py-16 md:py-24` (64 / 96 px); kompaktní `py-14 md:py-20` a `py-10 md:py-12`. Odstup nadpisu sekce od obsahu 32 px.
- Mřížky karet: 1 / 2 (768 px) / 3 (1024 px) sloupce, mezera 16 px. Homepage zápasy: 12 sloupců, výsledek 7, další zápas 5. Hero s textem vpravo: `1fr .46fr` od 1024 px.
- Header je sticky a zabírá v toku 84 px (88 px od 640 px). Hero sekce se o tuto výšku posouvají nahoru (`-mt-[84px]`), aby fotka běžela pod plovoucí lištou. `scroll-padding-top: 7rem`.
- Pořadí sekcí homepage u Daniela: hero (H1, přepínač týmů, výsledek a další zápas, tlačítka, dvě čísla), scéna aktualit, tabulka mužů v tmavém panelu, e-shop, galerie moment, pás hráčů mužů, sociální sítě, partneři, patička.
- Vodorovně posuvné řádky (přepínač týmů, filtry, výpis aktualit na mobilu, pás hráčů, e-shop, související články) skrývají posuvník. Na okraji smí mít jemný přechod do barvy plochy jako náznak dalšího obsahu (u Daniela maska pásu partnerů 3.5 % z každé strany); jinde se přechod jako výplň nepoužívá. Kde není přechod ani šipky, posuvník se neskrývá.

## 7. Komponenty

### Header

Sticky, `z-50`, vnější okraj 12 px (od 640 px 20 px vodorovně a 16 px nahoře). Plovoucí lišta: výška 72 px, max 1210 px, radius 22 px, pozadí card /90, okraj bílá /80, `shadow-nav`, `backdrop-blur-2xl`, při najetí silnější stín; při načtení vyjede o 10 px shora (440 ms).

- Vlevo znak a slovo „NFC Lichnov" (sekce 4).
- Uprostřed (od 1024 px) položky 13 px / 600 / ink-900, padding 14 × 8 px. Najetí, fokus a aktivní stránka: brand-500 a 2 px linka pod textem, která se roztáhne zleva (420 ms). Na `next` aktivní stav podle NÚ-2 v brand-600, linka zůstává brand-500.
- Rozbalovací položky (Týmy, Klub) mají šipku ChevronDown, která se při otevření otočí. Panel: radius 24 px, card /95, okraj bílá /85, ring sand-200 /60, `shadow-soft`, rozmazání; otevírá se najetím i fokusem, vyjede o 8 px (460 ms). Týmy: dva sloupce, 430 px, položka s tečkou (zde barva týmu), názvem 14 px / 600 a nápovědou 11 px „Zápasy · hráči · statistiky". Klub: 330 px, položka s názvem, popisem 11 px a šipkou ArrowUpRight.
- Vpravo tlačítko „Kontakt ↗" (brand-900, bílý text 14 px / 600, radius 15 px; najetí brand-700 a posun o 2 px nahoru).
- Pod 1024 px ikonové tlačítko menu 40 px, bílé, radius 14 px, ring sand-200.

Obsah navigace (položky, Nábor, E-shop, sítě) se řídí `src/config/navigation.ts` na `next`, ne Danielovým seznamem.

### Mobilní menu

Překryv brand-900 /25 s rozmazáním. Panel zprava: celá výška, max 448 px, radius 30 px, card, okraj bílá /70, `shadow-soft`, padding 20 px, vyjede o 20 px (560 ms). Položky 20 px / 600, radius 16 px, najetí bílá. Skupiny Týmy a Klub jako rozbalovací (ChevronDown, výška se animuje), podpoložky 14 px / 500 se svislou linkou sand-200. Dole tmavá karta brand-900 (radius 26 px) s eyebrow, větou „Fotbal v Lichnově. Od nejmenších až po muže." (20 px / 800) a bílým tlačítkem Kontakt. Zavírá Esc, klik mimo a změna stránky.

### Patička a pás partnerů

Pás partnerů: bílá, horní linka brand-900 /7, loga v polích 210 × 86 px (od 640 px 250 × 98 px), nekonečný posun 62 s, maska 3.5 % po stranách, najetí krytí 75 %. Pod `prefers-reduced-motion` stojí a dá se posouvat.

Patička: brand-900 s přechodem a skvrnami (2.1), obsah max 1460 px, nahoře 56 / 64 / 80 px. Tři sloupce, od 1024 px oddělené svislou linkou bílá /14: Klub, Objevuj, Kontakt. Nadpisy sloupců eyebrow 10 px bílá /38 (NÚ-4), odkazy 14 px / 600 bílá /72 (najetí bílá a posun o 2 px vpravo), text bílá /58. Sítě: kulatá tlačítka 40 px, okraj bílá /16, pozadí bílá /5.5, ikony 19 px. Pod tím slovní značka (display-wordmark) a řádek s autorem 11 px bílá /48 vpravo.

### Hero stránky

Světlá kulisa (5.1). Eyebrow brand-500, H1 display-hero dvoubarevný, vpravo nebo pod ním perex (body / lead, ink-500) a volitelný doplněk (štítek s počtem, tlačítka, fakta). Výška min(900 px, 100svh), na mobilu min(840 px, 100svh). Fakta v hero: buňky s linkou brand-900 /10, číslo 20 / 24 px / 900, popisek label.

### Nadpis sekce

Eyebrow (brand-500, mezera 12 px), H2 section-title brand-900, volitelný perex 14 / 16 px ink-500 (max 672 px). Vpravo nebo pod ním odkaz jako bílé tlačítko (radius 15 px, ring sand-200, 14 px / 700, ArrowUpRight; najetí posun nahoru a `shadow-soft`). Na tmavé: eyebrow bílá /45 (NÚ-4), H2 bílá, druhý řádek bílá /48.

### Tlačítka

| Varianta  | Vzhled                                                      | Najetí                     |
| --------- | ----------------------------------------------------------- | -------------------------- |
| tmavé     | brand-900, bílý text 14 px / 600 až 700, padding 20 × 12 px | brand-700                  |
| světlé    | bílá /80 nebo bílá, brand-900 text, ring sand-200           | bílá, `shadow-soft`, posun |
| na tmavé  | bílá, brand-900 text 14 px / 800                            | brand-50 nebo `#DEF2E3`    |
| průhledné | bílá /6, okraj bílá /15, bílý text                          | bílá /12                   |
| malé      | jako tmavé, 12 px, padding 16 × 10 px                       | brand-700                  |
| ikonové   | kruh 40 až 44 px, ring sand-200 nebo bílá /10 na tmavé      | sand-100 nebo bílá /20     |

Ikona vpravo: ArrowRight u výzev k přechodu dál („Zobrazit zápasy →"), ArrowUpRight u odkazů na jinou sekci a ven („Otevřít fotogalerii ↗", „Celý fanshop ↗").

> **Návrh úpravy NÚ-14: tlačítka**
>
> Problém: stejné tmavé tlačítko má radius 13, 14, 15 nebo 16 px, padding 16 × 10, 20 × 12 nebo 24 × 14 px, písmo 12 nebo 14 px a váhu 600 až 900. Tlačítko „Přečíst" ve scéně aktualit je jako jediné ve verzálkách s prokladem +0.09em. ArrowUpRight se používá pro interní i externí odkazy bez pravidla.
>
> Návrh: dvě velikosti. Střední 14 px / 700, padding 20 × 12 px, radius 16 px; malé 12 px / 700, padding 16 × 10 px, radius 12 px. Vždy věta, nikdy verzálky. ArrowRight pro výzvy v rámci webu, ArrowUpRight pro rohy karet a odkazy ven (ty mají navíc text „otevře se v novém okně" pro čtečky).

### Štítky, záložky a filtry

- Štítek (pill): plně kulatý, 9 až 10 px / 700 až 900 / verzálky, padding 10 × 4 až 12 × 6 px. Na světlé: brand-50, brand-700, okraj brand-900 /10. Na tmavé: bílá /10, okraj bílá /15 až /20, bílá /85. Na skle: bílá /65 až /75, okraj bílá /70, rozmazání.
- Přepínač týmů na homepage: skupina radius 16 px, bílá /70, okraj bílá /70, rozmazání, padding 6 px; záložka radius 11 px, 11 px / 700, aktivní brand-900 a bílá, neaktivní ink-500 a najetí sand-100.
- Filtr týmů u zápasů: radius 16 px, 14 px / 700, padding 16 × 10 px; aktivní brand-900 a bílá, neaktivní bílá, ring sand-200, ink-500. Panel kolem: bílá /90, radius 24 px, rozmazání.
- Filtry aktualit: plně kulaté, 12 px / 700 s počtem 9 px; filtr týmů 10 px. Navigace sekcí na stránce týmu: lišta radius 24 px, bílá /82, odkazy radius 16 px, sticky od 768 px.

> **Návrh úpravy NÚ-13: jedna komponenta pro záložky a filtry**
>
> Problém: stejná funkce (výběr týmu nebo kategorie) má šest podob: radius 11, 12, 16 px nebo kulatý, písmo 10, 11, 12 nebo 14 px, okraj ring sand-200, okraj brand-900 /8 nebo žádný.
>
> Návrh: jeden filtr, plně kulatý, 13 px / 700, padding 14 × 8 px (cíl nejméně 32 px na výšku); aktivní brand-900 a bílá, neaktivní bílá, ring sand-200, ink-500 (NÚ-5), najetí brand-900 text. Segmentová varianta pro přepínač ve skupině: kontejner radius 16 px, záložka radius 12 px. Tečka barvy týmu před názvem.

### Zápasy na homepage

Nad kartami popisek „Kategorie" (label brand-500), znak sm a název týmu 18 px / 800, vpravo přepínač týmů. Dvě karty vedle sebe (od 1024 px 7 : 5 sloupců), celé jsou odkazem na detail:

- Poslední výsledek (světlá): bílá /90, okraj sand-200, radius 32 px, stín `0 22px 60px` /0.08, min. výška 300 / 330 px, padding 20 / 28 px. Eyebrow „Poslední výsledek", vpravo soutěž a kolo (10 px ink-500). Uprostřed znaky lg, názvy klubů 14 px / 800 (od 480 px), mezi nimi popisek „Konečný stav" a skóre score-xl brand-900. Dole za linkou datum 12 px / 600 ink-500.
- Nadcházející zápas (tmavá): brand-900, radius 32 px, stín /0.16, radiální záře brand-500 /34 vpravo nahoře. Popisek „Výkop", den 30 px / 900 bílá, čas 14 px / 700 brand-500 (NÚ-3). Dole datum bílá /55 a odkaz „Hřiště" do map (štítek bílá /8, radius 11 px, 10 px / 700).
- Bez zápasu: stejná karta s vnitřním polem (sand-50, resp. bílá /6) a větou „Pro tento tým zatím nemáme…".

### Stavy zápasu (bez Danielova ekvivalentu)

Daniel rozlišuje jen „budoucí" (podle času) a „odehraný" (podle skóre). Pravidla z CLAUDE.md vyžadují víc stavů; všechny používají tokeny výše:

| Stav (CLAUDE.md)                          | Místo skóre                                                      |
| ----------------------------------------- | ---------------------------------------------------------------- |
| naplánovaný, `state = 2`                  | čas výkopu (box brand-50 v kartě, den a čas v tmavé kartě)       |
| odehraný, `state = 3`                     | skóre, tabulkové číslice                                         |
| odehraný zápas přípravky                  | štítek „Odehráno", žádné skóre, střelci ani barva výsledku       |
| čeká na zápis (`state = 2`, výkop > 24 h) | štítek „čeká na zápis" (sand-100, ink-500), bez času a bez skóre |
| jiný stav                                 | štítek „neuvedeno" ve stejném stylu                              |

Události a sestavy jen u odehraných zápasů. Forma týmu (V / R / P) a barvy výsledku jen z odehraných zápasů, nikdy u přípravek. Odpočet do výkopu (flip, z verze 1) Danielův design nemá; pokud zůstane, sedí v tmavé kartě místo dne a času, číslice 30 px / 900 tabulkové, pozadí bílá /7, radius 12 px, pod `prefers-reduced-motion` bez otáčení.

### Karta zápasu (výpis zápasů)

Odkaz přes celou kartu: card, okraj sand-200, radius 30 px, padding 20 / 24 px; najetí bílá, `shadow-soft`, posun o 2 px nahoru. Nahoře název týmu 12 px / 700 brand-500 (NÚ-2) a datum 12 px ink-500, vpravo ChevronRight. Uprostřed domácí a hosté: znak v bílé dlaždici 44 px (radius 16 px, ring černá /5), název 14 / 16 px / 800 (od 480 px); mezi nimi skóre 30 px / 900 nebo box výkopu (brand-50, radius 16 px, čas 16 px / 900, popisek „Výkop" 10 px brand-500). Dole za linkou soutěž, kolo, hřiště 11 px ink-500. Tlačítko „Zobrazit další (n)" pod výpisem: bílé, radius 16 px, okraj sand-200, ChevronDown.

Nejbližší zápas nad výpisem: tmavá karta brand-900, radius 38 px, dvě radiální záře, znaky v dlaždicích 64 / 80 px, názvy 20 / 24 / 30 px / 800, uprostřed box bílá /7 (radius 24 px) s dnem 30 px / 900 a časem; dole soutěž, kolo, hřiště s ikonami Trophy a MapPin, bílá /50 (NÚ-4).

### Detail zápasu

Hero: tmavá karta brand-900 (radius 32 px) s fotkou hřiště v krytí 12 % a přechodem `#18352A → /0.96 → brand-700 /0.82`. Nahoře soutěž a tým jako label bílá /50, uprostřed týmy a skóre 36 px / 900 nebo box výkopu (bílá /7, radius 22 px), dole za linkou bílá /10 datum, hřiště a odkaz do map. Vedle (od 1024 px, 340 px) panel card /92, radius 30 px, okraj sand-200, s fakty o zápase.

Průběh zápasu: svislá linka sand-200 uprostřed (na mobilu vlevo), minuta v kruhu 40 px s lemem 3 px card, barva kruhu podle události (gól brand-900, karta `card-yellow` / `card-red`), událost v bílé kartičce (radius 14 px, ring sand-200): typ 12 px / 800 brand-900, hráč 14 px / 600, detail 11 px ink-500. Konec: kruh „90'" brand-900 a štítek „Konec" (brand-50, brand-700, 10 px / 900 verzálky). Karty v sestavě: obdélníček 2 px radius v barvě karty.

Sestavy: Daniel kreslí hřiště s rozestavením (zelené pole, linky, hráči v kruzích). `next` má seznam; restyle seznamu: položky v bílých dlaždicích radius 16 px, ring sand-200, číslo a pozice 11 px ink-500. Jména podle CLAUDE.md (jen povolené týmy, jinak „Hráč").

### Tabulka soutěže

Bílá, okraj sand-200, radius 32 px. Záhlaví: label 10 px / 700 / +0.16em ink-500, sloupce # / Tým / Z / B a od 640 px Skóre. Řádky 14 px, padding 12 px (hustá varianta 6 px), linka sand-200 /70. Řádek Lichnova: pozadí brand-50, pořadí brand-500 (NÚ-2), název brand-900; ostatní pořadí ink-500 / 800. Body 800 ink-900, čísla tabulková. Znak sm zmenšený na 86 až 88 %.

Tabulka sedí v tmavém panelu brand-900 (radius 38 px na stránce týmu, 42 px na homepage; NÚ-7): vlevo eyebrow, H2 bílá, perex bílá /58 až /60, štítky sezóny a pořadí (pořadí: pill brand-500, bílý text 10 px / 900, NÚ-2), od 1024 px sticky. Vpravo vnitřní pole card, radius 26 až 30 px, padding 6 až 12 px.

### Scéna aktualit (homepage)

Tmavá stage přes celou šířku, od 1024 px výška 800 px. Vlevo aktivní článek: fotka (5.2), řada meta (linka 36 × 2 px mátová, štítek kategorie `#174D35` /55 s mátovým textem, štítek „K zápasu", datum bílá /75), titulek display-spotlight bílá, perex 14 / 17 px bílá /85 (2 řádky), tlačítko „Přečíst" (bílé, radius 16 px, NÚ-14). Má-li článek zápas, nad titulkem velké znaky obou klubů a skóre nebo „VS" (znaky hero, skóre 36 až 72 px / 900 se stínem).

Vpravo (340 / 390 px) seznam až pěti článků: záhlaví „Vyber aktualitu" a počet, položky s náhledem 90 × 64 px (radius 10 px), kategorií 9 px mátovou, titulkem 12 / 13 px / 800 a datem 10 px bílá /50. Vybraná položka: přechod do zelené a 3 px mátový proužek (na mobilu dole, na desktopu vlevo). Výběr najetím, fokusem i klikem. Dole „Více aktualit ↗". Na mobilu je seznam vodorovně posuvný.

### Karta aktuality

Odkaz přes celou kartu: bílá, okraj sand-200, radius 30 px; najetí `shadow-soft` a posun o 2 px nahoru, fotka zoom 1.02 (700 ms). Fotka 16:10 (bez fotky viz 5.2; má-li článek zápas, přes fotku znaky a skóre s jemným tmavým závojem). Text padding 24 px: kategorie eyebrow brand-500, štítek „Zápas" (brand-50, brand-700), vpravo ArrowUpRight; titulek card-title brand-900; perex 14 px ink-500 (3 řádky); za linkou datum 12 px ink-500.

Připnutá aktualita v hero výpisu: tmavá karta s fotkou, radius 34 px, min. výška 300 px, štítek „Připnutá aktualita" s ikonou Pin, titulek card-title-lg bílá, perex bílá /65. Panel filtrů pod hero: card /95, radius 28 px, okraj brand-900 /8, `shadow 0 14px 38px` /0.06; pole hledání výška 48 px, radius 16 px, ikona Search.

`next` má navíc řádkový výpis (`news-row`) a stránkování; řádek přebírá styl karty bez fotky, stránkování filtry z NÚ-13.

### Detail článku

Hero fotka přes celou šířku (5.2), min. výška 530 / 610 / 690 px, obsah dole. Řada meta: kategorie `#B1D4B8` (NÚ-3), tečka, datum, 10 / 12 px / 900 / +0.17em. Titulek display-article bílá (max 1020 px), perex 16 / 20 px bílá /80.

Text: bílá sekce, sloupec 860 px. Nad textem proužek 48 × 6 px brand-500 a popisek. Odstavce article (ink-900), mezinadpisy 800 brand-900 s prokladem -0.035em, odkazy brand-500 podtržené s odsazením 3 px (NÚ-2). Fotky a videa pod textem: nadpis s ikonou Images, mřížka 2 sloupce, fotky 4:3 radius 20 px, video 16:9 na celou šířku na brand-900. Pod textem tlačítko zpět (tmavé, radius 15 px). Související články: sand-100, vodorovně posuvné karty 330 px (radius 24 px, bez okraje, stín `0 12px 30px` /0.06).

### Galerie

Karta alba: odkaz přes celou kartu, plocha brand-900, radius 30 px, stín `0 12px 34px` /0.05 (najetí /0.10). Náhled ze tří fotek vedle sebe jako akordeon: od 640 px se fotka pod myší rozšíří (flex 3.25, 300 ms) a ukáže pořadí v rohu. Dole závoj brand-900 (NÚ-11) s metadaty 10 px bílá /55 (datum · počet fotek, tečka brand-500), titulkem 24 px / 900 (hlavní album 30 / 36 px a perex) a čtvercovou šipkou 40 px (bílá /10, okraj bílá /20; NÚ-7). Hlavní album zabírá dva řádky mřížky, výška 440 / 520 / 590 px, ostatní 300 / 330 px.

Detail alba: tmavá kulisa (5.1), odkaz „Zpět na galerie", eyebrow, H1 display-hero bílá, datum bílá /60, popis bílá /70. Fotky ve sloupcích 1 / 2 / 3 (mezera 16 px), radius 28 px, pozadí sand-100, najetí zoom 1.02; popisek fotky v bílém pruhu pod ní 12 px ink-500. Postupný nástup fotek (krok 95 ms).

Lightbox: brand-900 /95 s rozmazáním přes celou obrazovku, fotka max 82vh, radius 24 px, `shadow-2xl`; ovládání kulatá tlačítka 44 px bílá /10 (najetí /20) se šipkami a X; pod fotkou pořadí „3 / 24" a popisek 12 px bílá /55 (4.69 na závoji, vyhovuje). Esc, šipky, klik mimo zavírá. Otevření 420 ms, zavření 320 ms.

Galerie moment na homepage: fotka v panelu brand-900 (radius 34 / 42 px, 84 % šířky od 1024 px) se střídajícími se fotkami alb, přes ni tmavá karta (430 px, radius 34 px) s ikonou Images v dlaždici bílá /10, eyebrow, H2 „Život klubu / v obrazech.", textem, vybraným albem a bílým tlačítkem „Otevřít fotogalerii ↗".

### Týmy

Výpis: karty radius 32 px, padding 24 / 28 px, min. výška 230 px, najetí posun o 4 px nahoru a `shadow-soft`. První karta (Muži) tmavá s fotkou hřiště v krytí 12 % a přechodem, znak v bílé dlaždici (radius 24 px); ostatní card, okraj sand-200, najetí bílá. Dole label (kategorie · sezóna), název 30 px / 900, věta 14 px.

Stránka týmu:

- Hero s fotkou týmu (5.1): znak v dlaždici, label „NFC Lichnov" a štítky kategorie a sezóny (bílá /68, okraj brand-900 /10), vpravo tlačítko „Fotogalerie" (tmavé, kulaté). Soutěž jako eyebrow, H1 display-team, pod linkou brand-900 /12 fakta: popisek label 8 px (NÚ-6), hodnota 18 px / 900, detail 10 px; forma jako kruhy 28 px (V: brand-500 a bílá, NÚ-2; R: bílá /70, okraj; P: sand-100 /70, ink-500).
- Pod hero pruh bílá /72 s rozmazáním: poslední výsledek a další zápas vedle sebe (label, znaky 32 px v dlaždici radius 8 px, skóre 24 px / 900 nebo den a čas) a odkaz „Všechna utkání →".
- Navigace sekcí (Tabulka, Statistiky, Galerie, Hráči, Realizační tým, Všechna utkání), sticky od 768 px (NÚ-13).
- Tabulka v tmavém panelu. Statistiky sezóny: přepínač metriky (kulaté filtry 10 px), dvě karty souhrnu (radius 22 px), tabulka hráčů (min. šířka 760 px, radius 30 px, záhlaví label 9 px, avatar 40 px v kruhu, hodnoty s tabulkovými číslicemi).
- Pás hráčů a realizační tým (níže), galerie moment týmu.

### Pás hráčů

Tmavý pás brand-900 přes celou šířku s 4 až 5 px proužkem brand-500 nahoře. Karty hráčů vodorovně posuvné, nekonečné, tažení myší i šipkami: výška 350 / 390 / 420 px, šířka 72vw (max 310 px), 42vw, 31vw a od 1024 px sedm na řádek; svislé linky bílá /10. Fotka zespodu (92 % výšky, `object-top`), přechod černá /75 zespodu, číslo dresu 30 px / 900 `#E8D9A9` (NÚ-11), jméno 20 px / 800 bílá, pozice label bílá /50 (NÚ-4). Pod pásem 7 px linka brand-900 se znakem v kruhu 68 px uprostřed, který přesahuje do další sekce.

Soukromí: pás hráčů jen pro týmy s `showsPlayerNames` v `src/config/teams.ts` (dnes Muži). Ostatní týmy mají soupisku bez jmen („Hráč") a bez fotek obličejů, podle CLAUDE.md.

Realizační tým: karty bílá /82 s rozmazáním, radius 30 px, na mobilu fotka 116 px vlevo, od 640 px fotka 4:4.2 nahoře; role eyebrow brand-500, jméno 20 px / 800, popis 14 px ink-500 (3 řádky). Mřížka vycentrovaná, max 390 px na kartu.

### Klubové stránky

Hero jako hero stránky s fakty. Sekce střídají bílou, sand-100 a tmavé panely. Dlaždice:

- Rozcestník (ExploreCard): `#F4F1E9` (NÚ-9), radius 32 px, min. výška 250 px, eyebrow, ArrowUpRight, název 30 px / 800, text 14 px; najetí bílá, `shadow-soft`, posun nahoru.
- Číslo (StatCard): card, okraj sand-200, radius 30 px, číslo 36 px / 900, popisek label.
- Kontakt (ContactCard): card, radius 32 px, ikona v dlaždici 48 px brand-50 / brand-700 (radius 16 px), popisek, hodnota 20 px / 800 (odkaz najetí brand-500).
- Osoby (PersonRow): řádky s rolí (label 160 px) a jménem 800.
- Záznamy a statistiky klubu: karty radius 32 px se stínem `0 18px 60px rgb(18 48 36 / 0.08)` a rozmazáním, tabulky jako u týmu, přepínač žebříčků (radius 12 px, NÚ-13).

`next` má navíc stránky Partneři (`partner-cards`), Nábor, historii s časovou osou a archivní tabulky sezon: přebírají dlaždice výše (karta card, radius dle NÚ-7, eyebrow, nadpis sekce).

### Formuláře a pole

Pole hledání: výška 48 px, bílá, radius 16 px, okraj brand-900 /8, fokus okraj brand-500 /35, ikona brand-900 /45, text 14 px / 600 brand-900, placeholder ink-500 /55. Na mobilu písmo polí 16 px (bez zoomu na iOS). Danielův admin: `admin-input` výška 48 px, radius 16 px, okraj `#E7E0D2`, fokus okraj brand-500 /72 a prstenec 4 px brand-500 /9.

> **Návrh úpravy NÚ-12: hranice polí**
>
> Problém: okraj pole je jediná vizuální hranice ovládacího prvku a má mít 3:1. Danielovy okraje: brand-900 /8 na bílé 1.15, `#E7E0D2` 1.31, sand-200 1.34. Placeholder ink-500 /55 má asi 2.1.
>
> Návrh: okraj polí brand-900 /55 (3.35) nebo ink-500 (4.83), fokus 2 px brand-500. Placeholder ink-500 bez průhlednosti (s NÚ-5 `#5F6862`). Okraje karet a dekorativní linky zůstávají sand-200 (nejsou hranicí ovládacího prvku).

### Načítání, prázdný a chybový stav

- Načítání: řádky 80 px, radius 24 px, bílá /70, okraj sand-200 /70, nástup s krokem 70 ms a lesk přejíždějící 1.45 s. Celostránkové načítání kopíruje hero a sekce prázdnými bloky. Skeleton se ukáže až po 140 ms.
- Prázdný stav: card, okraj sand-200, radius 30 px, padding 24 × 44 px, uprostřed proužek 40 × 4 px brand-500, titulek 20 px / 800 brand-900, text 14 px ink-500.
- Chyba: stejný tvar, okraj `error-line`, pozadí `error-bg` /70, proužek `error-accent`, tlačítko „Zkusit znovu" (tmavé, radius 16 px).

### Sociální sítě a e-shop (homepage)

Sociální sítě: bílá sekce, nadpis „Navštivte nás na / sociálních sítích.", tři karty (card, radius 26 px, min. výška 204 px), ikona v bílé dlaždici 56 px (radius 18 px) v barvě sítě. Najetí: karta se vyplní přechodem sítě (Facebook `#1877F2 → #174890`, Instagram `#F4A145 → #E44483 → #8C47C5`, TikTok `#153E3F → #883F69`), text bílý, posun o 4 px. Jediné místo, kde se používají barvy cizích značek.

E-shop: bílá sekce s fotkou hřiště v krytí 30 % ve stupních šedi a bílým závojem /52, obří nápis „FANSHOP" brand-500 /14 (clamp(9rem, 20vw, 20rem)) jako dekorace, vlevo nadpis a tlačítko, vpravo vodorovně posuvné karty produktů 280 až 325 × 480 až 510 px (radius 26 px, cena ve štítku, název 20 / 24 px / 900, kruhová šipka). `next` má jen odkaz E-shop v hlavičce a patičce.

### Ikony

lucide-react (ISC), tah 2, u sociálních sítí 1.8, velikosti 12 až 22 px; TikTok jako vlastní SVG. Používané: ArrowRight, ArrowUpRight, ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, Menu, X, MapPin, CalendarDays, CalendarClock, Clock3, Trophy, Images, Play, Pin, Search, ShieldCheck, Shield, Users, UsersRound, Building2, Mail, Phone, Flag, Goal, Home, ShoppingBag, Check, ArrowUp, ArrowDown, Facebook, Instagram. Ikony v kruzích jen jako ovládací prvky nebo ikona v dlaždici u kontaktu a galerie, ne jako dekorace odstavců.

## 8. Pohyb

- Křivky: `--motion-ease: cubic-bezier(0.22, 1, 0.36, 1)` (výchozí i `ease-smooth`), `--motion-ease-soft: cubic-bezier(0.16, 1, 0.3, 1)` (nástupy obsahu).
- Délky (proměnné): fast 280 ms, base 420 ms, slow 720 ms. Výchozí délka přechodu v Tailwindu 380 ms.
- Najetí: posun karty o 2 až 4 px nahoru, zoom fotky 1.02 (500 až 700 ms), šipka ArrowUpRight o 2 px nahoru a vpravo, změna barvy.
- Nástupy: obsah stránky z 0.84 na 1 (340 ms), sekce s daty fade 540 až 600 ms, karty v mřížce postupně (krok 95 ms, posun 10 px, 760 ms), přepnutí karty v přepínači 520 až 560 ms.
- Menu a dropdowny 420 až 560 ms, lightbox 420 / 320 ms, prolínání fotek 700 a 1050 ms, pás partnerů 62 s lineárně.
- Žádný parallax. Pod `prefers-reduced-motion: reduce` jsou všechny animace a přechody na 0.01 ms a scroll okamžitý; pás partnerů stojí a dá se posouvat, duplikát log se skryje.

> **Návrh úpravy NÚ-16: délky pohybu**
>
> Problém: v kódu je 22 různých délek (180, 200, 220, 260, 280, 300, 320, 340, 380, 420, 440, 460, 500, 520, 540, 560, 600, 700, 720, 760, 1000 a 1050 ms) a proměnné `--motion-*` se používají jen v CSS, ne v komponentách.
>
> Návrh: tři délky. fast 200 ms (barvy, stín, ikony), base 420 ms (menu, dropdown, přepínač, posun karty), slow 700 ms (zoom a prolínání fotek, nástup sekce). Krok postupného nástupu 95 ms. Výjimky jen pás partnerů a prolínání galerie moment.

## 9. Přístupnost

- WCAG 2.2 AA. Kontrast 4.5:1, velký text 3:1, ovládací prvky, fokus a hranice polí 3:1 (sekce 2.4, NÚ-2 až NÚ-5, NÚ-12). Text na fotkách podle 5.3.
- Fokus: `outline: 2px solid` brand-500, odsazení 3 px, jen `:focus-visible`. Na tmavých plochách a fotkách bílý obrys. Karta jako odkaz má fokus na celé kartě (u Daniela `ring-2` a `ring-offset-2`).
- Odkaz „Přeskočit na obsah": brand-900, bílý text 14 px / 700, radius 12 px, vlevo nahoře, viditelný jen při fokusu.
- Cíle dotyku aspoň 24 × 24 px; ikonová tlačítka 40 až 44 px, tečky karuselu 36 px.
- Celá karta jako odkaz: překryvný odkaz s `aria-label` (kdo s kým, nebo titulek), vnořené ovládací prvky (odkaz do map) nad ním.
- Přepínač týmů `role="tablist"` a `aria-selected`, filtry `aria-pressed`, karusely `aria-roledescription="carousel"` a šipky na klávesnici, dialogy (menu, lightbox, album) `aria-modal`, Esc a návrat fokusu.
- Barva nikdy nenese informaci sama: forma má písmena V / R / P, barva týmu stojí vedle názvu, aktivní záložka má i jinou plochu.
- Obrázky: obsahové s `alt`, dekorativní (kulisa, závoje, náhledy v seznamu) s `alt=""` a `aria-hidden`.
- Pohyb vypnutý pod `prefers-reduced-motion` (sekce 8). Na mobilu písmo polí 16 px.
- Světlý režim, bez tmavého režimu.

## 10. Grafiky na sítě a OG obrázek

Danielův design šablony pro sociální sítě a nástěnku nemá. Šablony z verze 1 neplatí; když budou potřeba, vzniknou z tokenů tohoto souboru. OG obrázek článku (1200 × 630) přebírá tokeny: fotka článku se závojem brand-900 podle 5.3 (bez fotky plocha brand-900 s fotkou hřiště), znak v bílém kruhu, titulek 900 bílý, kategorie mátová (NÚ-3).

## 11. Jazyk

Krátké věty, přítomný čas. Tykání ve výzvách rodičům a dětem („Přiveď dítě na fotbal"), vykání v kontaktech a dokumentech. Výsledek z pohledu čtenáře: nejdřív kdo s kým, pak skóre. Česká typografie: uvozovky „ ", nikdy pomlčky místo vět, žádné verzálky pro důraz, žádné emoji v nadpisech, žádné fráze z tiskových zpráv. Texty jsou z `src/content` a `src/config` na `next`, ne z Danielova webu.

## 12. Zakázáno

- Barvy mimo tokeny sekce 2 (výjimky: barvy sociálních sítí v jejich kartách, stavové barvy).
- Text pod 4.5:1 (velký text pod 3:1), i na fotkách, měřeno v nejhorším pixelu.
- Zelený akcent brand-500 jako běžný text pod 24 px (19 px tučně); viz NÚ-2.
- Barva týmu jako plocha nebo barva textu.
- Font z externího CDN a nenačtený font (vždy self-hosted, NÚ-1).
- Verzálkové nadpisy a verzálková tlačítka. Verzálky jen v eyebrow, popiscích a štítcích.
- Text menší než 11 px (po schválení NÚ-6), zaoblení a stíny mimo škálu (po schválení NÚ-7 a NÚ-8).
- Zelený nebo barevný filtr na fotkách; jediný filtr je ten z 5.1. Fotobanka v produkci.
- Znak bez bílého kruhu na fotce nebo na zelené, znak jako vodoznak přes fotky hráčů.
- Jména mládeže a obličeje mládeže bez souhlasu (CLAUDE.md, Soukromí).
- Kódy soutěží („MLP A") místo názvů, emoji, dlouhé pomlčky.
- Parallax a pohyb, který se nevypne pod `prefers-reduced-motion`.

Danielův design naopak výslovně používá to, co verze 1 zakazovala: zaoblení, stíny, matné sklo s rozmazáním, přechody a závoje v barvě brand-900, druhou barvu v nadpisu.

## 13. Přehled návrhů úprav

| NÚ    | Oblast           | Problém (měření)                                                 | Návrh                                                         |
| ----- | ---------------- | ---------------------------------------------------------------- | ------------------------------------------------------------- |
| NÚ-1  | Font             | Inter se nenačítá, web se zobrazuje v systémových fontech        | self-hosted Inter variable (nebo ponechat Figtree)            |
| NÚ-2  | Zelený malý text | brand-500 na světlé 3.53 až 4.05, bílá na brand-500 4.05         | brand-600 `#007A35` pro text pod 24 px (4.77 až 5.48)         |
| NÚ-3  | Akcent na tmavé  | brand-500 na brand-900 3.28; sedm mátových odstínů               | jeden token mint `#91D3A6` (7.63)                             |
| NÚ-4  | Tlumená bílá     | bílá /35 až /48 na brand-900 3.00 až 4.30                        | jen bílá, /72, /55 (nejméně 5.14)                             |
| NÚ-5  | Šedý text        | ink-500 na sand-100 4.21; průhledné šedé 1.84 až 3.27            | ink-500 `#5F6862` (5.02 na sand-100), bez průhlednosti        |
| NÚ-6  | Drobné písmo     | popisky 8, 9 a 10 px (169 výskytů)                               | nejméně 11 px, eyebrow 11 / 12 px, metadata 12 px             |
| NÚ-7  | Zaoblení         | 24 hodnot, stejná role 24 až 34 px                               | škála 12 / 16 / 24 / 32 / 40 px a kulaté                      |
| NÚ-8  | Stíny            | 56 hodnot a výchozí stíny Tailwindu                              | čtyři tokeny sm, soft, lg, nav                                |
| NÚ-9  | Plochy           | sedm krémových a šest tmavě zelených odstínů                     | sand-50, sand-100, card, bílá; brand-900, brand-950           |
| NÚ-10 | Hero na mobilu   | perex p10 1.12 (390 px), akcent H1 p10 2.44 (potřeba 3)          | fotka pod textem do 1024 px, od 1024 px závoj 90 % pod textem |
| NÚ-11 | Tmavé závoje     | metadata na fotce 3.55, titulek článku až 1.92, číslo dresu 1.67 | závoj kotvený k textu, krytí podle tabulky 5.3                |
| NÚ-12 | Hranice polí     | okraj pole 1.15 až 1.34 (potřeba 3)                              | okraj brand-900 /55 (3.35) nebo ink-500 (4.83)                |
| NÚ-13 | Záložky a filtry | šest podob téže funkce                                           | jeden kulatý filtr 13 px a segmentová varianta                |
| NÚ-14 | Tlačítka         | čtyři radiusy, tři paddingy, jedno verzálkové                    | dvě velikosti, radius 16 / 12 px, vždy věta                   |
| NÚ-15 | Nadpisy          | sedm variant H1, tři varianty H2                                 | jeden display-hero a jeden section-title                      |
| NÚ-16 | Pohyb            | 22 různých délek                                                 | fast 200, base 420, slow 700 ms                               |
