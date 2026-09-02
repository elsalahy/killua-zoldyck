/**
 * Killua — palette.
 *
 * ★ = taken verbatim from the Killua colour palette
 *     (#754571, #2e347f, #716d95, #e6e7fb, #fbfafb)
 *
 * Everything else is derived from those five anchors: the chrome scale is the
 * Zoldyck indigo (#2E347F) walked down in lightness, the muted greys are the
 * slate (#716D95), and the text tones are the lavender/snow pair.
 *
 * The accents are Killua himself rather than the palette swatches — the swatches
 * are all mid-lightness purples and cannot carry syntax highlighting on their
 * own. They are: his Narukami lightning (gold), his Godspeed aura (electric
 * blue), and his turtleneck (orchid).
 */
module.exports = {
  // ── Anchors ────────────────────────────────────────────────────────────────
  plum:      '#754571', // ★ the turtleneck
  zoldyck:   '#2E347F', // ★ the deep indigo
  slate:     '#716D95', // ★ muted mid-tone
  lavender:  '#E6E7FB', // ★ primary text
  snow:      '#FBFAFB', // ★ his hair — highest-contrast text

  // ── Chrome, light → dark (retint of SOP's indigo/violet surface scale) ─────
  editorBg:  '#2A2E63', // editor background        (SOP #2D2B55)
  activity:  '#24285A', // activity bar             (SOP #28284E)
  surface2:  '#22265A', // raised surface           (SOP #262650)
  surface1:  '#212555', // raised surface           (SOP #25254B)
  sidebar:   '#1E224F', // side bar, active tab     (SOP #222244)
  dropzone:  '#1E2250', // drag-and-drop overlay    (SOP #222145)
  night:     '#1B1F4A', // off-background           (SOP #1F1F41)
  chrome:    '#1A1E47', // status/title/panel       (SOP #1E1E3F)
  dusk:      '#171B3E', //                          (SOP #1A1A35)
  shadow:    '#16193C', //                          (SOP #191935)
  hover:     '#141838', // hover widget             (SOP #161633)

  // ── Chrome for the Super Dark variants ────────────────────────────────────
  sdEditor:  '#141834', // editor background        (SOP #191830)
  sdChrome:  '#11142E', // status/title/panel       (SOP #15152B)
  sdActivity:'#11142D', // activity bar             (SOP #15152A)
  sdSidebar: '#0F1229', // side bar                 (SOP #131327)
  sdRaised:  '#161A38', //                          (SOP #1A1A35)

  // ── Accents ───────────────────────────────────────────────────────────────
  lightning: '#FFD93D', // Narukami — the signature accent
  spark:     '#FFF0A8', // pale lightning
  cream:     '#F2ECC4', // dimmest lightning
  godspeed:  '#7FE7FF', // the Godspeed aura — electric blue
  orchid:    '#D782D9', // the turtleneck, brightened for syntax
  violet:    '#B79CFF',
  iris:      '#9C86F5', // comments, links, selection
  mint:      '#6FE3C0',
  jade:      '#9BEFA8', // strings
  leaf:      '#8FE99A',
  grass:     '#4FD98A',
  sprout:    '#7FE86A',
  rose:      '#FF7A9C', // constants
  magenta:   '#FF4D85',
  ember:     '#FF9E4D', // find matches, conflicts
  amber:     '#FFC46B',
  blood:     '#F0473F', // errors
  salmon:    '#F67B77', // deletions

  // ── The Godspeed cut ──────────────────────────────────────────────────────
  electric:  '#3FC4FF', // his aura — signature accent of the Godspeed variants
  electricHi:'#5AD4FF',
  iceLilac:  '#C9BFFF', // takes the pale-gold slot when the accent goes cool
  iceDim:    '#DCD6F5',
  periwinkle:'#7FB4FF',

  // ── Diff grounds ──────────────────────────────────────────────────────────
  // These are grounds, not tints. A bright wash lightens the line toward the
  // text and legibility and loudness end up fighting; a deep, saturated one
  // keeps the band dark, so it can be far louder AND read better than the
  // background it replaces. Both are the strongest tone in their hue family
  // that keeps every AA-passing foreground at AA — see `npm run check`.
  addedGround:   '#030B63', // deep royal navy — the Zoldyck indigo, driven down
  removedGround: '#3C021F', // deep wine — the turtleneck plum, driven down

  // ── Cursor ────────────────────────────────────────────────────────────────
  arc:       '#62F5EC', // the caret — an electric arc, cooler than any syntax hue
  underGlyph:'#12142E', // the character sitting under a block caret

  // ── The 16 ANSI colours ───────────────────────────────────────────────────
  // Upstream left six of the bright slots identical to their normal
  // counterpart, so anything using bright-for-emphasis — ls, git, eza, bat, most
  // TUIs, most prompts — lost the distinction entirely. These are a real ramp:
  // every colour clears 4.5:1 on both terminal backgrounds, each bright is at
  // least ΔE 12 from its normal, and no two of the sixteen are confusable.
  ansiBlack:         '#12142E', ansiBrightBlack:   '#948EBC',
  ansiRed:           '#F65A52', ansiBrightRed:     '#FF8A72',
  ansiGreen:         '#4FD98A', ansiBrightGreen:   '#8CF5B4',
  ansiYellow:        '#FFD93D', ansiBrightYellow:  '#FFF0A8',
  ansiBlue:          '#7B84FF', ansiBrightBlue:    '#B0BBFF',
  ansiMagenta:       '#FF4D85', ansiBrightMagenta: '#FF9ECB',
  ansiCyan:          '#7FE7FF', ansiBrightCyan:    '#C4F2FF',
  ansiWhite:         '#CFCAEC', ansiBrightWhite:   '#FBFAFB',

  // ── Muted / structural ────────────────────────────────────────────────────
  mist:      '#A9A3D6', // inactive foreground, line numbers
  haze:      '#CFCAEC',
  smoke:     '#7B75A8',
  steel:     '#7B79A8',
  ash:       '#5A5878',
  dim:       '#4F4A7E', // doc comments, markdown punctuation
  bruise:    '#5B52B8', // selection highlight
  wine:      '#5F3A6B', // Super Dark selection
  volt:      '#5A63E0', // bright blue (ansi blue, active borders)
  voltDeep:  '#3A41A0',
  voltDim:   '#454CB8',
  deepBlue:  '#181F42',
  slateBlue: '#3E4A6B',
  forest:    '#3FA878',
  black:     '#000000',
};
