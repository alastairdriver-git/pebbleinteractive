// Design a synthetic ElevenLabs voice from a description (for fictional
// characters, never to imitate a real person).
//
//   node tools/voice-design.mjs previews <name> "<description>" "<sample text>"
//       → ../../docs/characters/voices/<name>-<n>.mp3 and <name>-previews.json
//   node tools/voice-design.mjs save <name> <generated_voice_id> "<description>"
//       → saves that preview to the ElevenLabs voice library, prints voice_id
//
// Needs ELEVENLABS_API_KEY in video/.env. Each previews call uses credits.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "..", "..", "docs", "characters", "voices");
const env = await readFile(join(root, ".env"), "utf8").catch(() => "");
const key = env.match(/^ELEVENLABS_API_KEY=(.+)$/m)?.[1]?.trim();
if (!key) { console.error("voice-design: ELEVENLABS_API_KEY is empty in video/.env"); process.exit(1); }
const API = "https://api.elevenlabs.io/v1";
const [cmd, name, a, b] = process.argv.slice(2);

async function post(path, body) {
  const r = await fetch(API + path, { method: "POST", headers: { "xi-api-key": key, "content-type": "application/json" }, body: JSON.stringify(body) });
  const text = await r.text();
  if (!r.ok) throw new Error(`${path} ${r.status}: ${text.slice(0, 400)}`);
  return JSON.parse(text);
}

if (cmd === "previews") {
  const description = a, text = b;
  let j;
  try {
    j = await post("/text-to-voice/design", { voice_description: description, text, model_id: "eleven_multilingual_ttv_v2" });
  } catch (e) {
    console.error(`voice-design: design endpoint failed (${e.message}); trying create-previews`);
    j = await post("/text-to-voice/create-previews", { voice_description: description, text });
  }
  await mkdir(outDir, { recursive: true });
  const previews = j.previews ?? [];
  const meta = [];
  for (const [i, p] of previews.entries()) {
    const file = join(outDir, `${name}-${i + 1}.mp3`);
    await writeFile(file, Buffer.from(p.audio_base_64, "base64"));
    meta.push({ file: `${name}-${i + 1}.mp3`, generated_voice_id: p.generated_voice_id, duration_secs: p.duration_secs });
    console.log(`voice-design: ${file}`);
  }
  await writeFile(join(outDir, `${name}-previews.json`), JSON.stringify({ description, text, previews: meta }, null, 2));
  console.log(`voice-design: ${previews.length} preview(s)`);
} else if (cmd === "save") {
  const generatedId = a, description = b ?? "";
  let j;
  try {
    j = await post("/text-to-voice", { voice_name: name, voice_description: description, generated_voice_id: generatedId });
  } catch (e) {
    console.error(`voice-design: text-to-voice failed (${e.message}); trying create-voice-from-preview`);
    j = await post("/text-to-voice/create-voice-from-preview", { voice_name: name, voice_description: description, generated_voice_id: generatedId });
  }
  console.log(`voice-design: saved "${name}" as voice_id ${j.voice_id}`);
} else {
  console.error('Usage: node tools/voice-design.mjs previews <name> "<description>" "<text>" | save <name> <generated_voice_id> "<description>"');
  process.exit(1);
}
