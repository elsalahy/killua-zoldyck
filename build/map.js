const p = require('./palette');

/**
 * Every base colour used by Shades of Purple → its Killua counterpart.
 *
 * Keys are the upstream 6-digit hex, uppercased. Alpha is carried across
 * automatically by the builder, so "#A599E981" becomes "#<mapped>81".
 * Roles in the comments are the upstream ones, so a diff against SOP stays
 * readable.
 */
const base = {
  // ── Surfaces ──────────────────────────────────────────────────────────────
  '2D2B55': p.editorBg,   // editor background
  '28284E': p.activity,   // activity bar
  '262650': p.surface2,
  '25254B': p.surface1,
  '222244': p.sidebar,    // side bar, active tab, widgets
  '222145': p.dropzone,   // activity bar drop background
  '1F1F41': p.night,
  '1E1E3F': p.chrome,     // status bar, title bar, panel, dropdown
  '191935': p.shadow,
  '161633': p.hover,      // hover widget
  '193549': p.deepBlue,
  '3B5364': p.slateBlue,

  // ── Surfaces, Super Dark only ─────────────────────────────────────────────
  '191830': p.sdEditor,   // editor background
  '15152B': p.sdChrome,   // status bar, title bar, panel
  '15152A': p.sdActivity, // activity bar
  '131327': p.sdSidebar,  // side bar
  '1A1A35': p.sdRaised,

  // ── Text ──────────────────────────────────────────────────────────────────
  'FFFFFF': p.snow,       // editor foreground, active UI text
  'E1EFFF': p.lavender,   // punctuation, braces, plain variables
  'E5E4FB': p.lavender,
  'CEC5FF': p.haze,
  'A599E9': p.mist,       // inactive foreground, line numbers, scrollbar
  'AAAAAA': p.mist,
  '7870AB': p.smoke,      // Super Dark line numbers
  '7580B8': p.steel,
  '5C5C61': p.ash,        // terminal bright black
  '494685': p.dim,        // doc comments, markdown punctuation

  // ── Accents ───────────────────────────────────────────────────────────────
  'FAD000': p.lightning,  // ★ signature — entities, storage, cursor, badges
  'FFC600': p.lightning,
  'FFFF03': p.lightning,  // word-highlight wash
  'FFEE80': p.spark,      // punctuation params, template expressions
  'FAEFA5': p.cream,      // GraphQL variables, SQL keywords
  'FF9D00': p.orchid,     // keywords, support functions, storage types
  '9EFFFF': p.godspeed,   // meta, variables, parameters, JSX tags
  '80FCFF': p.godspeed,   // terminal cyan
  'FB94FF': p.violet,     // storage type function, variable.language
  'B362FF': p.iris,       // comments, links, selection
  'AD70FC': p.iris,
  '80FFBB': p.mint,       // support, object keys, type names
  'A5FF90': p.jade,       // strings
  '92FC79': p.leaf,       // JSON strings, HTML quotes
  '3AD900': p.grass,      // template strings, terminal green, git untracked
  '8EFA00': p.sprout,     // inserted lines
  '35AD68': p.forest,
  'FF628C': p.rose,       // constants
  'FF2C70': p.magenta,    // terminal magenta
  'FFB454': p.amber,      // CSS id selector
  'FF7300': p.ember,      // find match
  'FF7200': p.ember,      // git conflicting resource
  'EC3A37': p.blood,      // errors, invalid, terminal red
  'EE3A43': p.blood,
  'F16E6B': p.salmon,     // deleted lines

  // ── Blues / purples ───────────────────────────────────────────────────────
  '6943FF': p.volt,       // activity bar active border, snippet tab stops
  '7857FE': p.volt,       // terminal blue
  '5D37F0': p.voltDim,    // prominent button, active input option
  '4D21FC': p.voltDeep,   // scrollbar hover, status bar item active
  '7E46DF': p.bruise,     // selection highlight, linked editing
  '5706A2': p.wine,       // Super Dark selection

  '000000': p.black,
};

/**
 * Godspeed re-cuts the signature accent from Killua's Narukami lightning (gold)
 * to his Godspeed aura (electric blue). Only the accent family moves; the
 * chrome, text and remaining syntax hues are shared with the base themes.
 */
const godspeed = {
	'FAD000': p.electric,   // signature — the aura
	'FFC600': p.electric,
	'FFFF03': p.electricHi,
	'FFEE80': p.iceLilac,   // pale lilac takes over the pale-gold slot
	'FAEFA5': p.iceDim,
	'FFB454': p.periwinkle,
};

// Diff washes. Quiet lines, loud words: the whole changed line gets a faint
// tint so a diff stays scannable, and the words that actually changed get a
// strong one. Alphas are hex on 0–255.
// Diff washes. These sit on top of a deep ground rather than tinting with a
// bright colour, so the alphas can be high: contrast barely moves across this
// whole range (4.69–4.81:1 worst case), which means the numbers below were
// chosen for how loud the band reads, not to buy back legibility.
const LINE_WASH = '66';   // 40% — the changed line
const WORD_WASH = 'E6';   // 90% — the words that actually changed
const GUTTER_WASH = 'C0'; // 75% — the margin strip, line numbers still 4.1:1
const RULER = 'CC';       // 80% — scrollbar marks, nothing drawn on top of them
const CLEAR = '#00000000';

/**
 * Deliberate departures from Shades of Purple, applied to `colors` after the
 * re-tint. Everything not listed here is a straight recolour of upstream.
 */
const overrides = ({ accent }) => {
	const signature = accent === 'godspeed' ? p.electric : p.lightning;

	// The caret takes the pole opposite the signature accent so it never gets
	// lost mid-line: an electric arc against the gold cuts, Narukami gold
	// against the blue ones. Upstream uses the accent for both, which makes the
	// caret hard to find in a line full of entities.
	const caret = accent === 'godspeed' ? p.lightning : p.arc;

	return {
		// ── Selection ─────────────────────────────────────────────────────────
		// Put the Zoldyck indigo where it is seen most: the selected row in the
		// explorer, the quick-open list, every tree. Upstream reuses the editor
		// background here, which reads as barely-selected.
		'list.activeSelectionBackground': p.zoldyck,
		'list.activeSelectionForeground': p.snow,
		'list.inactiveSelectionBackground': p.zoldyck + '80',

		// Upstream leaves this unset, so the active line number falls back to the
		// same muted tone as the rest and the cursor row is hard to find.
		'editorLineNumber.activeForeground': signature,

		// ── Caret ─────────────────────────────────────────────────────────────
		'editorCursor.foreground': caret,
		'terminalCursor.foreground': caret,
		// The glyph *under* a block caret. Upstream sets the terminal one to the
		// caret's own colour, which hides the character completely.
		'editorCursor.background': p.underGlyph,
		'terminalCursor.background': p.underGlyph,

		// ── Severity ──────────────────────────────────────────────────────────
		// Red, amber, violet — three hues that stay apart in both cuts. Upstream
		// paints warnings with the signature accent, so in the Godspeed variants
		// a warning is the same blue as the code it is warning about.
		'editorWarning.foreground': p.amber,
		'editorMarkerNavigationWarning.background': p.amber,
		'inputValidation.warningBorder': p.amber,
		'editorInfo.foreground': p.violet,

		// ── Diff ──────────────────────────────────────────────────────────────
		// Electric blue for added, magenta for removed. The pair stays legible
		// with red-green colour blindness, which a green/red diff does not, and
		// blue reads as "new energy" on a theme built out of lightning.
		'diffEditor.insertedLineBackground': p.addedGround + LINE_WASH,
		'diffEditor.insertedTextBackground': p.addedGround + WORD_WASH,
		'diffEditor.removedLineBackground': p.removedGround + LINE_WASH,
		'diffEditor.removedTextBackground': p.removedGround + WORD_WASH,
		'diffEditorGutter.insertedLineBackground': p.addedGround + GUTTER_WASH,
		'diffEditorGutter.removedLineBackground': p.removedGround + GUTTER_WASH,
		'diffEditorOverview.insertedForeground': p.electric,
		'diffEditorOverview.removedForeground': p.magenta,
		// A vivid outline on the words that actually changed. The band and the
		// word wash are the same hue, so depth alone separates them by only
		// ~ΔE 16 — you can see that a line changed but not which part of it. An
		// outline fixes that for free: it is a thin edge, so unlike a stronger
		// fill it costs the text sitting on it no contrast at all. Same two
		// colours as the gutter and scrollbar marks.
		'diffEditor.insertedTextBorder': p.electric,
		'diffEditor.removedTextBorder': p.magenta,
		// The rule between the two panes — the turtleneck plum, one of the five
		// palette anchors.
		'diffEditor.border': p.plum,

		// ── Change marks outside the diff editor ──────────────────────────────
		// So a change reads the same colour wherever you meet it: the gutter of
		// an ordinary editor, and the scrollbar overview.
		'editorGutter.addedBackground': p.electric,
		'editorGutter.deletedBackground': p.magenta,
		'editorOverviewRuler.addedForeground': p.electric + RULER,
		'editorOverviewRuler.deletedForeground': p.magenta + RULER,
		'editorOverviewRuler.modifiedForeground': p.iris + RULER,
	};
};

module.exports = { base, godspeed, overrides };
