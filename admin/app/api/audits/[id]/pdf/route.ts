import { readFileSync } from "node:fs";
import { currentUser } from "@/lib/data";
import { pdfPath } from "@/lib/audits";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await currentUser())) return new Response("Not signed in", { status: 401 });
  const f = pdfPath((await params).id);
  if (!f) return new Response("Report not found", { status: 404 });
  return new Response(readFileSync(f.path), {
    headers: { "content-type": "application/pdf", "content-disposition": `inline; filename="${f.name}"` },
  });
}
