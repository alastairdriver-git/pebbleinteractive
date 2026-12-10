/* Website audits from Pebble Studio.
   Studio runs on Ali's Mac, so it starts the private audit runner
   (~/Development/pebbleinteractive/audit-runner) as a local process. Each
   audit gets its own folder in the runner's out/studio/, with a meta.json
   that Studio keeps up to date. Nothing is emailed unless Ali sends it.
   Paid orders come from Supabase (audit_runs). */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createClient } from "./supabase";
import { isDemo } from "./data";

export const RUNNER = process.env.AUDIT_RUNNER_DIR || join(homedir(), "Development/pebbleinteractive/audit-runner");
const ROOT = join(RUNNER, "out", "studio");
const ID = /^[a-z0-9.-]+-\d{8}-\d{6}$/;

export type Audit = {
  id: string; url: string; host: string; status: "running" | "done" | "failed";
  started_at: string; finished_at?: string; score?: number; band?: string; pages?: number;
  fixes?: string[]; model?: string; error?: string; sent_to?: string[]; cost_usd?: number;
};

export const EMAIL_THEMES = ["ink", "pink", "mint", "light"] as const;

/* Claude prices per million tokens (input, output), from
   docs/audit-running-costs.md. Crawling and scoring run locally and cost nothing. */
const RATES: [RegExp, number, number][] = [[/opus/, 4, 20], [/sonnet/, 2, 10], [/haiku/, 0.1, 0.5]];
type Usage = { input_tokens?: number; output_tokens?: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number };
function costUsd(model: string | undefined, usage: Usage | null) {
  if (!model || model === "template" || !usage) return 0;
  const r = RATES.find(([re]) => re.test(model)) ?? RATES[0];
  const input = (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) * 1.25 + (usage.cache_read_input_tokens ?? 0) * 0.05;
  return (input * r[1] + (usage.output_tokens ?? 0) * r[2]) / 1e6;
}
export type PaidRun = { id: string; url: string; email: string; status: string; score: number | null; created_at: string; error: string | null };

const metaPath = (id: string) => join(ROOT, id, "meta.json");
const readMeta = (id: string): Audit | null => { try { return JSON.parse(readFileSync(metaPath(id), "utf8")); } catch { return null; } };
const writeMeta = (a: Audit) => writeFileSync(metaPath(a.id), JSON.stringify(a, null, 2));

export function runnerReady() {
  return existsSync(join(RUNNER, "src", "run.mjs")) && existsSync(join(RUNNER, "node_modules"));
}

export function listAudits(): Audit[] {
  if (!existsSync(ROOT)) return [];
  return readdirSync(ROOT).filter((d) => ID.test(d)).map(readMeta).filter((a): a is Audit => !!a)
    .sort((a, b) => b.started_at.localeCompare(a.started_at));
}

export function getAudit(id: string) { return ID.test(id) ? readMeta(id) : null; }

export function pdfPath(id: string) {
  if (!ID.test(id)) return null;
  const dir = join(ROOT, id);
  const f = existsSync(dir) ? readdirSync(dir).find((x) => x.endsWith(".pdf")) : undefined;
  return f ? { path: join(dir, f), name: f } : null;
}

/** Normalise and check a public website address. */
export function cleanUrl(raw: string): URL {
  let s = raw.trim();
  if (s && !/^https?:\/\//i.test(s)) s = `https://${s}`;
  const u = new URL(s);
  if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".") || /^(localhost|127\.|10\.|192\.168\.|169\.254\.)/.test(u.hostname)) throw new Error("Give a public website address, like example.com");
  return u;
}

export function startAudit(url: URL): Audit {
  if (!runnerReady()) throw new Error(`The audit runner isn't set up at ${RUNNER}. Run npm install there.`);
  const host = url.hostname.replace(/^www\./, "");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
  const id = `${host.replace(/[^a-z0-9.-]/gi, "-").toLowerCase()}-${stamp}`;
  mkdirSync(join(ROOT, id), { recursive: true });
  const audit: Audit = { id, url: url.href, host, status: "running", started_at: new Date().toISOString() };
  writeMeta(audit);

  const child = spawn(process.execPath, ["src/run.mjs", "--url", url.href, "--out", join("out", "studio", id)], { cwd: RUNNER, stdio: ["ignore", "ignore", "pipe"] });
  let stderr = "";
  child.stderr.on("data", (d) => { stderr = (stderr + d).slice(-4000); });
  child.on("close", (code) => {
    const a = readMeta(id) ?? audit;
    const json = readdirSync(join(ROOT, id)).find((f) => f.endsWith(".json") && f !== "meta.json");
    if (code === 0 && json) {
      const { analysis, words } = JSON.parse(readFileSync(join(ROOT, id, json), "utf8"));
      Object.assign(a, {
        status: "done", finished_at: new Date().toISOString(), score: analysis.score.percent, band: analysis.score.band,
        pages: analysis.pagesChecked, fixes: (words.priorities ?? []).slice(0, 3).map((p: { title: string }) => p.title), model: words.model,
        cost_usd: costUsd(words.model, words.usage),
      });
    } else {
      Object.assign(a, { status: "failed", finished_at: new Date().toISOString(), error: stderr.trim().split("\n").slice(-3).join("\n") || `Runner exited with ${code}` });
    }
    writeMeta(a);
  });
  return audit;
}

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const themeArg = (t?: string) => ((EMAIL_THEMES as readonly string[]).includes(t ?? "") ? ["--theme", t as string] : []);

/** Run the audit runner with arguments; resolves with what it prints. */
function runner(args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["src/run.mjs", ...args], { cwd: RUNNER, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    child.stdout.on("data", (d) => { out += d; });
    child.stderr.on("data", (d) => { err += d; });
    child.on("close", (code) => code === 0 ? resolve(out)
      : reject(new Error(/RESEND_API_KEY/.test(err) ? "Sending needs RESEND_API_KEY in the audit runner's .env (see its README)" : err.trim().split("\n").pop() || "The runner failed")));
  });
}

export async function sendAudit(id: string, to: string, theme?: string) {
  const a = getAudit(id);
  if (!a || a.status !== "done") throw new Error("That report isn't ready yet");
  if (!isEmail(to)) throw new Error("Give a valid email address");
  await runner(["--send-report", join("out", "studio", id), "--send-to", to, ...themeArg(theme)]);
  a.sent_to = [...(a.sent_to ?? []), to];
  writeMeta(a);
}

/** A test email with sample data, to check delivery and styles. */
export async function sendTestEmail(to: string, theme?: string) {
  if (!isEmail(to)) throw new Error("Give a valid email address");
  await runner(["--test-email", "--send-to", to, ...themeArg(theme)]);
}

/** The email's HTML, for previewing in the browser. */
export function emailPreview(theme?: string, id?: string) {
  const report = id && ID.test(id) && getAudit(id)?.status === "done" ? ["--report", join("out", "studio", id)] : [];
  return runner(["--email-preview", ...themeArg(theme), ...report]);
}

export async function getPaidRuns(): Promise<PaidRun[]> {
  if (isDemo()) return [];
  const db = await createClient();
  const { data, error } = await db.from("audit_runs").select("id,url,email,status,score,created_at,error")
    .neq("status", "awaiting payment").order("created_at", { ascending: false }).limit(50);
  if (error) return [];
  return (data ?? []) as PaidRun[];
}
