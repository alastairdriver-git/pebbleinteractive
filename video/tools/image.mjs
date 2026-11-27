// Generate character and thumbnail images with Gemini (Nano Banana).
//
//   node tools/image.mjs [prompts.json] [--only a,b] [--force] [--dry-run]
//                        [--model <id>] [--list-models] [--out <dir>]
//
// Defaults: prompts from ../../docs/characters/prompts.json, images to
// ../../docs/characters/img/<id>.png. Needs GEMINI_API_KEY in video/.env
// (git-ignored). Prompts with `ref` send that earlier image as a reference,
// so a character stays consistent: generate the turnarounds first.
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const has = (name) => args.includes(name);
const positional = args.filter((a, i) => !a.startsWith("--") && !["--only", "--model", "--out"].includes(args[i - 1]));

const promptsFile = resolve(positional[0] ?? join(root, "..", "..", "docs", "characters", "prompts.json"));
const outDir = resolve(opt("--out") ?? join(dirname(promptsFile), "img"));
const model = opt("--model") ?? process.env.GEMINI_IMAGE_MODEL ?? "gemini-3.1-flash-image";
const only = opt("--only")?.split(",");
const API = "https://generativelanguage.googleapis.com/v1beta";

// Read the key from video/.env without printing it.
async function key() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  try {
    const env = await readFile(join(root, ".env"), "utf8");
    return env.match(/^GEMINI_API_KEY=(.+)$/m)?.[1]?.trim() || "";
  } catch { return ""; }
}
const exists = (p) => access(p).then(() => true, () => false);

const apiKey = await key();
if (has("--list-models")) {
  if (!apiKey) { console.error("image: GEMINI_API_KEY is empty in video/.env"); process.exit(1); }
  const r = await fetch(`${API}/models?pageSize=200`, { headers: { "x-goog-api-key": apiKey } });
  const j = await r.json();
  for (const m of j.models ?? []) if (/image/i.test(m.name)) console.log(m.name.replace("models/", ""), "-", m.displayName ?? "");
  process.exit(0);
}

const spec = JSON.parse(await readFile(promptsFile, "utf8"));
const items = spec.images.filter((x) => !only || only.includes(x.id));
if (!items.length) { console.error("image: nothing to generate"); process.exit(1); }
await mkdir(outDir, { recursive: true });

let made = 0;
for (const item of items) {
  const file = join(outDir, `${item.id}.png`);
  if (!has("--force") && (await exists(file))) { console.log(`image: ${item.id} exists, skipping (--force to redo)`); continue; }

  // Edits change only what the prompt says, so they skip the house style.
  const parts = [{ text: item.edit ? item.prompt : `${spec.style}\n\n${item.prompt}` }];
  // `ref` is one id or a list: each earlier image goes in as a reference, in order.
  const refs = [].concat(item.ref ?? []);
  const missing = [];
  for (const ref of refs.reverse()) {
    const refFile = join(outDir, `${ref}.png`);
    if (!(await exists(refFile))) { missing.push(ref); continue; }
    parts.unshift({ inlineData: { mimeType: "image/png", data: (await readFile(refFile)).toString("base64") } });
  }
  if (missing.length) { console.error(`image: ${item.id} needs ${missing.join(", ")} first; skipping`); continue; }
  const body = {
    contents: [{ role: "user", parts }],
    generationConfig: { responseModalities: ["IMAGE"], imageConfig: { ...(item.aspect ? { aspectRatio: item.aspect } : {}), ...(item.size ? { imageSize: item.size } : {}) } }, // size: "1K" | "2K" | "4K" (Pro models)
  };

  if (has("--dry-run") || !apiKey) {
    console.log(`image: [dry run] ${item.id} → ${file} (${model}, ${item.aspect ?? "default"}${item.ref ? `, ref ${[].concat(item.ref).join("+")}` : ""}, ${parts[parts.length - 1].text.length} chars)`);
    continue;
  }

  const r = await fetch(`${API}/models/${model}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    const text = await r.text();
    console.error(`image: ${item.id} failed (${r.status}): ${text.slice(0, 400)}`);
    if (r.status === 404) console.error("image: try --list-models, then --model <id>");
    continue;
  }
  const j = await r.json();
  const out = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData || p.inline_data);
  const data = out?.inlineData?.data ?? out?.inline_data?.data;
  if (!data) { console.error(`image: ${item.id} returned no image: ${JSON.stringify(j).slice(0, 300)}`); continue; }
  await writeFile(file, Buffer.from(data, "base64"));
  console.log(`image: ${item.id} → ${file}`);
  made++;
}
if (!apiKey) console.log("image: GEMINI_API_KEY is empty in video/.env, so this was a dry run");
console.log(`image: ${made} image(s) written`);
