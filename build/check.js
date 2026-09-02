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
