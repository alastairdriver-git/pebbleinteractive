/* Website audits in Pebble Studio.
   Studio never runs an audit itself. It adds a row to audit_runs in
   Supabase, and the audit runner (an always-on container) picks it up,
   crawls the site, stores the PDF and email previews in the private
   audit-reports bucket, and sends any emails Studio asks for. Paid orders
   arrive in the same table from the Polar webhook and are emailed to the
   customer automatically. */
import { createClient } from "./supabase";
import { isDemo } from "./data";

export const EMAIL_THEMES = ["ink", "pink", "mint", "light"] as const;
export type EmailTheme = (typeof EMAIL_THEMES)[number];
const BUCKET = "audit-reports";

export type Run = {
  id: string; created_at: string; source: "paid" | "studio" | "test"; status: string; url: string; email: string | null;
  score: number | null; band: string | null; pages: number | null; fixes: string[] | null; model: string | null;
  cost_usd: number | null; error: string | null; report_path: string | null;
  send_to: string | null; send_theme: EmailTheme; send_status: string | null; sent_to: string[]; send_error: string | null;
  started_at: string | null; finished_at: string | null;
};
export type RunnerStatus = { online: boolean; lastSeen: string | null; model: boolean; email: boolean };

const COLS = "id,created_at,source,status,url,email,score,band,pages,fixes,model,cost_usd,error,report_path,send_to,send_theme,send_status,sent_to,send_error,started_at,finished_at";
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const theme = (t?: string): EmailTheme => ((EMAIL_THEMES as readonly string[]).includes(t ?? "") ? (t as EmailTheme) : "ink");

export async function listRuns(): Promise<Run[]> {
  if (isDemo()) return [];
  const db = await createClient();
  const { data, error } = await db.from("audit_runs").select(COLS).in("source", ["paid", "studio"])
    .neq("status", "awaiting payment").order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error(error.message);
  return (data ?? []) as Run[];
}

export async function getRun(id: string): Promise<Run | null> {
  if (isDemo() || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const db = await createClient();
  const { data } = await db.from("audit_runs").select(COLS).eq("id", id).maybeSingle();
  return (data as Run) ?? null;
}

/** Normalise and check a public website address. */
export function cleanUrl(raw: string): URL {
  let s = raw.trim();
  if (!s) throw new Error("Enter a website, like example.com");
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  const u = new URL(s);
  if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".") || /^(localhost|127\.|10\.|192\.168\.|169\.254\.)/.test(u.hostname)) throw new Error("Give a public website address, like example.com");
  return u;
}

export async function queueAudit(url: URL) {
  const db = await createClient();
  const { error } = await db.from("audit_runs").insert({ source: "studio", status: "queued", url: url.href });
  if (error) throw new Error(error.message);
}

export async function requestSend(id: string, to: string, t?: string) {
  const run = await getRun(id);
  if (!run || !run.report_path) throw new Error("That report isn't ready yet");
  if (!isEmail(to)) throw new Error("Give a valid email address");
  const db = await createClient();
  const { error } = await db.from("audit_runs").update({ send_to: to, send_theme: theme(t), send_status: "requested", send_error: null, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function requestTestEmail(to: string, t?: string) {
  if (!isEmail(to)) throw new Error("Give a valid email address");
  const db = await createClient();
  const { error } = await db.from("audit_runs").insert({ source: "test", status: "done", url: "https://www.pebbleinteractive.com/", send_to: to, send_theme: theme(t), send_status: "requested" });
  if (error) throw new Error(error.message);
}

/** A short-lived link to the PDF in private storage. */
export async function pdfUrl(id: string) {
  const run = await getRun(id);
  if (!run?.report_path) return null;
  const db = await createClient();
  const host = new URL(run.url).hostname.replace(/^www\./, "");
  const { data } = await db.storage.from(BUCKET).createSignedUrl(run.report_path, 300, { download: `design-system-health-audit-${host}.pdf` });
  return data?.signedUrl ?? null;
}

/** The email's HTML in a style: a run's own, or the sample's. */
export async function emailPreview(t?: string, id?: string) {
  const db = await createClient();
  const path = id && /^[0-9a-f-]{36}$/.test(id) ? `${id}/email-${theme(t)}.html` : `_samples/email-${theme(t)}.html`;
  const { data, error } = await db.storage.from(BUCKET).download(path);
  if (error || !data) throw new Error("No preview yet. It appears once the audit runner has started.");
  return await data.text();
}

export async function runnerStatus(): Promise<RunnerStatus> {
  if (isDemo()) return { online: false, lastSeen: null, model: false, email: false };
  const db = await createClient();
  const { data } = await db.storage.from(BUCKET).download("_runner/heartbeat.json");
  if (!data) return { online: false, lastSeen: null, model: false, email: false };
  const beat = JSON.parse(await data.text());
  return { online: Date.now() - new Date(beat.at).getTime() < 3 * 60000, lastSeen: beat.at, model: !!beat.model, email: !!beat.email };
}
