import Surfaces from "@/components/Surfaces";
import { listRuns, runnerStatus } from "@/lib/audits";
import { auditsSurface } from "@/lib/surfaces";

export const metadata = { title: "Audits · Pebble Studio" };

export default async function Audits() {
  return <Surfaces initial={auditsSurface(await listRuns(), await runnerStatus())} />;
}
