# Changelog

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
