import { currentUser } from "@/lib/data";
import { pdfUrl } from "@/lib/audits";

/* Redirects to a five-minute signed link for the PDF in private storage. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await currentUser())) return new Response("Not signed in", { status: 401 });
  const url = await pdfUrl((await params).id);
  if (!url) return new Response("Report not found", { status: 404 });
  return Response.redirect(url, 302);
}
