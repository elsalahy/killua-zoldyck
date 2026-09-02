#!/usr/bin/env node
/**
 * Contrast report for the built themes, and a side-by-side against upstream.
 *
 * The bar for syntax text is WCAG AA (4.5:1) against the editor background;
 * comments and other intentionally-recessive tokens are held to 3:1. Anywhere
 * Killua scores below Shades of Purple by a meaningful margin is worth a look,
 * so the upstream ratio is printed alongside. Run with `npm run check`.
 */
const fs = require('fs');
const path = require('path');
const { parse } = require('./jsonc');

const ROOT = path.join(__dirname, '..');
const AA = 4.5;
const RECESSIVE = 3.0;

const RECESSIVE_SCOPES = /COMMENTS|Comment Punctuation|Useless stuff|Punctuation —|invalid/i;

// For the diff surfaces, comments stay in the running — they are as likely as
// anything else to sit on a changed line. Only the deliberately-invisible
// tokens are excluded there.
const INVISIBLE_SCOPES = /Useless stuff|Punctuation —|invalid/i;

const load = (p) => parse(fs.readFileSync(p, 'utf8'));

function rgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

/** Composite a possibly-translucent colour over an opaque backdrop. */
function flatten(hex, over) {
  let h = hex.replace('#', '');
  if (h.length === 4) h = h.split('').map((c) => c + c).join('');
  const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
  const [r, g, b] = rgb(hex);
  const [br, bg, bb] = rgb(over);
  return [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a)];
}

/** sRGB -> CIELAB (D65). */
function lab(hex) {
	const [r, g, b] = rgb(hex).map((c) => {
		c /= 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
	const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
	const Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
	const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
	const [fx, fy, fz] = [f(X), f(Y), f(Z)];
	return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

/** How different two colours look. Roughly: 2 is "only side by side", 10+ is obvious. */
function deltaE(a, b) {
	const [A, B] = [lab(a), lab(b)];
	return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
}

/** Flatten a translucent colour onto an opaque one, as an opaque hex. */
function composite(hex, over) {
	return (
		'#' +
		flatten(hex, over)
			.map((c) => Math.round(c).toString(16).padStart(2, '0'))
			.join('')
	);
}

const luminance = ([r, g, b]) =>
  [r, g, b]
    .map((c) => c / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((acc, c, i) => acc + c * [0.2126, 0.7152, 0.0722][i], 0);

function contrast(fg, bg) {
  const l1 = luminance(flatten(fg, bg));
  const l2 = luminance(rgb(bg));
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

const PAIRS = [
  ['editor.foreground', 'editor.background'],
  ['sideBar.foreground', 'sideBar.background'],
  ['statusBar.foreground', 'statusBar.background'],
  ['activityBar.foreground', 'activityBar.background'],
  ['activityBar.inactiveForeground', 'activityBar.background'],
  ['tab.activeForeground', 'tab.activeBackground'],
  ['tab.inactiveForeground', 'tab.inactiveBackground'],
  ['editorLineNumber.foreground', 'editor.background'],
  ['list.activeSelectionForeground', 'list.activeSelectionBackground'],
  ['terminal.foreground', 'terminal.background'],
];

let failures = 0;

function report(label, themePath, upstreamPath) {
  const t = load(themePath);
  const u = load(upstreamPath);
  console.log(`\n\x1b[1m${label}\x1b[0m  (editor bg ${t.colors['editor.background']})`);

  console.log('  UI pairs');
  for (const [fg, bg] of PAIRS) {
    if (!t.colors[fg] || !t.colors[bg]) continue;
    const c = contrast(t.colors[fg], t.colors[bg]);
    const ref = u.colors[fg] && u.colors[bg] ? contrast(u.colors[fg], u.colors[bg]) : null;
    const ok = c >= RECESSIVE;
    if (!ok) failures++;
    console.log(
      `    ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${fg.padEnd(34)} ${c.toFixed(2).padStart(5)}:1` +
      (ref ? `   (SOP ${ref.toFixed(2)}:1)` : '')
    );
  }

  const bg = t.colors['editor.background'];
  const uBg = u.colors['editor.background'];
  const low = [];
  for (const [i, tok] of t.tokenColors.entries()) {
    const fg = tok.settings.foreground;
    if (!fg) continue;
    const c = contrast(fg, bg);
    const bar = RECESSIVE_SCOPES.test(tok.name || '') ? RECESSIVE : AA;
    if (c < bar) {
      const uFg = u.tokenColors[i].settings.foreground;
      low.push([tok.name || '(unnamed)', fg, c, uFg ? contrast(uFg, uBg) : null, bar]);
    }
  }
  console.log(`  Syntax: ${t.tokenColors.filter((x) => x.settings.foreground).length} coloured rules, ${low.length} under target`);
  for (const [name, fg, c, ref, bar] of low) {
    const regressed = ref !== null && c < ref - 0.15;
    if (regressed) failures++;
    console.log(
      `    ${regressed ? '\x1b[31m✗\x1b[0m' : '\x1b[33m·\x1b[0m'} ${name.slice(0, 52).padEnd(54)} ${fg} ${c.toFixed(2)}:1 ` +
      `(target ${bar})` + (ref ? `  SOP ${ref.toFixed(2)}:1` : '')
    );
  }

  // Syntax has to survive sitting on a diff wash, not just the bare editor
  // background. VS Code paints the line wash first and the changed-word wash on
  // top, so they composite in that order here.
  //
  // The rule is preservation, derived from the theme rather than from a list of
  // rule names: every foreground that already clears AA on the plain background
  // must still clear it on the wash, and the deliberately-recessive ones must
  // not lose much. An earlier version of this check matched on rule names and
  // silently skipped colours whose names did not fit the pattern.
  const holds = [];
  const recessive = [];
  const allFg = new Set([t.colors['editor.foreground']]);
  for (const tok of t.tokenColors) if (tok.settings.foreground) allFg.add(tok.settings.foreground);
  for (const fg of allFg) {
    const base = contrast(fg, bg);
    (base >= AA ? holds : recessive).push([fg, base]);
  }

  // And the point of the wash is to be seen. Loudness is checked too, so a
  // later tweak cannot quietly make the diff timid again.
  const LOUD = { line: 8, word: 15, split: 12 };

  for (const [label, lineKey, wordKey] of [
    ['added', 'diffEditor.insertedLineBackground', 'diffEditor.insertedTextBackground'],
    ['removed', 'diffEditor.removedLineBackground', 'diffEditor.removedTextBackground'],
  ]) {
    const word = t.colors[wordKey];
    if (!word) continue;
    const lineSurface = t.colors[lineKey] ? composite(t.colors[lineKey], bg) : bg;
    const wordSurface = composite(word, lineSurface);

    let worst = null;
    for (const [fg] of holds) {
      const c = contrast(fg, wordSurface);
      if (!worst || c < worst[1]) worst = [fg, c];
    }
    let drop = 0;
    for (const [fg, base] of recessive) drop = Math.max(drop, base - contrast(fg, wordSurface));

    const lineLoud = deltaE(lineSurface, bg);
    const wordLoud = deltaE(wordSurface, bg);
    // The changed words have to separate from the rest of the changed line,
    // not just from the plain background — otherwise you can see that a line
    // changed but not which part of it.
    const wordVsLine = deltaE(wordSurface, lineSurface);
    const legible = worst[1] >= AA && drop <= 0.35;
    const loud = lineLoud >= LOUD.line && wordLoud >= LOUD.word && wordVsLine >= LOUD.split;
    if (!legible || !loud) failures++;

    console.log(
      `  ${legible && loud ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} Diff ${label.padEnd(8)}` +
      ` line ${lineSurface} ΔE ${lineLoud.toFixed(0).padStart(2)}  word ${wordSurface} ΔE ${wordLoud.toFixed(0).padStart(2)}` +
      `  split ΔE ${wordVsLine.toFixed(0)}  — ${holds.length} AA colours hold at ${worst[1].toFixed(2)}:1`
    );
  }

  // Line numbers are drawn on the diff gutter, so its wash has a ceiling.
  for (const [label, key] of [
    ['added', 'diffEditorGutter.insertedLineBackground'],
    ['removed', 'diffEditorGutter.removedLineBackground'],
  ]) {
    const wash = t.colors[key];
    if (!wash) continue;
    const c = contrast(t.colors['editorLineNumber.foreground'], composite(wash, bg));
    const ok = c >= RECESSIVE;
    if (!ok) failures++;
    console.log(
      `  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} Diff gutter ${label.padEnd(8)} — line number ${c.toFixed(2)}:1 (target ${RECESSIVE})`
    );
  }

  // The caret is a graphical object: 3:1 against the editor background. The
  // glyph it covers is text, so it needs the full 4.5:1 against the caret.
  const caret = t.colors['editorCursor.foreground'];
  const under = t.colors['editorCursor.background'];
  if (caret) {
    const c = contrast(caret, bg);
    const ok = c >= RECESSIVE;
    if (!ok) failures++;
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} Caret ${caret} on editor bg — ${c.toFixed(2)}:1 (target ${RECESSIVE})`);
  }
  if (caret && under) {
    const c = contrast(under, caret);
    const ok = c >= AA;
    if (!ok) failures++;
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} Glyph under caret ${under} — ${c.toFixed(2)}:1 (target ${AA})`);
  }

  // The sixteen ANSI colours. Upstream shipped six bright slots byte-identical
  // to their normal counterpart, which is invisible until you notice that
  // bright-for-emphasis stopped meaning anything. Three properties, all checked:
  // readable on the terminal background, each bright distinct from its normal,
  // and no two of the sixteen confusable with each other.
  const ANSI_NAMES = ['Black', 'Red', 'Green', 'Yellow', 'Blue', 'Magenta', 'Cyan', 'White'];
  const ansi = [];
  for (const n of ANSI_NAMES) ansi.push([n, t.colors['terminal.ansi' + n]]);
  for (const n of ANSI_NAMES) ansi.push(['Bright' + n, t.colors['terminal.ansiBright' + n]]);
  const termBg = t.colors['terminal.background'];

  if (ansi.every(([, v]) => v)) {
    // Black is a background slot, so it is exempt from the readability bar.
    const dim = ansi.filter(([n, v]) => n !== 'Black' && contrast(v, termBg) < AA);
    const twins = ANSI_NAMES.filter(
      (n) => deltaE(t.colors['terminal.ansi' + n], t.colors['terminal.ansiBright' + n]) < 12
    );
    const confusable = [];
    for (let i = 0; i < ansi.length; i++)
      for (let j = i + 1; j < ansi.length; j++) {
        const [na, va] = ansi[i];
        const [nb, vb] = ansi[j];
        if (nb === 'Bright' + na) continue;
        if (deltaE(va, vb) < 15) confusable.push(`${na}/${nb}`);
      }
    const ok = !dim.length && !twins.length && !confusable.length;
    if (!ok) failures++;
    console.log(
      `  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ANSI 16 — ` +
      (ok
        ? `all readable on ${termBg}, every bright distinct, none confusable`
        : [
            dim.length ? `dim: ${dim.map(([n]) => n).join(', ')}` : '',
            twins.length ? `bright == normal: ${twins.join(', ')}` : '',
            confusable.length ? `confusable: ${confusable.join(', ')}` : '',
          ].filter(Boolean).join('; '))
    );
  }

  // Bracket pair colours are on by default in VS Code, so an unset ramp is not
  // "no brackets" — it is VS Code's own colours over your palette.
  const ramp = [1, 2, 3, 4, 5, 6].map((i) => t.colors['editorBracketHighlight.foreground' + i]);
  if (ramp.every(Boolean)) {
    let worst = Infinity;
    for (const c of ramp) worst = Math.min(worst, contrast(c, bg));
    let closest = Infinity;
    let pair = '';
    for (let i = 0; i < ramp.length; i++)
      for (let j = i + 1; j < ramp.length; j++) {
        const d = deltaE(ramp[i], ramp[j]);
        if (d < closest) { closest = d; pair = `${i + 1}/${j + 1}`; }
      }
    const ok = worst >= AA && closest >= 20;
    if (!ok) failures++;
    console.log(
      `  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} Bracket ramp — worst ${worst.toFixed(2)}:1, ` +
      `closest pair ${pair} ΔE ${closest.toFixed(0)} (targets ${AA}:1 and ΔE 20)`
    );
  }

  // Error / warning / info must stay apart from each other.
  const severity = [
    ['error', t.colors['editorError.foreground']],
    ['warning', t.colors['editorWarning.foreground']],
    ['info', t.colors['editorInfo.foreground']],
  ].filter(([, v]) => v);
  for (let i = 0; i < severity.length; i++) {
    for (let j = i + 1; j < severity.length; j++) {
      const c = contrast(composite(severity[i][1], bg), composite(severity[j][1], bg));
      const ok = c >= 1.3;
      if (!ok) failures++;
      console.log(
        `  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} Severity ${severity[i][0]} vs ${severity[j][0]} — ${c.toFixed(2)}:1 apart`
      );
    }
  }
}

const SOP = path.join(ROOT, 'upstream/shades-of-purple-color-theme.json');
const SOP_SD = path.join(ROOT, 'upstream/shades-of-purple-color-theme-super-dark.json');
report('Killua', path.join(ROOT, 'themes/killua-color-theme.json'), SOP);
report('Killua (Super Dark)', path.join(ROOT, 'themes/killua-super-dark-color-theme.json'), SOP_SD);
report('Killua Godspeed', path.join(ROOT, 'themes/killua-godspeed-color-theme.json'), SOP);
report('Killua Godspeed (Super Dark)', path.join(ROOT, 'themes/killua-godspeed-super-dark-color-theme.json'), SOP_SD);

console.log(
  failures
    ? `\n\x1b[31m${failures} pair(s) below target or regressed against upstream.\x1b[0m`
    : '\n\x1b[32mAll UI pairs pass, and no syntax rule regressed against Shades of Purple.\x1b[0m'
);
process.exit(failures ? 1 : 0);
