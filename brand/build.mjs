// Builds dist/tokens.css and dist/tokens.js from:
//   tokens.json             primitives (named for what they look like), colourways, type, shape
//   semantic/<mode>.json    semantic colour tokens (named for what they do), one file per mode:
//                           light, dark, light-contrast, dark-contrast. Same names in every file.
// Every text/background pair is contrast-checked per mode; the build fails below WCAG AA.
import { readFile, writeFile, mkdir } from "node:fs/promises";
const load = async (p) => JSON.parse(await readFile(new URL(p, import.meta.url), "utf8"));
const t = await load("./tokens.json");
const MODES = ["light", "dark", "light-contrast", "dark-contrast"];
const semantic = Object.fromEntries(await Promise.all(MODES.map(async (m) => [m, await load(`./semantic/${m}.json`)])));

const resolve = (v) => (typeof v === "string" ? v.replace(/\{([^}]+)\}/g, (_, path) => {
  const node = path.split(".").reduce((o, k) => o?.[k], t);
  if (!node) throw new Error(`Unknown token reference {${path}}`);
  return resolve(node.$value);
}) : v);

const color = Object.fromEntries(Object.entries(t.color).map(([k, v]) => [k, v.$value]));
const colourways = Object.fromEntries(
  Object.entries(t.colourway).filter(([k]) => !k.startsWith("$")).map(([name, roles]) => [name, Object.fromEntries(Object.entries(roles).map(([r, v]) => [r, resolve(v)]))]),
);
const font = { family: t.font.family.$value, headingWidth: t.font["heading-width"].$value, headingWeight: t.font["heading-weight"].$value, headingTracking: t.font["heading-tracking"].$value };

/** Flatten a semantic tree to { "surface-page": "oklch(...)" }. */
function flatten(node, prefix = [], out = {}) {
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith("$")) continue;
    if (v && typeof v === "object" && "$value" in v) out[[...prefix, k].join("-")] = resolve(v.$value);
    else if (v && typeof v === "object") flatten(v, [...prefix, k], out);
  }
  return out;
}
const modes = Object.fromEntries(MODES.map((m) => [m, flatten(semantic[m].color)]));
const names = Object.keys(modes.light);
for (const m of MODES) {
  const missing = names.filter((n) => !(n in modes[m])), extra = Object.keys(modes[m]).filter((n) => !(n in modes.light));
  if (missing.length || extra.length) throw new Error(`semantic/${m}.json must have exactly the same names as light.json (missing: ${missing}; extra: ${extra})`);
}

/* ── Contrast check (OKLCH -> linear sRGB -> WCAG relative luminance) ── */
function oklchToLinear(str) {
  const m = str.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  if (!m) throw new Error(`Not an oklch() colour: ${str}`);
  const [L, C, H] = m.slice(1).map(Number);
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  return [clamp(4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s), clamp(-1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s), clamp(-0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s)];
}
const lum = (c) => { const [r, g, b] = oklchToLinear(c); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const PAIRS = [
  ["text-default", ["surface-page", "surface-raised", "surface-muted"], 4.5],
  ["text-subtle", ["surface-page", "surface-raised", "surface-muted"], 4.5],
  ["accent-text", ["surface-page", "surface-raised"], 4.5],
  ["text-on-inverse", ["surface-inverse"], 4.5],
  ["accent-on-inverse", ["surface-inverse"], 4.5],
  ["text-on-action", ["action-primary"], 4.5],
  ["accent-on-accent", ["accent-text"], 4.5],
  ["highlight-on-fill", ["highlight-fill"], 4.5],
  ["highlight-on-soft", ["highlight-soft"], 4.5],
  ["highlight-on-soft-subtle", ["highlight-soft"], 4.5],
  ["highlight-on-soft-accent", ["highlight-soft"], 4.5],
  ["status-info-text", ["status-info-fill"], 4.5],
  ["status-success-text", ["status-success-fill"], 4.5],
  ["status-warning-text", ["status-warning-fill"], 4.5],
  ["border-control", ["surface-page", "surface-raised"], 3],
  ["focus-ring", ["surface-page", "surface-raised"], 3],
  ["action-primary", ["surface-page"], 3],
];
const report = [];
let failures = 0;
for (const m of MODES) for (const [fg, bgs, min] of PAIRS) for (const bg of bgs) {
  const r = ratio(modes[m][fg], modes[m][bg]);
  if (r < min) failures++;
  report.push(`${r < min ? "FAIL" : "ok  "} ${m.padEnd(14)} ${fg} on ${bg}: ${r.toFixed(2)} (needs ${min})`);
}
if (process.argv.includes("--report")) console.log(report.join("\n"));
if (failures) { console.error(report.filter((l) => l.startsWith("FAIL")).join("\n")); throw new Error(`${failures} contrast failures`); }

/* ── CSS ── */
const triplet = (v) => v.match(/oklch\(\s*([^)/]+)/)[1].trim();
const block = (m) => Object.entries(modes[m]).map(([n, v]) => `  --pb-${n}: ${v};\n  --pb-${n}-lch: ${triplet(v)};`).join("\n");

let css = "/* Generated from tokens.json and semantic/*.json by build.mjs. Do not edit. */\n:root {\n";
for (const [k, v] of Object.entries(color)) css += `  --pb-${k}: ${v};\n`;
css += `  --pb-font: ${font.family};\n  --pb-heading-width: ${font.headingWidth};\n  --pb-heading-weight: ${font.headingWeight};\n  --pb-heading-tracking: ${font.headingTracking};\n`;
css += `  --pb-radius: ${t.radius.base.$value};\n}\n\n`;
css += `/* Semantic colour, light (default). Components use only these (or theme variables mapped to them). */\n:root {\n${block("light")}\n}\n`;
css += `/* Dark: follows the system setting unless data-mode="light" is set; data-mode="dark" forces it. */\n@media (prefers-color-scheme: dark) {\n  :root:not([data-mode="light"]) {\n${block("dark").replace(/^/gm, "  ")}\n  }\n}\n:root[data-mode="dark"] {\n${block("dark")}\n}\n`;
css += `/* More contrast (prefers-contrast: more). */\n@media (prefers-contrast: more) {\n  :root {\n${block("light-contrast").replace(/^/gm, "  ")}\n  }\n}\n`;
css += `@media (prefers-contrast: more) and (prefers-color-scheme: dark) {\n  :root:not([data-mode="light"]) {\n${block("dark-contrast").replace(/^/gm, "  ")}\n  }\n}\n@media (prefers-contrast: more) {\n  :root[data-mode="dark"] {\n${block("dark-contrast").replace(/^/gm, "  ")}\n  }\n}\n\n`;
css += "/* Colourways: set on any container; children read --cw-* */\n";
for (const [name, roles] of Object.entries(colourways)) {
  css += `.cw-${name} {\n` + Object.entries(roles).map(([r, v]) => `  --cw-${r}: ${v};`).join("\n") + "\n  background: var(--cw-ground);\n  color: var(--cw-text);\n}\n";
}

await mkdir(new URL("./dist/", import.meta.url), { recursive: true });
await writeFile(new URL("./dist/tokens.css", import.meta.url), css);
await writeFile(new URL("./dist/tokens.js", import.meta.url), `// Generated from tokens.json and semantic/*.json. Do not edit.\nexport const color = ${JSON.stringify(color, null, 2)};\nexport const semantic = ${JSON.stringify(modes, null, 2)};\nexport const colourways = ${JSON.stringify(colourways, null, 2)};\nexport const font = ${JSON.stringify(font, null, 2)};\n`);
console.log(`brand: ${Object.keys(color).length} primitives, ${names.length} semantic tokens x ${MODES.length} modes, ${report.length} contrast pairs checked, ${Object.keys(colourways).length} colourways`);
