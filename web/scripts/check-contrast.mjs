#!/usr/bin/env node
/**
 * Contrast gate for the token layer.
 * Parses src/app/tokens.css, resolves the var() chains for both themes and
 * asserts WCAG AA on the pairs that actually carry text.
 *
 * Usage: npm run check:contrast
 * Exits 1 on any failure so it can gate CI.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'src/app/tokens.css'), 'utf8');

/* ---------- parse ---------- */
function block(selectorStart) {
  const i = css.indexOf(selectorStart);
  if (i === -1) return {};
  const open = css.indexOf('{', i);
  const close = css.indexOf('\n}', open);
  const body = css.slice(open + 1, close);
  const out = {};
  for (const m of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

const light = { ...block(':root {'), ...block(":root {\n  color-scheme: light;") };
const dark = { ...light, ...block(":root[data-theme='dark'] {") };

function resolve(tokens, value, seen = 0) {
  if (seen > 8) throw new Error('var() cycle');
  const m = value.match(/^var\(--([\w-]+)\)$/);
  if (!m) return value;
  return resolve(tokens, tokens[m[1]], seen + 1);
}

/* ---------- colour maths ---------- */
function oklchToRgb([L, C, H]) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return lin.map((v) => {
    const x = Math.min(Math.max(v, 0), 1);
    return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
  });
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function parseColor(raw) {
  const s = raw.trim();
  const oklch = s.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  if (oklch) return oklchToRgb([+oklch[1], +oklch[2], +oklch[3]]);
  const hex = s.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
  }
  throw new Error(`unsupported colour: ${raw}`);
}

function contrast(a, b) {
  const la = luminance(parseColor(a));
  const lb = luminance(parseColor(b));
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/* ---------- the pairs that carry meaning ---------- */
const PAIRS = [
  ['ink', 'paper', 4.5],
  ['ink', 'card', 4.5],
  ['ink-soft', 'paper', 4.5],
  ['ink-mute', 'paper', 4.5],
  ['ink-mute', 'card', 4.5],
  ['brand-deep', 'paper', 4.5],
  ['brand', 'card', 4.5],
  ['covered-ink', 'covered-bg', 4.5],
  ['excluded-ink', 'excluded-bg', 4.5],
  ['conditional-ink', 'conditional-bg', 4.5],
  ['neutral-ink', 'neutral-bg', 4.5],
  ['covered-ink', 'paper', 4.5],
  ['excluded-ink', 'paper', 4.5],
  ['conditional-ink', 'paper', 4.5],
  ['ink', 'brand-tint', 4.5],
  ['ink', 'paper-deep', 4.5],
  ['ink-soft', 'paper-deep', 4.5],
  ['ink-mute', 'paper-deep', 4.5],
  ['ink-soft', 'neutral-bg', 4.5],
  ['focus', 'paper', 3], // non-text UI, AA large/graphics
  ['hairline-strong', 'paper', 1], // informational only
];

let failures = 0;
for (const [theme, tokens] of [
  ['light', light],
  ['dark', dark],
]) {
  console.log(`\n  ${theme}`);
  for (const [fg, bg, min] of PAIRS) {
    const a = resolve(tokens, `var(--${fg})`);
    const b = resolve(tokens, `var(--${bg})`);
    const ratio = contrast(a, b);
    const ok = ratio >= min;
    if (!ok) failures++;
    console.log(
      `  ${ok ? '✓' : '✗'} ${fg.padEnd(18)} on ${bg.padEnd(16)} ${ratio.toFixed(2).padStart(5)}  (min ${min})`,
    );
  }
}

console.log(
  failures === 0
    ? '\n  All contrast pairs pass.\n'
    : `\n  ${failures} pair(s) below threshold.\n`,
);
process.exit(failures === 0 ? 0 : 1);
