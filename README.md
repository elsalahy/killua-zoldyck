# Killua

A Hunter × Hunter theme for VS Code — [Shades of Purple][sop] re-tinted to
Killua Zoldyck's palette.

**[See all four variants live →](https://elsalahy.github.io/killua-zoldyck/)**

Shades of Purple is kept intact as the foundation: every one of its 257
workbench colours and 143 syntax rules is carried across, so contrast,
hierarchy and language coverage are unchanged. Only the hues move — the violet
chrome swings to the Zoldyck indigo, the greys become his slate, and the
accents are drawn from Killua himself.

## Variants

| Theme | Background | Signature accent |
| --- | --- | --- |
| **Killua** | `#2A2E63` | Narukami gold `#FFD93D` |
| **Killua (Super Dark)** | `#141834` | Narukami gold `#FFD93D` |
| **Killua Godspeed** | `#2A2E63` | Godspeed blue `#3FC4FF` |
| **Killua Godspeed (Super Dark)** | `#141834` | Godspeed blue `#3FC4FF` |

The two accents are the same theme cut two ways. **Narukami** keeps a warm
electric gold on entities, storage, the cursor and badges — closest to Shades
of Purple, and true to how his lightning is drawn in the anime. **Godspeed**
moves that signature to electric blue for a fully cool palette.

Switch with `Cmd+K Cmd+T`.

## Install

Needs Node.js. The script fetches `@vscode/vsce` through `npx` the first time.

```sh
git clone https://github.com/elsalahy/killua-zoldyck.git
cd killua-zoldyck
./install.sh
```

That builds the themes, packages a `.vsix`, and installs it into every editor
CLI it finds (`code`, `cursor`, `code-insiders`, `windsurf`, `codium`). Name
them explicitly to narrow it down:

```sh
./install.sh code
```

To install by hand instead: **Extensions ▸ ⋯ ▸ Install from VSIX…** and pick
the `.vsix` in this folder.

For live editing, symlink the folder into your extensions directory and reload
the window — theme file changes then apply on save:

```sh
ln -s "$PWD" ~/.vscode/extensions/killua-zoldyck
```

## The palette

Five colours come straight from the Killua palette:

| | Hex | Where it lands |
| --- | --- | --- |
| ★ | `#2E347F` | the indigo the whole chrome scale is derived from; the selected row |
| ★ | `#754571` | the plum behind `orchid`, the keyword colour |
| ★ | `#716D95` | the muted mid-tone behind inactive foregrounds |
| ★ | `#E6E7FB` | punctuation, braces, plain variables |
| ★ | `#FBFAFB` | editor foreground — his hair |

Those five are all mid-lightness purples, so they can define the chrome but
cannot carry syntax highlighting on their own. The accents are Killua instead
of his palette swatch: his Narukami lightning (`#FFD93D`), his Godspeed aura
(`#7FE7FF`), and his turtleneck brightened into `orchid` (`#D782D9`).

The main syntax moves:

| Role | Shades of Purple | Killua |
| --- | --- | --- |
| Entities, storage, headings | `#FAD000` | `#FFD93D` — Narukami |
| Keywords, support functions | `#FF9D00` | `#D782D9` — orchid |
| Variables, parameters, JSX tags | `#9EFFFF` | `#7FE7FF` — Godspeed |
| Comments | `#B362FF` | `#9C86F5` — iris |
| Strings | `#A5FF90` | `#9BEFA8` — jade |
| Constants | `#FF628C` | `#FF7A9C` — rose |
| Editor background | `#2D2B55` | `#2A2E63` |

### Departures from upstream

Everything else is a straight recolour. These are the places the theme
deliberately disagrees with Shades of Purple, all of them in `build/map.js`:

**Selection.** `list.activeSelectionBackground` is the Zoldyck indigo, with
`list.inactiveSelectionBackground` following at 50%. Upstream reuses the editor
background here, which reads as barely-selected.

**The caret.** It takes the pole opposite the signature accent — an electric arc
`#62F5EC` against the gold cuts, Narukami gold against the blue ones — so it
never disappears into a line full of entities. Upstream uses the accent for
both. `editorCursor.background` and `terminalCursor.background` set the glyph
*under* a block caret; upstream paints the terminal one in the caret's own
colour, which hides the character completely.

**Severity.** Red, amber and violet for error, warning and info, in every
variant. Upstream paints warnings with the signature accent, so in the Godspeed
cuts a warning is the same blue as the code it is warning about.
`editorLineNumber.activeForeground` takes the accent instead — upstream leaves
it unset, so the caret's own line number is as muted as every other.

**Everything VS Code grew after upstream stopped.** Bracket pair colourisation
is on by default, so leaving it unset does not mean plain brackets — it means
VS Code's own gold/orchid/blue over your palette. It now takes six palette hues,
each clearing AA on both editor backgrounds and at least ΔE 20 from the other
five. Sticky scroll, inlay hints, `editorGhostText` (inline AI suggestions),
lightbulbs, minimap marks, breadcrumbs, the multi-file diff view and the
three-way merge editor — all unstyled upstream — are set too.

**Semantic highlighting**, which upstream never enabled. Colouring came from
TextMate scopes alone: regular expressions over text, which routinely mistake a
call for a variable or miss a type they have no pattern for. Every semantic
colour here is one the scopes already use for the same idea, so this corrects
what the patterns got wrong rather than restyling what they got right. Callables
are the biggest fix.

**Diff.** Blue for added, magenta for removed, rather than green and red. The
pair stays distinguishable with red-green colour blindness, and blue reads as
new energy on a theme built out of lightning. `editorGutter` and the overview
ruler follow the same two colours so a change reads the same wherever you meet
it, and the rule between the two panes is the turtleneck plum.

The washes themselves are *grounds*, not tints, and that is the whole trick. A
bright wash lightens the changed line toward the text, so loudness and
legibility fight each other and both end up mediocre. A deep, saturated one —
`#030B63` navy and `#3C021F` wine, dropped in at 40% on the line and 75% in the
gutter — keeps the band dark, so it can be three times louder than a bright
tint *and* easier to read than the plain background. Worst-case syntax
contrast on a changed word is 5.82:1 across all four variants, against 3.87:1
for the bright version that came before it.

The words that actually changed sit on the same ground at 90% and carry a thin
vivid outline — `#3FC4FF` and `#FF4D85`, the same two colours as the gutter and
scrollbar marks. The outline is doing real work: band and word wash share a hue,
so depth alone separates them by only about ΔE 16, which tells you a line
changed but not which part of it. An edge is free by comparison — it marks the
change exactly without costing the text on top of it any contrast at all.

Both grounds are the strongest tone in their hue family that still keeps every
AA-passing foreground at AA. `npm run check` measures that, and measures
loudness too — against the editor background *and* between the word and its own
line — so a later tweak cannot quietly make the diff timid again in either
direction.

## The terminal

Upstream left six of the sixteen ANSI slots byte-identical to their normal
counterpart — bright red *was* red, bright green *was* green — so anything that
uses bright for emphasis (`ls`, `git`, `eza`, `bat`, `rg`, most TUIs, most
prompts) silently lost the distinction. The accent re-cut made it worse: in the
Godspeed variants `ansiYellow` came out **blue**, because yellow was following
the signature accent.

All sixteen are now set explicitly and identically across the four variants —
ANSI is a protocol, not a mood. Every colour clears 4.5:1 on both terminal
backgrounds, each bright sits at least ΔE 12 from its normal, and no two of the
sixteen are confusable. `npm run check` asserts all three.

Shell integration marks, sticky scroll, find-match and selection colours are set
too, which upstream left to VS Code's defaults.

### Outside VS Code

```sh
npm run terminal
```

Writes `terminal/` — the same palette as configs for standalone terminals, four
variants each, generated from `palette.js` so they cannot drift from the theme:

| Terminal | How to use it |
| --- | --- |
| Ghostty | `theme = /path/to/terminal/ghostty/killua` in your config |
| Alacritty | `general.import = ["/path/to/terminal/alacritty/killua.toml"]` |
| kitty | `include /path/to/terminal/kitty/killua.conf` |
| iTerm2 | Settings ▸ Profiles ▸ Colors ▸ Color Presets ▸ Import… |

## The preview page

```sh
npm run preview
```

Writes two copies of the same page, both generated from the built themes so
neither can drift from what VS Code renders:

- `site/` — a complete, self-contained page. Open `site/index.html` straight
  off disk, or drop the folder on any static host as-is.
- `preview.html` — the same page without a document shell, for publishing as a
  Claude Artifact (the publisher supplies its own `<head>` and `<body>`).

### Hosting it

`site/` is two files and needs no build step:

| Host | What to do |
| --- | --- |
| Netlify, Vercel, Cloudflare Pages | Drag the `site` folder onto their drop zone |
| GitHub Pages | Already wired up: `.github/workflows/pages.yml` rebuilds the page on every push to `main`, runs `npm run check`, and deploys only if it passes. In a fork, set Settings ▸ Pages ▸ Source to *GitHub Actions* |
| Anywhere else | Copy `site/index.html` and `site/icon.png` to the web root |

The only thing the page fetches is the Google Fonts stylesheet, and every face
declares a real fallback stack, so it still reads correctly offline or behind a
firewall. If you put it on a domain, add an `og:image` pointing at the full URL
of `icon.png` — social previews need an absolute URL, so the generator leaves
it out.

## Making it yours

```
build/palette.js   named colours — the only file to touch for a re-tint
build/map.js       every Shades of Purple colour → its Killua counterpart
build/build.js     applies the map to upstream/, writes themes/
build/check.js     WCAG contrast report, compared against upstream
build/icon.js      draws images/icon.png from the palette
build/preview.js   builds the preview page — site/ and preview.html
build/terminal.js  writes terminal/ — Ghostty, iTerm2, Alacritty, kitty
upstream/          vendored Shades of Purple 7.3.6, MIT
themes/            generated — do not edit by hand
site/              generated — the hostable preview page
terminal/          generated — standalone terminal configs
```

Change a colour in `build/palette.js`, then:

```sh
npm run build && npm run check
```

`check` scores every syntax rule against the editor background and prints the
Shades of Purple ratio next to it, so a change that hurts readability shows up
as a regression rather than a surprise a week later.

The re-tint runs over the raw JSONC text rather than a parsed object, so
upstream's per-key documentation comments survive into `themes/` — the
generated files stay readable if you'd rather tweak them directly. Regenerating
overwrites them, so put anything permanent in `palette.js` or `map.js`.

Publishing to the marketplace is not set up: `private` in `package.json` is
`true`, and `publisher` (`elsalahy`) has to match a registered Marketplace
publisher before `vsce publish` will accept it.

## Credit

[Shades of Purple][sop] by Ahmad Awais, MIT licensed — this theme is a re-tint
of it and would not exist without it. The original licence is kept at
`upstream/LICENSE.shades-of-purple`.

[sop]: https://github.com/ahmadawais/shades-of-purple-vscode
