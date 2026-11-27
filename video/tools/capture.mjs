// Capture an interactive page as a short video: headless Chrome clicks through
// a list of selectors, screenshots each state, and ffmpeg crossfades them.
//
//   node tools/capture.mjs <url-or-html-file> --clicks "#a,#b,#c" [--size 1080x1350]
//        [--hold 1.6] [--fade 0.5] [--out assets/captures/name.mp4] [--wait 800] [--zoom 1.9]
//   node tools/capture.mjs --demo <article-slug> [same options]
//        → pulls the <!-- live-demo --> block out of the article into a
//          standalone page first (drafts don't render outside `astro dev`).
//
// Needs Google Chrome and ffmpeg. The MP4 can be used in a script as a
// `media` scene: src: /captures/<name>.mp4 (looked up in video/assets first).
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFile, writeFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpdir } from "node:os";

const exec = promisify(execFile);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const [W, H] = opt("--size", "1080x1350").split("x").map(Number);
const hold = Number(opt("--hold", "1.6"));
const fade = Number(opt("--fade", "0.5"));
const wait = Number(opt("--wait", "800"));
const zoom = Number(opt("--zoom", "1.9")); // demo pages: lay out narrower, then scale up to fill the frame
const clicks = (opt("--clicks", "") || "").split(",").filter(Boolean);
const work = await mkdtemp(join(tmpdir(), "capture-"));

// Source: a URL, a local HTML file, or an article's live demo.
let url;
const demo = opt("--demo");
if (demo) {
  const md = await readFile(join(root, "..", "site", "src", "content", "articles", `${demo}.md`), "utf8");
  const block = md.match(/<!-- live-demo -->([\s\S]*?)<!-- \/live-demo -->/)?.[1];
  if (!block) { console.error(`capture: no live-demo block in ${demo}.md`); process.exit(1); }
  const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,200..900&display=swap">
<style>html,body{margin:0;height:100%;background:#f5f3ef;font-family:"Mona Sans",system-ui,sans-serif}
body{display:grid;place-items:center} .frame{width:${Math.round((W * 0.9) / zoom)}px;zoom:${zoom}}
:focus{outline:none!important}</style></head><body><div class="frame">${block}</div></body></html>`;
  const file = join(work, "demo.html");
  await writeFile(file, html);
  url = pathToFileURL(file).href;
} else {
  const src = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
  if (!src) { console.error("Usage: node tools/capture.mjs <url|file> --clicks ... | --demo <slug>"); process.exit(1); }
  url = /^https?:|^file:/.test(src) ? src : pathToFileURL(resolve(src)).href;
}
const name = opt("--out") ? null : (demo ?? "capture");
const out = resolve(opt("--out", join(root, "assets", "captures", `${name}.mp4`)));

// Start Chrome with the DevTools protocol on a free port.
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${port}`,
  `--window-size=${W},${H}`, "--force-device-scale-factor=1", `--user-data-dir=${join(work, "profile")}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page"); } catch {}
}
if (!target) { chrome.kill(); console.error("capture: Chrome didn't start"); process.exit(1); }

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send("Page.enable");
await send("Page.navigate", { url });
await sleep(2500); // fonts and layout

const frames = [];
const shoot = async () => {
  const r = await send("Page.captureScreenshot", { format: "png" });
  const f = join(work, `f${frames.length}.png`);
  await writeFile(f, Buffer.from(r.result.data, "base64"));
  frames.push(f);
};
if (!clicks.length) await shoot();
for (const sel of clicks) {
  const r = await send("Runtime.evaluate", { expression: `(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return false; el.click(); el.blur?.(); return true; })()`, returnByValue: true });
  if (!r.result?.result?.value) console.error(`capture: selector not found: ${sel}`);
  await sleep(wait); // let transitions finish
  await shoot();
}
ws.close(); chrome.kill();

// Stitch: each frame holds, with crossfades between them.
await mkdir(dirname(out), { recursive: true });
const inputs = frames.flatMap((f) => ["-loop", "1", "-t", String(hold + fade), "-i", f]);
let filter = "", last = "[0:v]";
for (let i = 1; i < frames.length; i++) {
  const offset = (hold + fade) * i - fade * i;
  filter += `${last}[${i}:v]xfade=transition=fade:duration=${fade}:offset=${offset.toFixed(2)}[v${i}];`;
  last = `[v${i}]`;
}
const map = frames.length > 1 ? ["-filter_complex", filter.slice(0, -1), "-map", last] : [];
await exec("ffmpeg", ["-y", "-v", "error", ...inputs, ...map, "-r", "30", "-pix_fmt", "yuv420p", "-c:v", "libx264", "-crf", "20", "-movflags", "+faststart", out]);
await rm(work, { recursive: true, force: true });
console.log(`capture: ${frames.length} state(s) → ${out}`);
