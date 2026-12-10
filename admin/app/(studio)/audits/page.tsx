import Surfaces from "@/components/Surfaces";
import { getPaidRuns, listAudits } from "@/lib/audits";
import { auditsSurface } from "@/lib/surfaces";

export const metadata = { title: "Audits · Pebble Studio" };

export default async function Audits() {
  return <Surfaces initial={auditsSurface(listAudits(), await getPaidRuns())} />;
}
