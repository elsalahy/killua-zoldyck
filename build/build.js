#!/usr/bin/env node
/**
 * Builds the Killua themes by re-tinting Shades of Purple.
 *
 * The re-tint runs over the raw JSONC text rather than a parsed object, so
 * upstream's per-key documentation comments survive into the output and the
 * generated themes stay hand-editable. Run with `npm run build`.
 */
const fs = require('fs');
const path = require('path');
const { parse } = require('./jsonc');
const { base, godspeed, overrides, semantic } = require('./map');

const ROOT = path.join(__dirname, '..');
const UPSTREAM = path.join(ROOT, 'upstream');
const OUT = path.join(ROOT, 'themes');

const SOP = 'shades-of-purple-color-theme.json';
const SOP_SD = 'shades-of-purple-color-theme-super-dark.json';

const VARIANTS = [
  { slug: 'killua',                     label: 'Killua',                     src: SOP,    accent: 'lightning' },
  { slug: 'killua-super-dark',          label: 'Killua (Super Dark)',        src: SOP_SD, accent: 'lightning' },
  { slug: 'killua-godspeed',            label: 'Killua Godspeed',            src: SOP,    accent: 'godspeed'  },
  { slug: 'killua-godspeed-super-dark', label: 'Killua Godspeed (Super Dark)', src: SOP_SD, accent: 'godspeed' },
];

/** Expand #RGB / #RGBA to their 6- or 8-digit form and split off the alpha. */
function split(hex) {
  let h = hex.toUpperCase();
  if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
  return { rgb: h.slice(0, 6), alpha: h.slice(6) };
}

function tableFor(accent) {
  return accent === 'godspeed' ? { ...base, ...godspeed } : base;
}

/** Replace an existing `"key": "value"` pair, or add it to the `colors` block. */
function upsertColor(text, key, value) {
  const existing = new RegExp(`("${key.replace(/\./g, '\\.')}"\\s*:\\s*)"[^"]*"`);
  if (existing.test(text)) return text.replace(existing, `$1"${value}"`);
  return text.replace(
    /("colors"\s*:\s*\{)/,
    `$1\n\t\t"${key}": "${value}",`
  );
}

function build(variant) {
  const src = fs.readFileSync(path.join(UPSTREAM, variant.src), 'utf8');
  const table = tableFor(variant.accent);

  // 1. Re-tint. Only quoted hex literals are touched, so the `#anchor` fragments
  //    in upstream's documentation URLs are left alone.
  const unmapped = new Set();
  let out = src.replace(/"#([0-9A-Fa-f]{3,8})"/g, (whole, hex) => {
    const { rgb, alpha } = split(hex);
    const mapped = table[rgb];
    if (!mapped) { unmapped.add(rgb); return whole; }
    return `"${mapped}${alpha}"`;
  });
  if (unmapped.size) {
    throw new Error(`${variant.src}: no mapping for ${[...unmapped].join(', ')}`);
  }

  // 2. Rename.
  out = out.replace(/("name"\s*:\s*)"Shades of Purple[^"]*"/, `$1"${variant.label}"`);

  // 3. Deliberate departures from upstream.
  for (const [key, value] of Object.entries(overrides({ accent: variant.accent }))) {
    out = upsertColor(out, key, value);
  }

  // 4. Semantic highlighting, which upstream never turned on.
  const tokens = semantic({ accent: variant.accent });
  const body = Object.entries(tokens)
    .map(([k, v]) => `\t\t"${k}": ${typeof v === 'string' ? `"${v}"` : JSON.stringify(v)}`)
    .join(',\n');
  out = out.replace(
    /(\n\t"colors"\s*:\s*\{)/,
    `\n\t"semanticHighlighting": true,\n\t"semanticTokenColors": {\n${body}\n\t},\n\t"colors": {`
  );

  // 4. Credit the source in the file itself.
  out = out.replace(
    /^\{\n/,
    `{\n` +
    `\t// ${variant.label} — a Hunter × Hunter theme for VS Code.\n` +
    `\t//\n` +
    `\t// GENERATED FILE — edit build/palette.js or build/map.js and run \`npm run build\`.\n` +
    `\t// Derived from Shades of Purple by Ahmad Awais (MIT), re-tinted to Killua\n` +
    `\t// Zoldyck's palette. See upstream/LICENSE.shades-of-purple.\n`
  );

  // 5. Sanity-check the result.
  const theme = parse(out);
  if (theme.name !== variant.label) throw new Error(`${variant.slug}: rename failed`);
  if (theme.semanticHighlighting !== true) throw new Error(`${variant.slug}: semantic highlighting not enabled`);
  const values = [
    ...Object.entries(theme.colors),
    ...Object.entries(theme.semanticTokenColors),
    ...theme.tokenColors.flatMap((t) => Object.entries(t.settings)),
  ];
  for (const [key, value] of values) {
    if (typeof value !== 'string' || !value.startsWith('#')) continue;
    if (!/^#([0-9A-Fa-f]{3,4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(value)) {
      throw new Error(`${variant.slug}: invalid colour ${key} = ${value}`);
    }
  }

  const dest = path.join(OUT, `${variant.slug}-color-theme.json`);
  fs.writeFileSync(dest, out);
  return {
    dest,
    colors: Object.keys(theme.colors).length,
    tokens: theme.tokenColors.length,
    semanticCount: Object.keys(theme.semanticTokenColors).length,
  };
}

fs.mkdirSync(OUT, { recursive: true });
for (const variant of VARIANTS) {
  const { dest, colors, tokens, semanticCount } = build(variant);
  console.log(
    `${variant.label.padEnd(36)} ${colors} colours, ${tokens} token rules, ${semanticCount} semantic  →  themes/${path.basename(dest)}`
  );
}

module.exports = { VARIANTS };
