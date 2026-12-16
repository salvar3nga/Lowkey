---
name: Lowkey
description: Relaxed party games for the dinner table; each game is a printed beer mat on dark felt.
colors:
  felt: "oklch(0.235 0.028 158)"
  felt-raised: "oklch(0.275 0.03 158)"
  felt-rule: "oklch(0.36 0.03 158)"
  felt-edge: "oklch(0.52 0.025 155)"
  board: "oklch(0.93 0.012 95)"
  pencil: "oklch(0.74 0.015 150)"
  shadow: "oklch(0.12 0.02 158)"
  cobalt: "oklch(0.52 0.19 265)"
  cobalt-deep: "oklch(0.33 0.12 265)"
  plum: "oklch(0.46 0.14 335)"
  plum-deep: "oklch(0.32 0.09 335)"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 900
    lineHeight: 0.95
    fontVariation: "'wdth' 125"
  display-home:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 900
    lineHeight: 0.95
    fontVariation: "'wdth' 125"
  mat-title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 900
    lineHeight: 0.92
    fontVariation: "'wdth' 125"
  mat-target:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.05
  mat-maker:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    letterSpacing: "0.3em"
    fontVariation: "'wdth' 125"
  wordmark:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 800
    letterSpacing: "0.12em"
    fontVariation: "'wdth' 125"
  code:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    letterSpacing: "0.3em"
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 125"
  title:
    fontFamily: "system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
  headline:
    fontFamily: "system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
  body:
    fontFamily: "system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
  meta:
    fontFamily: "system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
rounded:
  control: "0.75rem"
  dialog: "1.25rem"
  mat: "1.375rem"
spacing:
  hairline: "0.25rem"
  field: "0.375rem"
  stack-tight: "0.625rem"
  row: "0.75rem"
  screen: "1.25rem"
components:
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.board}"
    rounded: "{rounded.control}"
    padding: "0.75rem 1rem"
    height: "3.25rem"
  button-plain:
    backgroundColor: "{colors.board}"
    textColor: "{colors.felt}"
    rounded: "{rounded.control}"
    padding: "0.75rem 1rem"
    height: "3.25rem"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.board}"
    rounded: "{rounded.control}"
    padding: "0.75rem 1rem"
    height: "3.25rem"
  button-secondary-hover:
    backgroundColor: "{colors.felt-raised}"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.pencil}"
    height: "2.75rem"
  button-quiet-hover:
    textColor: "{colors.board}"
  input:
    backgroundColor: "{colors.felt-raised}"
    textColor: "{colors.board}"
    rounded: "{rounded.control}"
    padding: "0 0.875rem"
    height: "3.25rem"
  mat-front:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.board}"
    rounded: "{rounded.mat}"
    padding: "2.5rem 2.25rem"
    width: "20rem"
  mat-back:
    backgroundColor: "{colors.cobalt-deep}"
    textColor: "{colors.board}"
    rounded: "{rounded.mat}"
    padding: "2.5rem 2.25rem"
    width: "20rem"
  dialog:
    backgroundColor: "{colors.felt-raised}"
    textColor: "{colors.board}"
    rounded: "{rounded.dialog}"
    padding: "1.5rem"
  status:
    textColor: "{colors.pencil}"
    rounded: "{rounded.control}"
    padding: "0.625rem 0.875rem"
---

# Design System: Lowkey

## Overview

**Creative North Star: "The Beer Mat on the Felt"**

Lowkey is the table and each game is a printed beer mat lying on it. The ground is dark table-felt green, picked for where the app is used: dim dinner tables, phones glanced at between bites, neighbours close enough to read your screen. A dark, low-glare ground keeps the phone quiet in the room and keeps the mission hard to read from the next seat. On that felt sits one printed object per game, the mat, in the game's own ink. Your mission is that mat lying face down; you tap to turn it over, read it, and it turns itself back.

Everything you operate (fields, buttons, lists, the language menu) belongs to Lowkey and stays plain: system sans, felt and pulp-board, ruled rows. Print is reserved for things that are printed in the world: the wordmark, one display word per screen, the room code, and the mat face. That split is what lets a second game arrive with its own mat and accent while the shell stays the same.

The world rejects the party-game default: white rounded cards, a purple call-to-action, and a blurred "tap to reveal" block.

**Key Characteristics:**
- Dark felt ground, pulp-board text, one game ink, pencil grey for anything secondary.
- Archivo, expanded and heavy, only where something is printed; system UI sans everywhere else.
- One signature object per game (the mat), turned over on a y-axis flip.
- Ruled rows with counts tight right; scores as pencil tally marks.
- Single phone-width column with actions anchored to the bottom.

## Colors

A strict ink economy: felt, board, the game's ink, and pencil. Nothing else carries hue.

### Primary
- **Cobalt** (oklch(0.52 0.19 265)): Pass the Salt's game ink. Fills the face of the mission mat and the primary button inside a Pass the Salt room. Text on it is board.
- **Cobalt Deep** (oklch(0.33 0.12 265)): The back of the mat, where the mission is printed. Dimmer than the front so a turned-over mat glares less across the table.
- **Plum** (oklch(0.46 0.14 335)): Out of Place's game ink. Fills the face of its mat and the primary button inside an Out of Place room. Text on it is board, at 6.3:1 (4.9:1 on hover).
- **Plum Deep** (oklch(0.32 0.09 335)): The back of the Out of Place mat, where the place or "Spy" is printed. Board on it is 10.8:1.

### Neutral
- **Felt** (oklch(0.235 0.028 158)): The page ground, and text on a pulp-filled button. `theme-color` in index.html is its hex approximation (#16211b).
- **Felt Raised** (oklch(0.275 0.03 158)): Input fields, dialogs, alerts, secondary-button hover. One step up from the table.
- **Felt Rule** (oklch(0.36 0.03 158)): Hairline rules between list rows, the status-box border.
- **Felt Edge** (oklch(0.52 0.025 155)): Control borders (inputs, secondary buttons, dialog), link underlines, the dashed outline of an empty mat spot.
- **Board** (oklch(0.93 0.012 95)): Pulp-board off-white, the second ink. Primary text, the plain button fill, the printed borders on the mat, focus outlines. It is also the house ink (see below).
- **Pencil** (oklch(0.74 0.015 150)): Secondary text (labels, hints, row meta, quiet buttons, top-strip meta) and tally strokes.
- **Shadow** (oklch(0.12 0.02 158)): The thickness edge under a mat; also the dialog backdrop at 75% alpha.

### Named Rules

**The Three Inks Rule.** Every screen is felt, board, and at most one game ink, plus pencil for secondary text. If a fourth hue shows up, it is a bug.

**The House Ink Rule.** The shell defines `--game-ink: board`, `--game-ink-deep: felt-raised`, `--on-game-ink: felt` on `:root`. A game overrides exactly those three properties on its wrapper class and nothing else. Outside a game (the home screen, the connecting state) the primary button therefore prints in pulp, not cobalt.

**The Ink On What You Press Rule.** Game ink appears only on the mat and on the primary action. Headings, rows, labels and borders never take it. `::selection` is the one ambient exception, and it follows the game ink too.

## Typography

**Print Font:** Archivo (self-hosted variable woff2, weight 400 to 900, width 62% to 125%), falling back to system-ui. Used expanded (`font-stretch: 125%`) and heavy, like a stamp on pulp board.
**UI Font:** `system-ui, sans-serif`. Everything a player reads in passing or operates uses it, so the phone feels native and German strings get the narrow metrics they need.

### Hierarchy
- **Display** (Archivo 900, 2.5rem, line-height 0.95, width 125%, uppercase, balanced): One per screen at most. The lobby's room code ("ROOM FCPU") and "RESULTS". The mission screen has none; the mat is its display.
- **Display Home** (Archivo 900, 3.5rem, same treatment): The LOWKEY title on the home screen only.
- **Mat Title** (Archivo 900, 2.75rem, line-height 0.92, width 125%, uppercase, `width: min-content` so each word stacks): The game name on the mat face.
- **Mat Target** (Archivo 800, 2rem, line-height 1.05, normal width, mixed case): The target's name on the mat back. Normal width so long names fit.
- **Mat Maker** (Archivo 600, 0.6875rem, tracking 0.3em, width 125%, uppercase): The maker's imprint above the game name on the mat face, as a brewery prints its name on a real mat.
- **Wordmark** (Archivo 800, 0.875rem, tracking 0.12em, width 125%, uppercase): LOWKEY in the top strip.
- **Code** (Archivo 800, 1.25rem, tracking 0.3em, width 125%, uppercase, tabular figures): The room-code input.
- **Title** (system 700, 1.25rem, line-height 1.25, balanced): The winners line on results.
- **Headline** (system 700, 1.0625rem): List headings such as "Eliminations" and "Players", and dialog titles at 1.375rem.
- **Body** (system 400, 1rem, line-height 1.45): Default text and the mission task on the mat back (1.0625rem there).
- **Label** (system 600, 0.9375rem, pencil): Screen labels such as "Your mission". Field labels are 500 at 0.875rem, also pencil.
- **Meta** (system 400, 0.875rem, pencil; 0.8125rem in the top strip): Row meta, row detail, status text.

**The Print Is Printed Rule.** Archivo appears only on things that exist as print in the world: wordmark, a single display word, the room code, and the mat. A button, label, row or hint set in Archivo breaks the shell.

## Layout

One centered column, `max-width: 24rem`, full dynamic viewport height (`100dvh`), padded 0.75rem top and 1.25rem on the sides and bottom. Screens stack with a 1.25rem gap. There are no breakpoints; on desktop the column simply centers on the felt.

The `.actions` group (buttons stacked with a 0.625rem gap) uses `margin-top: auto` to sit at the bottom of the screen, within thumb reach. Inside a form it drops that and follows the inputs, because the on-screen keyboard covers the bottom while you type.

The top strip is at least 2.75rem tall, with the language select pushed right. Inside a room the LOWKEY wordmark sits on the left, with the room meta ("Room UHBH · 5 playing") on a second line beneath it, so long German strings wrap instead of overflowing. The lobby drops the meta line because its display word already names the room. Home shows no wordmark in the strip, because the wordmark is the screen's display word.

Lists are ruled rows: a top rule, then each row padded 0.75rem vertically with a bottom rule, name left, count tight right with a 0.75rem gap between tally and number. Stacked rows (unfinished missions) put the detail under the name with a 0.25rem gap.

## Elevation & Depth

The shell is flat. Felt Raised is the only lift, used tonally for fields, dialogs and alerts. The mat is the only object with a shadow, because it is the only object lying on the table.

**Shadow Vocabulary**
- `0 2px 0 var(--shadow), 0 18px 30px -12px oklch(0 0 0 / 0.6)`: Mat faces only. The first layer is the board's own thickness seen at its lower edge; the second is the soft contact shadow on the felt.
- Dialog backdrop: `oklch(0.12 0.02 158 / 0.75)`.

**The One Object Rule.** Only the mat casts a shadow. Buttons, inputs, dialogs and rows stay flat.

## Shapes

- **Controls** (0.75rem radius): buttons, inputs, selects, the status box and alerts.
- **Dialog** (1.25rem radius).
- **Mat** (1.375rem radius, square via `aspect-ratio: 1`, up to 20rem wide). The front carries a double printed border: a 2px board line inset 0.875rem (0.75rem radius) and a 1px half-transparent board line inset 1.375rem (0.5rem radius). The back has only the inner line, at 1px and 60% transparency, so it reads as the plain reverse.
- **Empty mat spot**: the same square, outlined with a 1.5px dashed felt-edge line, for when you have no mission.
- **Borders**: 1.5px on controls, dialog and alerts; 1px hairlines on rows and the status box.

Open item: felt and mat are flat fills. No raster grain, pulp texture, logo or printed artwork exists yet; any that is added must carry its provenance and stay inside the three inks.

## Components

### Buttons
Calm, full-width, 3.25rem tall, 650 weight, 0.75rem radius, 1.5px border slot (transparent unless outlined). Color transitions run 150ms.
- **Primary**: game-ink fill, on-game-ink text. Cobalt with board text in a Pass the Salt room, plum with board text in an Out of Place room; pulp with felt text on the house screens. Hover (pointer devices only) mixes 10% white into the ink. One per screen.
- **Plain**: pulp fill, felt text. Used for the strong action on a screen whose mat already holds the game ink ("End round" on the mission screen), so cobalt stays on the mat.
- **Secondary**: transparent with a felt-edge outline and board text. Hover fills Felt Raised. Used for "I've been got", "Create a new room", and Cancel in dialogs.
- **Quiet**: text only, pencil, 500 weight, 2.75rem tall. Hover turns it board. Used for "I'm leaving".
- **Disabled** (all): 40% opacity, `not-allowed` cursor.
- **Focus** (all focusable elements): 2px board outline, 3px offset.

### Inputs
Felt Raised fill, 1.5px felt-edge border, 0.75rem radius, 3.25rem tall, 0.875rem side padding, text at 1rem so iOS does not zoom. Focus swaps the border to board and drops the outline. Labels sit above in pencil with a 0.375rem gap. The select uses an inline SVG chevron in board. In the top strip the select loses its border and fill and becomes pencil text.

### Ruled Rows
Name left, meta in pencil, count tight right in 700 with tabular figures. A player who left is struck through in pencil. On results the count is preceded by a pencil tally (SVG strokes 2px, round caps, 7px apart, groups of five with a diagonal fifth stroke, 22px tall).

### Dialog
Native `<dialog>`, up to 22rem wide, Felt Raised, 1.5px felt-edge border, 1.25rem radius, 1.5rem padding. Title, warning text, then Cancel (secondary) and the confirm action (primary). Every irreversible action goes through one.

### Status and Alert
Status ("Connecting", "Reconnecting"): pencil text in a 1px felt-rule box, centered. Alert: 1.5px board border on Felt Raised.

### Mission Mat (signature)
A `<button aria-pressed>` holding a square mat. Face down shows the game ink, the double border, the maker imprint and the game name. Tapping turns it over on the y-axis (650ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`, perspective 1200px) to the deep-ink back with the target's name and the task. Pressing scales it to 0.98 (120ms). It turns back by itself after 10 seconds, or as soon as the page is hidden (`visibilitychange`), so a phone put down never shows a mission. Under `prefers-reduced-motion: reduce` both transitions are removed and the faces swap instantly. A pencil hint below says how it works.

### Adding a new game
A game plugs into the shell with one wrapper class and three custom properties:

```css
.game-your-game {
  --game-ink: /* the mat face and primary button */;
  --game-ink-deep: /* the mat back, darker and less saturated */;
  --on-game-ink: /* text on the ink, usually var(--board) */;
}
```

Put the class on the room wrapper next to `.room` (Pass the Salt uses `.game-pass-the-salt`). The mat, primary button, selection and dialogs inside pick up the ink with no further CSS. Check board text on both inks for legibility, keep the deep ink dim enough for a dark table, and print the game's own name on its mat face. Do not add new shell colors, fonts or component styles for a game.

## Do's and Don'ts

### Do:
- **Do** keep every screen to felt, board, one game ink, and pencil.
- **Do** let a game change only `--game-ink`, `--game-ink-deep` and `--on-game-ink` on its wrapper class.
- **Do** use the plain (pulp) button for a strong action on a screen where the mat already holds the game ink.
- **Do** set Archivo only on the wordmark, one display per screen, the room code, and the mat.
- **Do** show counts tight right in ruled rows, with pencil tallies for scores.
- **Do** keep hidden information face down until a deliberate tap, and turn it back by itself (10s, or when the page is hidden).
- **Do** make every motion instant under reduced motion.
- **Do** keep inputs at 1rem or larger and buttons at least 2.75rem tall.

### Don't:
- **Don't** use white rounded cards, a purple call-to-action, or a blurred "tap to reveal" block.
- **Don't** put game ink on headings, labels, borders or rows.
- **Don't** add a second display heading to a screen, or set a button or label in Archivo.
- **Don't** give anything except the mat a shadow.
- **Don't** use the tracked uppercase maker imprint as a small label above screen headings; it belongs on the mat face only.
- **Don't** add a hue, font or component style for a new game beyond its three ink properties.
