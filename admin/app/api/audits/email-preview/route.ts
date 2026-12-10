import { currentUser } from "@/lib/data";
import { emailPreview } from "@/lib/audits";

export async function GET(req: Request) {
  if (!(await currentUser())) return new Response("Not signed in", { status: 401 });
  const q = new URL(req.url).searchParams;
  try {
    const html = await emailPreview(q.get("theme") ?? undefined, q.get("id") ?? undefined);
    return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
  } catch (e) {
    return new Response((e as Error).message, { status: 500 });
  }
}
