---
name: Green Roamer
description: Ceylon Stamp Album. Every film is a perforated, bilingual, postmarked stamp, kept on a cream album page by day and a deep-gray stockbook page by night.
colors:
  album-cream: "hsl(43 30% 94%)"
  album-ink: "hsl(90 6% 11%)"
  leaf-green: "hsl(145 56% 26%)"
  card-cream: "hsl(45 33% 97%)"
  surface-cream: "hsl(43 24% 90%)"
  muted-ink: "hsl(75 5% 33%)"
  rule-tan: "hsl(40 16% 78%)"
  field-tan: "hsl(40 14% 62%)"
  postal-red: "hsl(6 64% 42%)"
  stamp-paper: "hsl(45 40% 98%)"
  ink-ceylon-maroon: "hsl(340 66% 33%)"
  ink-italia-blue: "hsl(222 61% 42%)"
  ink-helvetia-red: "hsl(8 63% 45%)"
  ink-road-ochre: "hsl(38 79% 34%)"
  stockbook-gray: "hsl(100 5% 8%)"
  stockbook-card: "hsl(100 4% 12%)"
  night-text: "hsl(60 9% 87%)"
  night-muted: "hsl(60 4% 64%)"
  night-rule: "hsl(100 3% 22%)"
  night-leaf: "hsl(142 52% 64%)"
  night-paper: "hsl(45 14% 83%)"
typography:
  display:
    fontFamily: "Noto Serif, Noto Serif Sinhala, Georgia, serif"
    fontSize: "56px"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.02em"
    fontVariation: "\"wdth\" 80"
  headline:
    fontFamily: "Noto Serif, Noto Serif Sinhala, Georgia, serif"
    fontSize: "36px"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.02em"
    fontVariation: "\"wdth\" 80"
  title:
    fontFamily: "Noto Serif, Noto Serif Sinhala, Georgia, serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.375
    fontVariation: "\"wdth\" 100"
  body:
    fontFamily: "Noto Serif, Noto Serif Sinhala, Georgia, serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.625
    fontFeature: "\"kern\", \"liga\""
    fontVariation: "\"wdth\" 100"
  body-small:
    fontFamily: "Noto Serif, Noto Serif Sinhala, Georgia, serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.375
  caption:
    fontFamily: "Noto Serif, Noto Serif Sinhala, Georgia, serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.375
  label:
    fontFamily: "Noto Serif, Georgia, serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "0.08em"
    fontVariation: "\"wdth\" 70"
  denomination:
    fontFamily: "Noto Serif, Georgia, serif"
    fontSize: "36px"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "\"tnum\""
    fontVariation: "\"wdth\" 75"
rounded:
  field: "12px"
  card: "24px"
  panel: "28px"
  pill: "999px"
spacing:
  gutter: "16px"
  gutter-wide: "24px"
  stack: "40px"
  section: "96px"
  container: "72rem"
components:
  button-primary:
    backgroundColor: "{colors.leaf-green}"
    textColor: "{colors.card-cream}"
    typography: "{typography.title}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-primary-small:
    backgroundColor: "{colors.leaf-green}"
    textColor: "{colors.card-cream}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "40px"
  button-quiet:
    textColor: "{colors.album-ink}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  chip:
    textColor: "{colors.album-ink}"
    typography: "{typography.body-small}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  chip-selected:
    backgroundColor: "{colors.album-ink}"
    textColor: "{colors.album-cream}"
    rounded: "{rounded.pill}"
  nav-link:
    textColor: "{colors.muted-ink}"
    typography: "{typography.body-small}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "44px"
  field:
    backgroundColor: "{colors.card-cream}"
    textColor: "{colors.album-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "24px 16px 8px"
    height: "56px"
  card:
    backgroundColor: "{colors.card-cream}"
    rounded: "{rounded.card}"
    padding: "24px"
  stamp:
    backgroundColor: "{colors.stamp-paper}"
    padding: "10px"
---

# Design System: Green Roamer

## Overview

**Creative North Star: "The Ceylon Stamp Album"**

The site is a collector's album for a walking channel. Each film is a stamp: a perforated paper tile carrying an engraved-duotone still, a bilingual legend in its country's ink, the running time as its denomination, and a round postmark with the upload date. The page around the stamps is quiet chrome in two inks, cream album paper and near-black type with a single leaf green, so the colour on the page belongs to the films.

Light mode is a cream album leaf; dark mode is a deep-gray stockbook page, never pure black, where the stamps keep light paper and sit on the page like real stamps under a desk lamp. Density is low: one hook, one action, and stamps arranged in glassine strips that snap whole stamps into view with the next one peeking.

Motion is CSS-only and physical. Controls sink on press and spring back; titles shrink with the scroll instead of vanishing; postmarks draw on once. Nothing loops and nothing waits on JavaScript.

**Key Characteristics:**
- Perforated stamp tiles with engraved duotone stills that turn to full colour on hover or focus.
- Bilingual legends: Sinhala first, condensed Latin capitals after.
- One serif superfamily (Noto Serif with Noto Serif Sinhala), hierarchy from width axis, weight and size.
- Two-ink chrome; country inks only on stamps.
- Pill controls with light from above; a soft green glow only on the dark-mode primary pill.
- CSS-only motion on a spring `linear()` curve, capped at 300ms for state changes.

### Named Rules

**The Spring Rule.** All motion is CSS: transitions, keyframes and scroll-driven animations, no animation library and no `requestAnimationFrame`. State changes and entrances use the exponential ease-out or the light spring (a `linear()` curve) and last no longer than 300ms. The only longer motions are the one-shot postmark draw-on (900ms) and the rolling numbers in the ledger (900 to 1100ms), which play once and settle.

**The Scroll Title Rule.** A page's large title shrinks to 62% over the first 160px of scroll, and between 80px and 140px the top bar swaps the wordmark for the page title. Both are scroll-driven CSS animations behind `@supports (animation-timeline: scroll())`; without support the title stays still.

**The Reduced Motion Rule.** Under `prefers-reduced-motion: reduce`, every animation and transition collapses to 0.01ms with no delay, and postmarks render already drawn. Nothing essential depends on motion.

## Colors

Two inks for chrome, four country inks rationed to stamps, on cream paper by day and deep gray by night.

### Primary
- **Leaf Green** (`leaf-green`): the single chrome accent. Primary pills, "see all" links, focus rings, caret, selection tint and the focused field label. In dark mode it lifts to **Night Leaf** (`night-leaf`) so it reads on gray.

### Secondary
- **Ceylon Maroon** (`ink-ceylon-maroon`): Sri Lanka's stamp ink, taken from the flag's maroon.
- **Italia Blue** (`ink-italia-blue`): Italy's stamp ink.
- **Helvetia Red** (`ink-helvetia-red`): Switzerland's stamp ink.
- **Road Ochre** (`ink-road-ochre`): the ink for films with no recognised country ("On the road").

Each ink prints the duotone still, the legend and the denomination of its own stamps. Dark mode uses slightly darker, less saturated versions of the same four hues so the inks keep contrast on the darker night paper.

### Tertiary
- **Postal Red** (`postal-red`): errors and destructive states only.

### Neutral
- **Album Cream** (`album-cream`): the light page background.
- **Album Ink** (`album-ink`): body text and headings in light mode; also the fill of a selected chip.
- **Card Cream** (`card-cream`): cards, form panels and field fills; also the text colour on primary pills.
- **Surface Cream** (`surface-cream`): recessed panels such as the closing "next walk" panel, and the body behind the shell when the mobile menu is open.
- **Muted Ink** (`muted-ink`): leads, captions, secondary title lines, label headings and resting nav links.
- **Rule Tan** (`rule-tan`) and **Field Tan** (`field-tan`): borders and field strokes.
- **Stamp Paper** (`stamp-paper`): the paper of every stamp, lighter than the page so the tile reads as a separate object.
- **Stockbook Gray** (`stockbook-gray`) and **Stockbook Card** (`stockbook-card`): the dark page and its cards.
- **Night Text** (`night-text`), **Night Muted** (`night-muted`), **Night Rule** (`night-rule`): dark-mode text at about 87% lightness, secondary text, and hairlines.
- **Night Paper** (`night-paper`): stamp paper in dark mode, kept light so stamps stay paper objects on the stockbook.

### Named Rules

**The Two Inks Rule.** Chrome uses only ink (text colour at varying opacity) and leaf green. Country inks appear only on stamps, set per stamp through a single `--ink` variable chosen from the film's country.

**The Ink Adaptation Rule.** The country inks deliberately depart from the direction contract's palette. Sri Lanka prints in the flag's maroon, not a generic red. Italy prints in blue, not green, because a green stamp ink would collide with the leaf-green chrome accent and blur the Two Inks Rule. Any new country gets an ink that differs in hue from leaf green and from the existing four.

**The Stockbook Rule.** Dark mode is a deep gray page (8% lightness), never pure black. Body text sits at about 87% lightness, never pure white. Photographs dim to 82% brightness. Stamps keep light paper.

## Typography

**Display Font:** Noto Serif, width axis 80 (with Georgia, serif)
**Body Font:** Noto Serif, width axis 100 (with Georgia, serif)
**Label/Mono Font:** Noto Serif, width axis 70 for stamp legends and short labels; Noto Serif Sinhala sets every Sinhala run

**Character:** One superfamily across the whole album. Condensed heavy cuts read as engraved stamp lettering; the full-width roman carries reading text; Sinhala and Latin share the same serif voice.

### Hierarchy
- **Display** (800, 40px on mobile to 56 to 60px on wide screens, 1.12): the home hook and page large titles. Slightly tightened (-0.02em) and condensed to width 80.
- **Headline** (800, 28px on mobile to 36px, 1.12): section headings and the mobile menu's links, same condensed cut as display.
- **Title** (600, 20px, 1.375): the newest film's title beside the hero stamp.
- **Body** (400, 17px, 1.625): leads and reading text, kept to about 42rem wide.
- **Body Small** (500 to 600, 15px): stamp captions, nav links, chips, footer links.
- **Caption** (400, 13px): secondary title lines and dates, in muted ink.
- **Label** (700, 12 to 13px, 0.08em tracking, uppercase, width 70): Latin stamp legends and the short headings over link lists.
- **Denomination** (700, tabular figures, width 75): the running time on a stamp, 18px on grid stamps and 30 to 36px on the hero stamp.

### Named Rules

**The Sinhala Rule.** Sinhala never takes letter-spacing or uppercase. Any element marked `lang="si"` resets tracking to 0 and case transforms to none, overriding every label or legend style. Only Latin runs are tracked and capitalised. Mark every Sinhala run with `lang="si"`.

**The One Family Rule.** Hierarchy comes from the width axis, weight, size and case of Noto Serif, never from a second typeface.

## Layout

Content sits in a single centred column of 72rem with 16px side padding, rising to 24px from the 640px breakpoint. Sections are separated by 96px. Two-column splits start at the 768px breakpoint, such as hero stamp and hook, or ledger and copy. Below that everything stacks. The first viewport pairs the large hero stamp with one hook, one film title and one primary pill.

Stamps live in glassine strips. A strip is a horizontal scroller that snaps whole stamps with a 20px gap. Its padding aligns the first stamp with the content column, and the next stamp peeks past the edge. List items enter in a 25ms cascade capped at 4 steps, so the whole list lands within 300ms. Opening bands (the home hero, the destinations header, error pages) carry faint ruling lines every 48px, like a stockbook leaf.

## Elevation & Depth

Depth is physical and lit from above. In light mode, stamps cast a small two-layer drop shadow that follows their perforated outline. Primary pills carry a top highlight and a short shadow below, and cards use a hairline shadow. In dark mode shadows give way to edges. Stamps drop their shadow and read by their light paper, while cards and the shifted page shell take a 1px inset edge in text colour at 10 to 14%. The primary pill gains a soft leaf-green glow.

### Shadow Vocabulary
- **Stamp lift** (`drop-shadow(0 1px 1px hsl(var(--shadow-color) / 0.16)) drop-shadow(0 6px 10px hsl(var(--shadow-color) / 0.12))`): every stamp in light mode; removed in dark mode.
- **Pill light** (`inset 0 1px 0 hsl(0 0% 100% / 0.22), 0 1px 1px hsl(var(--shadow-color) / 0.2), 0 6px 14px -4px hsl(var(--shadow-color) / 0.3)`): primary pills in light mode.
- **Pill glow** (`inset 0 1px 0 hsl(0 0% 100% / 0.35), 0 0 0 1px hsl(var(--primary) / 0.5), 0 6px 24px -6px hsl(var(--primary) / 0.55)`): primary pills in dark mode.
- **Card rest** (`0 1px 2px hsl(var(--shadow-color) / 0.08), 0 8px 24px -12px hsl(var(--shadow-color) / 0.2)`): form and info cards in light mode; dark mode uses `inset 0 0 0 1px hsl(var(--foreground) / 0.1)`.
- **Shell lift** (`0 1px 2px hsl(var(--shadow-color) / 0.12), 0 24px 48px -12px hsl(var(--shadow-color) / 0.35)`): the page shell when the mobile menu slides it aside.

### Named Rules

**The Glow Rule.** Glow is reserved for the primary pill in dark mode. No other element glows in either mode.

## Shapes

There are two shape families. Stamps are rectangles whose edges are bitten by round perforations, made with a CSS mask with 5px holes on a 15px pitch (6px holes on 18px on the hero). Postmarks are round with a circular date, and they overlap the stamp's corner at a tilt. Everything a hand presses is a full pill (999px): buttons, chips, nav links and icon buttons. Containers are soft rectangles: fields at 12px, cards at 24px, large panels at 28px. Hairlines are 1px in text colour at 10 to 15% opacity.

### Named Rules

**The Perforation Rule.** Perforated edges belong to stamps: the film stamps, the brand mark in the header, and the return-to-sender stamp on error pages. The empty "next walk" slot is drawn as a dashed outline, not a stamp. Buttons, cards, panels and other chrome never take perforations.

## Components

### Buttons
- **Shape:** full pill (999px).
- **Primary:** leaf-green fill with card-cream text, 48px tall with 24px sides, 17px semibold, a 20px icon with a 10px gap, and the Pill light shadow. It is the largest control on any screen.
- **Small primary:** 40px tall, 18px sides, 15px, used for Subscribe in the top bar.
- **Hover / Focus:** hover softens the fill to 92%; focus shows a 2px leaf-green outline offset by 2px. On press the button sinks 1px and scales to 0.97 in 80ms, then springs back.
- **Quiet:** no fill, a 1px inset ring in text colour at 32%, with a 5% text-colour wash on hover. Secondary calls such as "Subscribe" beside "Watch" may also be a plain underlined 17px semibold link.

### Chips
- **Style:** 44px pill, 16px sides, 15px medium, 1px inset ring in text colour at 20%.
- **State:** hover adds a 5% wash; selected (`aria-pressed`) inverts to an ink fill with page-colour text and no ring.

### Cards / Containers
- **Corner Style:** 24px for cards, 28px for large panels.
- **Background:** card cream (stockbook card in dark mode); recessed panels use surface cream.
- **Shadow Strategy:** Card rest in light mode, 1px inset edge in dark mode.
- **Border:** none beyond the dark-mode edge.
- **Internal Padding:** 24px, rising to 32 to 40px from 640px.

### Inputs / Fields
- **Style:** 56px tall, 12px radius, card fill, 17px text, 1px inset stroke in field tan at 70%. The label sits inside the field and floats up to 76% scale on focus or when filled, instead of vanishing like a placeholder. Textareas start at 140px; selects use a drawn chevron.
- **Focus:** the stroke becomes a 2px leaf-green inset ring and the floated label turns leaf green.
- **Hover:** the stroke darkens to text colour at 60%.

### Navigation
- **Top bar:** sticky, 64px, page colour at 95% with a background blur and a 1px bottom hairline. It holds the perforated brand mark, the wordmark (17px bold, width 85), pill nav links, search, the theme switch and a small Subscribe pill.
- **Nav links:** 44px pill hit area, 15px medium, muted ink at rest. Hover and the current page show ink with a 5% or 7% wash.
- **Mobile:** the menu sits under the page. Opening it slides the page shell left and scales it to 86% with 28px corners, and the menu fades in from the right with headline-size links. The theme switch morphs sun into moon on the spring curve.

### Stamp (signature)
A film is a single link shaped as a stamp. A perforated paper tile holds a 16:9 still (9:14 for Shorts). The still is printed as an engraved duotone in the country's ink, a grayscale image screened over the ink, and turns to full colour on hover or focus, or always on the hero stamp. Under the still, the legend (Sinhala, a dot, then Latin capitals) sits on the left and the denomination on the right, both in the stamp's ink. A tilted round postmark with the upload date overlaps the top-right corner and draws on once on the hero. On hover the stamp lifts 4px on the spring curve; on press it settles and scales to 0.985.

### Glassine Strip (signature)
A horizontal row of whole stamps on a faint translucent band, edged above and below by 1px hairlines in text colour at 10%. It snaps one stamp at a time, and the next stamp always peeks past the edge.

## Do's and Don'ts

### Do:
- **Do** set every film as a stamp: perforated paper, engraved duotone in its country ink, bilingual legend, denomination, postmark.
- **Do** keep chrome to ink and leaf green, and set each stamp's colour through its country `--ink`.
- **Do** mark Sinhala runs with `lang="si"` so they lose tracking and capitals.
- **Do** keep primary actions as 48px leaf-green pills that sink on press and spring back.
- **Do** keep state transitions at or under 300ms on the shared ease-out or spring curves, in CSS only, with the reduced-motion block in force.
- **Do** keep dark mode deep gray with text at about 87% and light stamp paper, and let only the primary pill glow.

### Don't:
- **Don't** perforate buttons, cards, panels or any chrome that is not a stamp.
- **Don't** give a stamp a green ink, or any ink close to leaf green.
- **Don't** letter-space or uppercase Sinhala.
- **Don't** use pure black backgrounds or pure white text in dark mode.
- **Don't** add a second typeface; vary width, weight and size of Noto Serif instead.
- **Don't** add an animation library or JavaScript-driven animation for UI motion.
