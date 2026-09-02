# Changelog

## 1.3.0

- **The terminal has all sixteen of its colours.** Six bright slots were
  byte-identical to their normal counterpart, so bright-for-emphasis did
  nothing; and in the Godspeed variants `ansiYellow` rendered blue, because it
  was following the signature accent. All sixteen are now explicit and identical
  across variants, every one clearing 4.5:1 with no confusable pair.
- `npm run terminal` writes matching Ghostty, iTerm2, Alacritty and kitty
  configs from the same palette.
- Bracket pair colourisation, which is on by default and was falling back to
  VS Code's own colours. Six palette hues, mutually distinct.
- Sticky scroll, inlay hints, `editorGhostText`, lightbulbs, minimap marks,
  breadcrumbs, shell-integration command marks, the multi-file diff view and the
  three-way merge editor — all previously unstyled.
- Semantic highlighting, mapped onto the colours the TextMate rules already use.
- `npm run check` gained ANSI and bracket-ramp assertions.

## 1.2.1

- The words that actually changed now carry a thin vivid outline, and sit at 90%
  on the ground rather than 65%. The band and the word wash share a hue, so depth
  alone separated them by only ΔE 16 — enough to see that a line changed, not
  enough to see which part of it. `npm run check` now asserts that separation.

## 1.2.0

- The diff is much louder and, at the same time, easier to read. The washes are
  now deep grounds (`#030B63` navy, `#3C021F` wine) rather than bright tints:
  perceptual distance from the editor background goes from ΔE 7 to ΔE 23-33,
  while worst-case syntax contrast on a changed word improves from 3.87:1 to
  6.26:1, and line numbers in the diff gutter from 4.01:1 to 6.86:1.
- `npm run check` now measures diff loudness as well as legibility, and derives
  its legibility rule from the theme rather than from a list of rule names —
  the old name matching silently skipped colours that did not fit the pattern.

## 1.1.0

- Caret, severity and diff colours are now set explicitly rather than inherited.
  The caret takes the pole opposite the signature accent so it stays findable;
  the glyph under a block caret is no longer painted the caret's own colour.
- Error, warning and info are red, amber and violet in every variant. Previously
  the Godspeed cuts painted warnings the same blue as the accent.
- Diffs are blue and magenta rather than green and red — legible with red-green
  colour blindness — with a faint line wash, a stronger changed-word wash, and a
  third in the gutter. `editorGutter` and the overview ruler follow suit.
- `npm run check` gained checks for syntax over the diff washes, line numbers
  over the diff gutter, caret contrast, and severity-hue separation.

## 1.0.0

Initial release.

- Four themes: **Killua**, **Killua (Super Dark)**, **Killua Godspeed**, and
  **Killua Godspeed (Super Dark)**.
- Derived from Shades of Purple 7.3.6 with a full re-tint to Killua Zoldyck's
  palette — all 257 workbench colours and 143 syntax rules carried over.
- Three deliberate departures from upstream: the Zoldyck indigo on the active
  list row, a matching inactive row, and an accented active line number.
