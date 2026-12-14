# Killua — a VS Code theme

A Hunter × Hunter theme, built by re-tinting [Shades of Purple][sop] rather than
forking it. Upstream 7.3.6 is vendored under `upstream/`; a colour map is applied
over it to produce four variants. Ahmed's personal theme, installed locally, not
published to the marketplace.

## The one rule

**`themes/`, `terminal/`, `site/`, `preview.html` and `images/icon.png` are
generated. Never edit them by hand** — a rebuild silently overwrites the change.

Everything flows from two files:

| To change | Edit |
| --- | --- |
| A colour | `build/palette.js` |
| Which upstream colour maps to it, or a deliberate deviation | `build/map.js` |

Then `npm run build && npm run check`.

## Commands

```sh
npm run build      # themes/ from upstream/ + the map
npm run check      # contrast and distinguishability report — the quality gate
npm run preview    # preview.html (Artifact fragment) + site/ (standalone page)
npm run terminal   # terminal/ — Ghostty, iTerm2, Alacritty, kitty configs
npm run icon       # images/icon.png, drawn from the palette
./install.sh       # build, package a .vsix, install into every editor CLI found
```

`install.sh` runs build + icon + terminal itself, so it is the one command that
regenerates everything.

## Design goals

**Shades of Purple is the foundation, not a starting sketch.** All 257 of its
workbench colours and 143 syntax rules carry across. Contrast, hierarchy and
language coverage are inherited deliberately — the point is a re-tint, not a new
theme. Deviations are allowed but must be deliberate, listed in the README's
"Departures from upstream", and justified in a comment at the site of the change.

**The five palette anchors define the chrome; Killua defines the accents.**
`#2E347F` `#754571` `#716D95` `#E6E7FB` `#FBFAFB` are all mid-lightness purples —
enough to build every surface and muted tone from, not enough to carry syntax.
The accents are the character: Narukami lightning (gold), the Godspeed aura
(electric blue), the turtleneck brightened into orchid.

**Two accent cuts × two depths.** Narukami and Godspeed differ *only* in the
accent family; chrome, text and the other syntax hues are shared. Anything that
is semantic rather than decorative — ANSI, severity, diff — must be identical
across all four. A protocol is not a mood.

**Measure, do not eyeball.** Every colour decision here was made by searching a
space under a constraint, not by taste alone. When a value looks arbitrary, it
usually is not: check the sweep it came from in the commit message.

**When a visual pass catches something the checker missed, add it to the
checker.** This has happened three times. Each property is now asserted, so it
cannot regress unnoticed.

## What `npm run check` asserts

It is the quality gate — a red result means do not ship. It covers:

- UI foreground/background pairs, with the upstream ratio printed alongside
- Every syntax rule against the editor background, versus upstream
- Syntax over the composited diff washes (line wash first, changed word on top)
- Word-vs-line separation in a diff, and loudness as CIELAB ΔE
- Line numbers over the diff gutter wash
- Caret contrast, and the glyph under a block caret
- Severity hues staying apart from each other
- All 16 ANSI colours: readable, each bright distinct from its normal, none confusable
- The bracket ramp: contrast and mutual ΔE

The legibility rule is *preservation, derived from the theme*: every foreground
that clears AA on the plain background must still clear it on any wash. Do not
reintroduce filtering by rule name — an earlier version did, and silently skipped
colours whose names did not match the pattern.

## Where it stands

Four variants — Narukami / Godspeed × normal / super dark. 363 workbench colours
(257 upstream), 143 syntax rules, 19 semantic tokens, 16 terminal configs.
Installed as `elsalahy.killua-zoldyck`. `npm run check` passes clean. Hosted at
github.com/elsalahy/killua-zoldyck (public); this clone pushes with the personal
SSH key via a repo-local `core.sshCommand`. Every push to `main` rebuilds the
preview from source and deploys it to elsalahy.github.io/killua-zoldyck, gated on
`npm run check` (`.github/workflows/pages.yml`).

Done beyond the plain re-tint: caret and severity set explicitly; a diff built on
deep grounds with outlined changed words; the full 16-colour ANSI ramp; bracket
pair colourisation; sticky scroll, inlay hints, ghost text, minimap and
breadcrumbs; the multi-file diff and three-way merge editors; semantic
highlighting; standalone terminal configs; a generated preview page published
both as an Artifact and as a hostable site.

## Things worth not rediscovering

**Diff washes must be deep grounds, not bright tints.** A bright wash lightens
the changed line *toward* the text, so loudness and legibility fight and both end
up mediocre. A deep saturated one keeps the band dark, so it can be several times
louder *and* easier to read. Contrast barely moves across the whole 20–75% alpha
range, which is why those alphas are chosen for looks.

**The editor background is itself blue-indigo**, so a blue *tint* can never get
loud on it. This is why added is a deep navy driven down rather than a brighter
blue, and why the removed wine reads so much more strongly at the same distance.

**The binding colour on any wash is the error red**, not the comments.

**Same-hue fills cap out around ΔE 16.** That is why changed words in a diff
carry a vivid outline: an edge costs the text on it no contrast at all, where a
stronger fill would.

**Watch `$` in `String.replace` replacements.** `$'` and `$&` are special and
will silently rewrite generated output. The build scripts pass a replacer
function for this reason.

## Not set up

Marketplace publishing. `private` in `package.json` is `true`, and `publisher`
(`elsalahy`) must match a registered Marketplace publisher before any publish.

## Licence

MIT, derived from Shades of Purple by Ahmad Awais (also MIT). The original notice
is kept at `upstream/LICENSE.shades-of-purple` and must stay there.

[sop]: https://github.com/ahmadawais/shades-of-purple-vscode
