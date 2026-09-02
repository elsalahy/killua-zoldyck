#!/usr/bin/env node
/**
 * Writes preview.html — a side-by-side of the four variants, with a hold-to-
 * compare against Shades of Purple.
 *
 * Every colour on the page is read out of the built themes, so the preview
 * cannot drift from what VS Code actually renders. Run with `npm run preview`.
 */
const fs = require('fs');
const path = require('path');
const { parse } = require('./jsonc');
const p = require('./palette');

const ROOT = path.join(__dirname, '..');
const read = (rel) => parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

// ── Pull the colours a mock editor needs out of a theme ─────────────────────

/**
 * The colour a theme gives one TextMate scope.
 *
 * Scope entries can be arrays, comma-joined strings, or arrays *of* comma-joined
 * strings, so they are flattened before matching. Matching is exact and a miss
 * throws: a fuzzy fallback would quietly print a colour the editor never uses
 * for that scope, and a legend that lies is worse than no legend.
 */
function scopeColor(theme, scope) {
	const rules = [];
	for (const tc of theme.tokenColors) {
		const scopes = (Array.isArray(tc.scope) ? tc.scope : tc.scope ? [String(tc.scope)] : [])
			.flatMap((entry) => String(entry).split(','))
			.map((entry) => entry.trim())
			.filter(Boolean);
		for (const entry of scopes) rules.push([entry, tc.settings]);
	}
	const hit = rules.find(([entry]) => entry === scope);
	if (!hit || !hit[1].foreground) throw new Error(`${theme.name}: no rule for scope "${scope}"`);
	return { fg: hit[1].foreground, style: hit[1].fontStyle || '' };
}

function extract(theme) {
  const c = theme.colors;
  const at = (key, fallback) => c[key] || fallback;
  const tok = (scope) => scopeColor(theme, scope).fg;

  return {
    name: theme.name,
    // Chrome
    'editor-bg': at('editor.background'),
    'editor-fg': at('editor.foreground'),
    'title-bg': at('titleBar.activeBackground', c['editor.background']),
    'title-fg': at('titleBar.activeForeground', c['editor.foreground']),
    'activity-bg': at('activityBar.background'),
    'activity-fg': at('activityBar.foreground'),
    'activity-dim': at('activityBar.inactiveForeground'),
    'activity-badge-bg': at('activityBarBadge.background'),
    'activity-badge-fg': at('activityBarBadge.foreground'),
    'activity-active-border': at('activityBar.activeBorder', c['activityBarBadge.background']),
    'sidebar-bg': at('sideBar.background'),
    'sidebar-fg': at('sideBar.foreground'),
    'sidebar-title': at('sideBarTitle.foreground', c['sideBar.foreground']),
    'list-active-bg': at('list.activeSelectionBackground'),
    'list-active-fg': at('list.activeSelectionForeground'),
    'tabs-bg': at('editorGroupHeader.tabsBackground'),
    'tab-active-bg': at('tab.activeBackground'),
    'tab-active-fg': at('tab.activeForeground'),
    'tab-inactive-bg': at('tab.inactiveBackground'),
    'tab-inactive-fg': at('tab.inactiveForeground'),
    'tab-border': at('tab.border', c['contrastBorder'] || 'transparent'),
    'tab-active-border-top': at('tab.activeBorderTop', c['activityBarBadge.background']),
    'status-bg': at('statusBar.background'),
    'status-fg': at('statusBar.foreground'),
    'line-nr': at('editorLineNumber.foreground'),
    'line-nr-active': at('editorLineNumber.activeForeground', c['editorLineNumber.foreground']),
    'line-highlight': at('editor.lineHighlightBackground', 'transparent'),
    'cursor': at('editorCursor.foreground'),
    'indent-guide': at('editorIndentGuide.background', c['editorLineNumber.foreground'] + '33'),
    'selection': at('editor.selectionBackground'),
    'badge-bg': at('badge.background'),
    'badge-fg': at('badge.foreground'),
    // Diff. Upstream sets no line or gutter wash at all, so those fall back to
    // transparent — which is itself the honest comparison.
    'diff-line-add': at('diffEditor.insertedLineBackground', 'transparent'),
    'diff-word-add': at('diffEditor.insertedTextBackground', 'transparent'),
    'diff-line-del': at('diffEditor.removedLineBackground', 'transparent'),
    'diff-word-del': at('diffEditor.removedTextBackground', 'transparent'),
    'diff-gutter-add': at('diffEditorGutter.insertedLineBackground', 'transparent'),
    'diff-gutter-del': at('diffEditorGutter.removedLineBackground', 'transparent'),
    'diff-border': at('diffEditor.border', 'transparent'),
    'diff-edge-add': at('diffEditor.insertedTextBorder', 'transparent'),
    'diff-edge-del': at('diffEditor.removedTextBorder', 'transparent'),
    'term-bg': at('terminal.background'),
    'term-fg': at('terminal.foreground'),
    // The sixteen ANSI colours, for the terminal strip.
    ...Object.fromEntries(
      ['Black', 'Red', 'Green', 'Yellow', 'Blue', 'Magenta', 'Cyan', 'White'].flatMap((n) => [
        ['ansi-' + n.toLowerCase(), at('terminal.ansi' + n)],
        ['ansi-bright-' + n.toLowerCase(), at('terminal.ansiBright' + n)],
      ])
    ),
    // Syntax
    'c': tok('comment'),
    'k': tok('keyword'),
    'st': tok('storage'),
    's': tok('string'),
    'tpl': tok('string.template'),
    'n': tok('constant'),
    'f': tok('entity'),
    't': tok('support'),
    'pm': tok('variable.parameter'),
    'v': tok('variable'),
    'm': tok('meta.object-literal.key.js'),
    'o': tok('keyword.operator'),
    'x': tok('punctuation'),
    'comment-style': scopeColor(theme, 'comment').style,
  };
}

const THEMES = {
  'killua':        extract(read('themes/killua-color-theme.json')),
  'killua-sd':     extract(read('themes/killua-super-dark-color-theme.json')),
  'godspeed':      extract(read('themes/killua-godspeed-color-theme.json')),
  'godspeed-sd':   extract(read('themes/killua-godspeed-super-dark-color-theme.json')),
  'sop':           extract(read('upstream/shades-of-purple-color-theme.json')),
  'sop-sd':        extract(read('upstream/shades-of-purple-color-theme-super-dark.json')),
};

// ── The code sample ─────────────────────────────────────────────────────────
// «role|text» — roles map to the syntax keys above; anything else is plain.

const SAMPLE = String.raw`«c|// Godspeed — reflexive electrification, at a tenth of Narukami's cost.»
«k|import» { «t|Aura», «k|type» «t|NenType» } «k|from» «s|'./zoldyck'»;

«st|const» «v|RHYTHM_ECHO» «o|=» «n|0.72»;

«k|export» «st|class» «f|Killua» «k|extends» «t|Assassin» «k|implements» «t|Transmuter» {
  «st|readonly» «v|nen»: «t|NenType» «o|=» «s|'transmutation'»;
  «k|private» «v|charge» «o|=» «n|100»;

  «f|constructor»(«k|private» «st|readonly» «pm|aura»: «t|Aura», «pm|name» «o|=» «s|'Killua'») {
    «k|super»(«pm|name»);
  }

  «c|/** Drains stored aura and converts it into electricity. */»
  «f|godspeed»(«pm|target»: «t|Hunter», «pm|multiplier» «o|=» «n|1»): «t|Strike» «o||» «n|null» {
    «k|if» («k|this».«v|charge» «o|<» «n|20») «k|return» «n|null»;
    «k|this».«v|charge» «o|-=» «n|20» «o|*» «pm|multiplier»;

    «k|return» {
      «m|kind»: «s|'whirlwind'»,
      «m|damage»: «t|Math».«f|round»(«k|this».«v|aura».«v|output» «o|*» «v|RHYTHM_ECHO»),
      «m|log»: «tpl|@BT@closed @IL@target.distance}m in a single beat@BT@»,
    };
  }
}`.replace(/@BT@/g, String.fromCharCode(96)).replace(/@IL@/g, "$" + "{");

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function renderCode(sample) {
  return sample.split('\n').map((line, i) => {
    const html = line.replace(/«(\w+)\|([^»]*)»|([^«]+)/g, (_, role, text, plain) =>
      plain !== undefined ? esc(plain) : `<span class="t-${role}">${esc(text)}</span>`
    );
    return { n: i + 1, html };
  });
}

const LINES = renderCode(SAMPLE);

// Normal above bright, so a pair that is secretly identical is obvious.
const ANSI_SWATCHES = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white']
	.map(
		(n) =>
			`<div class="sw2"><i style="background:var(--ansi-${n})"></i>` +
			`<i style="background:var(--ansi-bright-${n})"></i><span>${n}</span></div>`
	)
	.join('');

// The same method, one hunk deep. ‹…› wraps the words that actually changed,
// which is what VS Code paints the strong wash on.
const DIFF_SAMPLE = [
	[15, ' ', '  «c|/** Drains stored aura and converts it into electricity. */»'],
	[16, '-', '  «f|godspeed»(«pm|target»: «t|Hunter», «pm|multiplier» «o|=» ‹«n|1»›): «t|Strike» «o||» «n|null» {'],
	[16, '+', '  «f|godspeed»(«pm|target»: «t|Hunter», «pm|multiplier» «o|=» ‹«n|1.5»›): «t|Strike» «o||» «n|null» {'],
	[17, ' ', '    «k|if» («k|this».«v|charge» «o|<» «n|20») «k|return» «n|null»;'],
	[18, '-', '    «k|this».«v|charge» «o|-=» ‹«n|20»› «o|*» «pm|multiplier»;'],
	[18, '+', '    «k|this».«v|charge» «o|-=» ‹«n|12»› «o|*» «pm|multiplier»;'],
];

const DIFF_LINES = DIFF_SAMPLE.map(([n, sign, code]) => ({
	n,
	sign,
	cls: sign === '+' ? 'add' : sign === '-' ? 'del' : '',
	html: renderCode(code)[0].html.replace(/‹/g, '<span class="w">').replace(/›/g, '</span>'),
}));
const ACTIVE_LINE = 17; // the aura-drain line — where the cursor sits

// ── Syntax roles, for the legend ────────────────────────────────────────────
const ROLES = [
  ['k',   'Keyword',              'keyword'],
  ['st',  'Storage',              'storage'],
  ['f',   'Entity, function',     'entity'],
  ['t',   'Type, support',        'support'],
  ['s',   'String',               'string'],
  ['n',   'Constant, number',     'constant'],
  ['pm',  'Parameter',            'variable.parameter'],
  ['v',   'Variable',             'variable'],
  ['m',   'Object key',           'meta.object-literal.key.js'],
  ['c',   'Comment',              'comment'],
];

// ── The five palette anchors ────────────────────────────────────────────────
const ANCHORS = [
  [p.zoldyck,  'Zoldyck indigo', 'The whole chrome scale is walked down from it. Also the selected row.'],
  [p.plum,     'Turtleneck plum', 'Brightened into orchid — the keyword colour.'],
  [p.slate,    'Slate',           'Behind every inactive foreground and line number.'],
  [p.lavender, 'Lavender',        'Punctuation, braces, plain variables.'],
  [p.snow,     'Snow',            'Editor foreground — his hair.'],
];

const MOVES = [
  ['Entities, storage, headings', '#FAD000', p.lightning, 'Narukami'],
  ['Keywords, support functions', '#FF9D00', p.orchid,    'orchid'],
  ['Variables, parameters, tags', '#9EFFFF', p.godspeed,  'Godspeed'],
  ['Comments',                    '#B362FF', p.iris,      'iris'],
  ['Strings',                     '#A5FF90', p.jade,      'jade'],
  ['Editor background',           '#2D2B55', p.editorBg,  'indigo'],
];

const HEAD = `<meta charset="utf-8">
<title>Killua</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Public+Sans:ital,wght@0,400;0,500;0,600;1,400&family=JetBrains+Mono:wght@400;500;700&display=swap">
<style>
	/* ── Tokens: a neutral gallery wall, so the themes read true ───────────── */
	:root {
		--ground: #F6F4F9;
		--raised: #FFFFFF;
		--ink: #1B1826;
		--ink-2: #4A4560;
		--ink-3: #7C7694;
		--rule: #E4E0EC;
		--rule-strong: #CFC9DE;
		--accent: #5B45C9;
		--accent-soft: #EDE9FB;
		--shadow: 0 1px 2px rgba(27, 24, 38, .06), 0 12px 32px -12px rgba(27, 24, 38, .18);
		--mock-shadow: 0 2px 6px rgba(27, 24, 38, .10), 0 40px 80px -32px rgba(27, 24, 38, .45);
	}
	@media (prefers-color-scheme: dark) {
		:root:not([data-theme="light"]) {
			--ground: #131120;
			--raised: #1B1830;
			--ink: #ECE9F6;
			--ink-2: #B4AECB;
			--ink-3: #857FA0;
			--rule: #2B2743;
			--rule-strong: #3D3859;
			--accent: #A996FF;
			--accent-soft: #241F3D;
			--shadow: 0 1px 2px rgba(0, 0, 0, .4), 0 12px 32px -12px rgba(0, 0, 0, .6);
			--mock-shadow: 0 2px 6px rgba(0, 0, 0, .5), 0 40px 80px -32px rgba(0, 0, 0, .9);
		}
	}
	:root[data-theme="dark"] {
		--ground: #131120;
		--raised: #1B1830;
		--ink: #ECE9F6;
		--ink-2: #B4AECB;
		--ink-3: #857FA0;
		--rule: #2B2743;
		--rule-strong: #3D3859;
		--accent: #A996FF;
		--accent-soft: #241F3D;
		--shadow: 0 1px 2px rgba(0, 0, 0, .4), 0 12px 32px -12px rgba(0, 0, 0, .6);
		--mock-shadow: 0 2px 6px rgba(0, 0, 0, .5), 0 40px 80px -32px rgba(0, 0, 0, .9);
	}

	* { box-sizing: border-box; }

	body {
		margin: 0;
		background: var(--ground);
		color: var(--ink);
		font-family: "Public Sans", ui-sans-serif, system-ui, -apple-system, sans-serif;
		font-size: 15px;
		line-height: 1.6;
		-webkit-font-smoothing: antialiased;
	}

	.wrap {
		max-width: 1080px;
		margin: 0 auto;
		padding: 48px 24px 96px;
		display: flex;
		flex-direction: column;
		gap: 56px;
	}

	h1, h2, h3 { font-family: "Bricolage Grotesque", "Public Sans", sans-serif; text-wrap: balance; margin: 0; }
	h1 { font-size: clamp(38px, 6vw, 60px); font-weight: 800; letter-spacing: -.035em; line-height: 1.02; }
	h2 { font-size: 21px; font-weight: 600; letter-spacing: -.015em; }
	h3 { font-size: 15px; font-weight: 600; letter-spacing: -.01em; }
	p { margin: 0; }

	.eyebrow {
		font-size: 11px; font-weight: 600; text-transform: uppercase;
		letter-spacing: .16em; color: var(--ink-3);
	}
	.lede { color: var(--ink-2); max-width: 62ch; font-size: 16.5px; }
	.note { color: var(--ink-3); font-size: 13.5px; max-width: 68ch; }

	/* ── Masthead ──────────────────────────────────────────────────────────── */
	.masthead { display: flex; flex-direction: column; gap: 18px; }
	.masthead .bolt {
		width: 40px; height: 40px; display: block;
	}
	.title-row { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
	.derived {
		display: inline-flex; align-items: baseline; gap: 7px;
		font-size: 13px; color: var(--ink-3);
		border-left: 2px solid var(--rule-strong); padding-left: 12px;
	}
	.derived a { color: var(--ink-2); text-decoration-color: var(--rule-strong); text-underline-offset: 2px; }

	/* ── Controls ──────────────────────────────────────────────────────────── */
	.controls {
		display: flex; flex-wrap: wrap; align-items: flex-end; gap: 24px 32px;
	}
	.control { display: flex; flex-direction: column; gap: 7px; }
	.control > .eyebrow { padding-left: 2px; }
	.seg {
		display: inline-flex; padding: 3px; gap: 3px;
		background: var(--raised); border: 1px solid var(--rule);
		border-radius: 9px; box-shadow: var(--shadow);
	}
	.seg button {
		font: inherit; font-size: 13.5px; font-weight: 500;
		padding: 7px 15px; border: 0; border-radius: 6px;
		background: transparent; color: var(--ink-2); cursor: pointer;
		transition: background .15s, color .15s;
	}
	.seg button:hover { color: var(--ink); }
	.seg button[aria-pressed="true"] { background: var(--accent); color: #FFF; }
	:root[data-theme="dark"] .seg button[aria-pressed="true"],
	:root:not([data-theme="light"]) .seg button[aria-pressed="true"] { color: #17132C; }
	@media (prefers-color-scheme: light) {
		:root:not([data-theme="dark"]) .seg button[aria-pressed="true"] { color: #FFF; }
	}
	.compare {
		font: inherit; font-size: 13.5px; font-weight: 500;
		display: inline-flex; align-items: center; gap: 9px;
		padding: 10px 16px; border-radius: 9px; cursor: pointer;
		background: var(--raised); border: 1px solid var(--rule);
		color: var(--ink-2); box-shadow: var(--shadow);
		transition: border-color .15s, color .15s;
		touch-action: manipulation; user-select: none;
	}
	.compare:hover, .compare.on { color: var(--ink); border-color: var(--rule-strong); }
	.compare .dot {
		width: 8px; height: 8px; border-radius: 50%;
		background: var(--rule-strong); transition: background .15s;
	}
	.compare.on .dot { background: #FAD000; }
	button:focus-visible, a:focus-visible {
		outline: 2px solid var(--accent); outline-offset: 2px;
	}

	/* ── The mock editor ───────────────────────────────────────────────────── */
	.mock {
		border-radius: 12px; overflow: hidden;
		box-shadow: var(--mock-shadow);
		font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 13px; line-height: 1.62;
		background: var(--editor-bg);
		--ease: 260ms cubic-bezier(.4, 0, .2, 1);
		transition: background var(--ease);
	}
	.mock * { transition: background-color var(--ease), color var(--ease), border-color var(--ease); }
	@media (prefers-reduced-motion: reduce) {
		.mock, .mock * { transition: none; }
	}

	.titlebar {
		display: flex; align-items: center; gap: 8px; padding: 0 14px; height: 36px;
		background: var(--title-bg); color: var(--title-fg);
	}
	.lights { display: flex; gap: 7px; }
	.lights i { width: 11px; height: 11px; border-radius: 50%; display: block; opacity: .85; }
	.titlebar .name {
		flex: 1; text-align: center; font-size: 11.5px; opacity: .72;
		font-family: "Public Sans", sans-serif; letter-spacing: .01em;
	}
	.lights + .name { margin-right: 46px; }

	.body { display: flex; min-height: 470px; }

	.activity {
		width: 48px; flex: none; background: var(--activity-bg);
		display: flex; flex-direction: column; align-items: center;
		padding-top: 10px; gap: 4px;
	}
	.activity .ico {
		width: 48px; height: 44px; display: grid; place-items: center;
		color: var(--activity-dim); position: relative;
	}
	.activity .ico.on { color: var(--activity-fg); }
	.activity .ico.on::before {
		content: ""; position: absolute; left: 0; top: 6px; bottom: 6px; width: 2px;
		background: var(--activity-active-border);
	}
	.activity svg { width: 21px; height: 21px; }
	.activity .badge {
		position: absolute; right: 7px; bottom: 8px; min-width: 15px; height: 15px;
		border-radius: 8px; display: grid; place-items: center; padding: 0 4px;
		background: var(--activity-badge-bg); color: var(--activity-badge-fg);
		font-size: 9px; font-weight: 700; font-family: "Public Sans", sans-serif;
	}

	.sidebar {
		width: 194px; flex: none; background: var(--sidebar-bg); color: var(--sidebar-fg);
		padding-top: 9px; font-family: "Public Sans", sans-serif; font-size: 12.5px;
	}
	.sidebar .head {
		font-size: 10.5px; text-transform: uppercase; letter-spacing: .1em;
		padding: 4px 16px 8px; color: var(--sidebar-title); opacity: .8;
	}
	.sidebar .row {
		display: flex; align-items: center; gap: 7px; padding: 3.5px 16px;
	}
	.sidebar .row.folder { font-weight: 600; opacity: .95; }
	.sidebar .row.nest { padding-left: 30px; }
	.sidebar .row.on { background: var(--list-active-bg); color: var(--list-active-fg); }
	.sidebar .chev { width: 9px; opacity: .7; font-size: 9px; }
	.sidebar .dot { width: 7px; height: 7px; border-radius: 2px; flex: none; }

	.main { flex: 1; min-width: 0; display: flex; flex-direction: column; background: var(--editor-bg); }
	.tabs { display: flex; background: var(--tabs-bg); }
	.tab {
		display: flex; align-items: center; gap: 8px; padding: 0 15px; height: 35px;
		font-family: "Public Sans", sans-serif; font-size: 12.5px;
		background: var(--tab-inactive-bg); color: var(--tab-inactive-fg);
		border-right: 1px solid var(--tab-border);
	}
	.tab.on {
		background: var(--tab-active-bg); color: var(--tab-active-fg);
		box-shadow: inset 0 2px 0 var(--tab-active-border-top);
	}
	.tab .dot { width: 7px; height: 7px; border-radius: 2px; flex: none; }

	.code { flex: 1; padding: 12px 0; overflow-x: auto; }
	.code pre { margin: 0; font: inherit; }
	.ln { display: flex; padding: 0 16px 0 0; white-space: pre; }
	.ln.on { background: var(--line-highlight); }
	.ln .nr {
		width: 52px; flex: none; text-align: right; padding-right: 20px;
		color: var(--line-nr); user-select: none; font-variant-numeric: tabular-nums;
	}
	.ln.on .nr { color: var(--line-nr-active); }
	.ln .src { flex: 1; color: var(--editor-fg); }
	.caret {
		display: inline-block; width: 2px; height: 1.15em; vertical-align: text-bottom;
		background: var(--cursor); margin-left: 1px; animation: blink 1.1s steps(2, start) infinite;
	}
	@keyframes blink { 50% { opacity: 0; } }
	@media (prefers-reduced-motion: reduce) { .caret { animation: none; } }

	.statusbar {
		display: flex; align-items: center; gap: 16px; padding: 0 12px; height: 24px;
		background: var(--status-bg); color: var(--status-fg);
		font-family: "Public Sans", sans-serif; font-size: 11.5px;
	}
	.statusbar .sp { flex: 1; }

	.t-c { color: var(--c); font-style: italic; }
	.t-k { color: var(--k); }
	.t-st { color: var(--st); }
	.t-s { color: var(--s); }
	.t-tpl { color: var(--tpl); }
	.t-n { color: var(--n); }
	.t-f { color: var(--f); }
	.t-t { color: var(--t); }
	.t-pm { color: var(--pm); }
	.t-v { color: var(--v); }
	.t-m { color: var(--m); }
	.t-o { color: var(--o); }
	.t-x { color: var(--x); }

	.diff {
		border-radius: 12px; overflow: hidden auto; box-shadow: var(--mock-shadow);
		border: 1px solid var(--diff-border);
		background: var(--editor-bg);
		font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 13px; line-height: 1.7; padding: 10px 0;
		--ease: 260ms cubic-bezier(.4, 0, .2, 1);
		transition: background var(--ease), border-color var(--ease);
	}
	.diff * { transition: background-color var(--ease), color var(--ease); }
	@media (prefers-reduced-motion: reduce) { .diff, .diff * { transition: none; } }
	.diff .dl { display: flex; white-space: pre; }
	.diff .nr {
		width: 44px; flex: none; text-align: right; padding-right: 10px;
		color: var(--line-nr); user-select: none; font-variant-numeric: tabular-nums;
	}
	.diff .sg { width: 20px; flex: none; text-align: center; color: var(--line-nr); user-select: none; }
	.diff .src { flex: 1; color: var(--editor-fg); padding-right: 16px; }
	.diff .dl.add { background: var(--diff-line-add); }
	.diff .dl.del { background: var(--diff-line-del); }
	.diff .dl.add .nr, .diff .dl.add .sg { background: var(--diff-gutter-add); }
	.diff .dl.del .nr, .diff .dl.del .sg { background: var(--diff-gutter-del); }
	.diff .dl.add .w { background: var(--diff-word-add); box-shadow: inset 0 0 0 1px var(--diff-edge-add); }
	.diff .dl.del .w { background: var(--diff-word-del); box-shadow: inset 0 0 0 1px var(--diff-edge-del); }

	.term {
		border-radius: 12px; box-shadow: var(--mock-shadow); overflow: hidden;
		background: var(--term-bg); color: var(--term-fg);
		font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 12.5px; padding: 14px 16px 16px;
		--ease: 260ms cubic-bezier(.4, 0, .2, 1);
		transition: background var(--ease), color var(--ease);
	}
	.term * { transition: background-color var(--ease), color var(--ease); }
	@media (prefers-reduced-motion: reduce) { .term, .term * { transition: none; } }
	.term .line { white-space: pre; line-height: 1.7; overflow-x: auto; }
	.term .swatches {
		display: grid; grid-template-columns: repeat(8, 1fr); gap: 5px; margin-top: 14px;
	}
	.term .sw2 { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
	.term .sw2 i { height: 20px; border-radius: 3px; display: block; }
	.term .sw2 span {
		font-size: 9.5px; letter-spacing: .04em; opacity: .62; overflow: hidden;
		font-family: "Public Sans", sans-serif; text-transform: uppercase; text-overflow: ellipsis;
	}

	.now {
		display: flex; align-items: baseline; justify-content: space-between;
		gap: 16px; flex-wrap: wrap;
	}
	.now .label { font-family: "Bricolage Grotesque", sans-serif; font-weight: 600; font-size: 17px; }
	.now .hex {
		font-family: "JetBrains Mono", monospace; font-size: 12.5px; color: var(--ink-3);
	}

	/* ── Sections ──────────────────────────────────────────────────────────── */
	section { display: flex; flex-direction: column; gap: 20px; }
	.section-head { display: flex; flex-direction: column; gap: 6px; }

	.anchors { display: grid; grid-template-columns: repeat(auto-fit, minmax(186px, 1fr)); gap: 1px; background: var(--rule); border: 1px solid var(--rule); border-radius: 10px; overflow: hidden; }
	.anchor { background: var(--raised); padding: 0; display: flex; flex-direction: column; }
	.anchor .chip { height: 62px; }
	.anchor .meta { padding: 13px 15px 16px; display: flex; flex-direction: column; gap: 5px; }
	.anchor .hex { font-family: "JetBrains Mono", monospace; font-size: 12px; color: var(--ink-3); letter-spacing: .01em; }
	.anchor .nm { font-weight: 600; font-size: 13.5px; }
	.anchor .use { font-size: 12.5px; color: var(--ink-2); line-height: 1.45; }

	table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
	th, td { text-align: left; padding: 11px 14px; border-bottom: 1px solid var(--rule); }
	th { font-size: 11px; text-transform: uppercase; letter-spacing: .12em; color: var(--ink-3); font-weight: 600; }
	tbody tr:last-child td { border-bottom: 0; }
	.tw { border: 1px solid var(--rule); border-radius: 10px; overflow: hidden; background: var(--raised); }
	.scroll { overflow-x: auto; }
	.sw {
		display: inline-flex; align-items: center; gap: 8px;
		font-family: "JetBrains Mono", monospace; font-size: 12.5px; white-space: nowrap;
	}
	.sw i { width: 13px; height: 13px; border-radius: 3px; flex: none; box-shadow: inset 0 0 0 1px rgba(0,0,0,.14); }
	.arrow { color: var(--ink-3); }

	pre.sh {
		margin: 0; padding: 16px 18px; border-radius: 10px; overflow-x: auto;
		background: var(--raised); border: 1px solid var(--rule);
		font-family: "JetBrains Mono", monospace; font-size: 13px; line-height: 1.75;
		color: var(--ink-2);
	}
	pre.sh .cm { color: var(--ink-3); }
	pre.sh b { color: var(--ink); font-weight: 500; }

	footer { color: var(--ink-3); font-size: 13px; border-top: 1px solid var(--rule); padding-top: 22px; }
	footer a { color: var(--ink-2); }

	@media (max-width: 720px) {
		.sidebar { display: none; }
		.body { min-height: 400px; }
	}
</style>`;

const BODY = `<div class="wrap">

	<header class="masthead">
		<div class="title-row">
			<svg class="bolt" viewBox="0 0 100 100" aria-hidden="true">
				<polygon points="60,6 26,56 46,56 40,94 74,43 54,43" fill="${p.lightning}"></polygon>
			</svg>
			<h1>Killua</h1>
		</div>
		<p class="lede">A Hunter&nbsp;×&nbsp;Hunter theme for VS&nbsp;Code. Every one of Shades of Purple's 257 workbench colours and 143 syntax rules is carried across intact — only the hues move.</p>
		<p class="derived">Derived from <a href="https://github.com/ahmadawais/shades-of-purple-vscode">Shades of Purple</a> by Ahmad Awais, MIT</p>
	</header>

	<section>
		<div class="controls">
			<div class="control">
				<span class="eyebrow" id="lbl-accent">Signature accent</span>
				<div class="seg" role="group" aria-labelledby="lbl-accent">
					<button type="button" data-accent="killua" aria-pressed="true">Narukami</button>
					<button type="button" data-accent="godspeed" aria-pressed="false">Godspeed</button>
				</div>
			</div>
			<div class="control">
				<span class="eyebrow" id="lbl-depth">Depth</span>
				<div class="seg" role="group" aria-labelledby="lbl-depth">
					<button type="button" data-depth="" aria-pressed="true">Normal</button>
					<button type="button" data-depth="-sd" aria-pressed="false">Super&nbsp;Dark</button>
				</div>
			</div>
			<button type="button" class="compare" id="compare" aria-pressed="false">
				<span class="dot"></span> Hold to compare with the original
			</button>
		</div>

		<div class="now">
			<span class="label" id="now-name">Killua</span>
			<span class="hex" id="now-hex"></span>
		</div>

		<div class="mock" id="mock">
			<div class="titlebar">
				<span class="lights">
					<i style="background:#FF5F57"></i><i style="background:#FEBC2E"></i><i style="background:#28C840"></i>
				</span>
				<span class="name">killua.ts — zoldyck</span>
			</div>
			<div class="body">
				<nav class="activity" aria-hidden="true">
					<span class="ico on"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4h6l2 2h8v13H4z"/></svg></span>
					<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg></span>
					<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="7" cy="6" r="2.4"/><circle cx="7" cy="18" r="2.4"/><circle cx="17" cy="12" r="2.4"/><path d="M7 8.4v7.2M9.3 6.8c4 .4 5.4 2 5.6 4.4"/></svg><span class="badge">3</span></span>
					<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 5l12 7-12 7z"/></svg></span>
					<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z"/><path d="M16.5 13v7M13 16.5h7"/></svg></span>
				</nav>
				<aside class="sidebar">
					<div class="head">Explorer</div>
					<div class="row folder"><span class="chev">▾</span> zoldyck</div>
					<div class="row nest on"><span class="dot" style="background:var(--st)"></span> killua.ts</div>
					<div class="row nest"><span class="dot" style="background:var(--st)"></span> nen.ts</div>
					<div class="row nest"><span class="dot" style="background:var(--t)"></span> aura.test.ts</div>
					<div class="row nest"><span class="dot" style="background:var(--s)"></span> palette.json</div>
					<div class="row nest"><span class="dot" style="background:var(--pm)"></span> README.md</div>
				</aside>
				<div class="main">
					<div class="tabs">
						<div class="tab on"><span class="dot" style="background:var(--st)"></span> killua.ts</div>
						<div class="tab"><span class="dot" style="background:var(--s)"></span> palette.json</div>
					</div>
					<div class="code"><pre>${LINES.map(
						(l) =>
							`<div class="ln${l.n === ACTIVE_LINE ? ' on' : ''}"><span class="nr">${l.n}</span><span class="src">${
								l.html || '&nbsp;'
							}${l.n === ACTIVE_LINE ? '<span class="caret"></span>' : ''}</span></div>`
					).join('')}</pre></div>
					<div class="statusbar">
						<span>⎇ main*</span><span>⊘ 0 ⚠ 0</span><span class="sp"></span>
						<span>Ln 17, Col 36</span><span>Spaces: 2</span><span>TypeScript</span>
					</div>
				</div>
			</div>
		</div>
		<h3 style="margin-top:8px">The same hunk, as a diff</h3>
		<div class="diff" id="diff">${DIFF_LINES.map((l) => `<div class="dl ${l.cls}"><span class="nr">${l.n}</span><span class="sg">${l.sign === ' ' ? '&nbsp;' : l.sign}</span><span class="src">${l.html}</span></div>`).join('')}</div>
		<p class="note">Blue for added, magenta for removed — a pair that stays apart under red-green colour blindness, which a green/red diff does not. The line carries a faint wash, the words that actually changed carry a strong one, and the gutter takes a third. Every alpha is the strongest value that still keeps syntax and line numbers legible; compare against the original to see that upstream marks the changed words only.</p>

		<h3 style="margin-top:8px">The terminal</h3>
		<div class="term" id="term">
			<div class="line"><span style="color:var(--ansi-bright-blue)">~/killua</span> <span style="color:var(--ansi-magenta)">main</span> <span style="color:var(--ansi-bright-cyan)">&#10095;</span> git status <span style="color:var(--ansi-bright-black)">--short</span></div>
			<div class="line"><span style="color:var(--ansi-yellow)"> M</span> build/palette.js<span style="color:var(--ansi-bright-black)">     tracked, modified</span></div>
			<div class="line"><span style="color:var(--ansi-bright-red)">??</span> terminal/ghostty/<span style="color:var(--ansi-bright-black)">    untracked</span></div>
			<div class="line"><span style="color:var(--ansi-bright-blue)">~/killua</span> <span style="color:var(--ansi-magenta)">main</span> <span style="color:var(--ansi-bright-cyan)">&#10095;</span> npm run check</div>
			<div class="line"><span style="color:var(--ansi-green)">  &#10003;</span> ANSI 16 &#8212; all readable, every bright distinct, none confusable</div>
			<div class="line"><span style="color:var(--ansi-bright-green)">  &#10003;</span> Bracket ramp &#8212; worst 4.84:1, closest pair &#916;E 22</div>
			<div class="swatches">${ANSI_SWATCHES}</div>
		</div>
		<p class="note">Every terminal colour comes from the same palette, and <code>npm run terminal</code> writes matching Ghostty, iTerm2, Alacritty and kitty configs so the shell looks like the editor outside VS&nbsp;Code too. Each swatch is normal above bright &#8212; upstream had six of those pairs identical, so bright-for-emphasis did nothing.</p>

		<p class="note">The mock reads its colours straight out of the built theme files, so it shows what VS&nbsp;Code will actually render. Hold the compare button to flip the same view back to Shades of Purple at the matching depth.</p>
	</section>

	<section>
		<div class="section-head">
			<h2>Five colours from the palette</h2>
			<p class="note">All five are mid-lightness purples, so they can define the chrome but cannot carry syntax highlighting on their own. The accents are Killua himself instead: his Narukami lightning, his Godspeed aura, and his turtleneck brightened into orchid.</p>
		</div>
		<div class="anchors">
			${ANCHORS.map(
				([hex, name, use]) => `<div class="anchor">
				<div class="chip" style="background:${hex}"></div>
				<div class="meta">
					<span class="hex">${hex.toUpperCase()}</span>
					<span class="nm">${name}</span>
					<span class="use">${use}</span>
				</div>
			</div>`
			).join('')}
		</div>
	</section>

	<section>
		<div class="section-head">
			<h2>What moved</h2>
			<p class="note">The full map lives in <code>build/map.js</code> — 59 upstream colours, each with a Killua counterpart. These are the ones you notice.</p>
		</div>
		<div class="tw scroll">
			<table>
				<thead><tr><th>Role</th><th>Shades of Purple</th><th></th><th>Killua</th></tr></thead>
				<tbody>
					${MOVES.map(
						([role, from, to, nm]) => `<tr>
						<td>${role}</td>
						<td><span class="sw"><i style="background:${from}"></i>${from}</span></td>
						<td class="arrow">→</td>
						<td><span class="sw"><i style="background:${to}"></i>${to.toUpperCase()} <span style="color:var(--ink-3)">${nm}</span></span></td>
					</tr>`
					).join('')}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<div class="section-head">
			<h2>Syntax roles in the current variant</h2>
			<p class="note">Updates with the switcher above.</p>
		</div>
		<div class="tw scroll">
			<table>
				<thead><tr><th>Role</th><th>TextMate scope</th><th>Colour</th></tr></thead>
				<tbody id="roles">
					${ROLES.map(
						([key, label, scope]) => `<tr>
						<td>${label}</td>
						<td><span class="sw" style="color:var(--ink-3)">${scope}</span></td>
						<td><span class="sw"><i data-role-chip="${key}"></i><span data-role-hex="${key}"></span></span></td>
					</tr>`
					).join('')}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<div class="section-head">
			<h2>Install</h2>
			<p class="note">Builds the themes, packages a <code>.vsix</code>, and installs it into every editor CLI it finds.</p>
		</div>
		<pre class="sh"><span class="cm"># from the project folder</span>
<b>./install.sh</b>

<span class="cm"># or pick your editor</span>
<b>./install.sh code cursor</b>

<span class="cm"># then Cmd+K Cmd+T and choose a variant</span></pre>
		<p class="note">To re-tint it further, change a colour in <code>build/palette.js</code> and run <code>npm run build &amp;&amp; npm run check</code>. The check scores every syntax rule against the editor background and prints the Shades of Purple ratio beside it, so a change that hurts readability shows up as a regression.</p>
	</section>

	<footer>
		<p>Shades of Purple by Ahmad Awais, MIT licensed — this theme is a re-tint of it and would not exist without it.</p>
	</footer>
</div>

<script>
	const THEMES = ${JSON.stringify(THEMES)};
	const ROLE_KEYS = ${JSON.stringify(ROLES.map((r) => r[0]))};

	const mock = document.getElementById('mock');
	const diff = document.getElementById('diff');
	const term = document.getElementById('term');
	const nowName = document.getElementById('now-name');
	const nowHex = document.getElementById('now-hex');
	const compare = document.getElementById('compare');

	let accent = 'killua';
	let depth = '';
	let comparing = false;

	function currentKey() {
		if (comparing) return depth ? 'sop-sd' : 'sop';
		return accent === 'godspeed' ? 'godspeed' + depth : 'killua' + depth;
	}

	function apply() {
		const theme = THEMES[currentKey()];
		for (const [k, v] of Object.entries(theme)) {
			if (k === 'name' || typeof v !== 'string') continue;
			mock.style.setProperty('--' + k, v);
			diff.style.setProperty('--' + k, v);
			term.style.setProperty('--' + k, v);
		}
		nowName.textContent = theme.name;
		nowHex.textContent = 'editor.background ' + String(theme['editor-bg']).toUpperCase();
		for (const key of ROLE_KEYS) {
			const hex = String(theme[key] || '').toUpperCase();
			document.querySelector('[data-role-chip="' + key + '"]').style.background = hex;
			document.querySelector('[data-role-hex="' + key + '"]').textContent = hex;
		}
	}

	function bind(attr, set) {
		document.querySelectorAll('[data-' + attr + ']').forEach((btn) => {
			btn.addEventListener('click', () => {
				set(btn.dataset[attr]);
				btn.parentElement.querySelectorAll('button').forEach((b) =>
					b.setAttribute('aria-pressed', String(b === btn))
				);
				apply();
			});
		});
	}

	bind('accent', (v) => { accent = v; });
	bind('depth', (v) => { depth = v; });

	function setCompare(on) {
		comparing = on;
		compare.classList.toggle('on', on);
		compare.setAttribute('aria-pressed', String(on));
		apply();
	}
	['mousedown', 'touchstart'].forEach((e) =>
		compare.addEventListener(e, (ev) => { ev.preventDefault(); setCompare(true); })
	);
	['mouseup', 'mouseleave', 'touchend', 'touchcancel'].forEach((e) =>
		compare.addEventListener(e, () => setCompare(false))
	);
	compare.addEventListener('keydown', (e) => {
		if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setCompare(!comparing); }
	});

	apply();
</script>
`;

// ── Two outputs ─────────────────────────────────────────────────────────────
// preview.html is the Artifact fragment — the publisher supplies the doctype,
// <head> and <body> around it, so it must not carry its own.
//
// site/ is the same page as a complete, self-contained document: drop the
// folder on any static host, or open index.html straight off disk. The only
// thing it fetches is the Google Fonts stylesheet, and every face has a real
// fallback stack, so it still reads correctly offline.

const DESCRIPTION =
	"A Hunter × Hunter theme for VS Code — Shades of Purple re-tinted to Killua Zoldyck's palette.";

fs.writeFileSync(path.join(ROOT, 'preview.html'), HEAD + '\n' + BODY);

const SITE = path.join(ROOT, 'site');
fs.mkdirSync(SITE, { recursive: true });

const standalone = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${DESCRIPTION}">
<meta name="theme-color" content="#F6F4F9" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#131120" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:title" content="Killua">
<meta property="og:description" content="${DESCRIPTION}">
<link rel="icon" type="image/png" href="icon.png">
<style>:root { color-scheme: light dark; } img { max-width: 100%; }</style>
${HEAD.replace('<meta charset="utf-8">\n', '')}
</head>
<body>
${BODY}
</body>
</html>
`;

fs.writeFileSync(path.join(SITE, 'index.html'), standalone);
fs.copyFileSync(path.join(ROOT, 'images', 'icon.png'), path.join(SITE, 'icon.png'));

console.log(`preview.html      ${((HEAD.length + BODY.length) / 1024).toFixed(1)} KB  (Artifact fragment)`);
console.log(`site/index.html   ${(standalone.length / 1024).toFixed(1)} KB  (standalone, + icon.png)`);
console.log(`                  ${Object.keys(THEMES).length} themes, ${LINES.length} lines of sample`);
