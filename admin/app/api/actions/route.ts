/* A2UI actions from Pebble Studio surfaces. Each action changes data (with
   the user's own session, so row-level security applies) and answers with
   A2UI messages: usually just an updateDataModel, so the screen updates in
   place. Phase 2 exposes the same operations as MCP tools. */
import { NextResponse } from "next/server";
import { currentUser, getItems, getLeads, getProducts, updateItem, updateLead, updateProduct, LEAD_STATUSES, STATUSES, type ItemStatus, type LeadStatus, type Product } from "@/lib/data";
import { cleanUrl, EMAIL_THEMES, getRun, listRuns, queueAudit, requestSend, requestTestEmail, runnerStatus } from "@/lib/audits";
import { auditEditor, auditsData, itemEditor, leadEditor, leadsData, LEAD_VIEWS, productEditor, productsData, remove, scheduleData, updateData, VIEWS, type LeadView, type View } from "@/lib/surfaces";

type Action = { name?: string; context?: Record<string, unknown> };
const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

export async function POST(req: Request) {
  if (!(await currentUser())) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const action = (await req.json().catch(() => ({}))) as Action;
  const c = action.context ?? {};
  try {
    switch (action.name) {
      case "set_view": {
        const view = (VIEWS as readonly string[]).includes(str(c.view)) ? (str(c.view) as View) : "Next two weeks";
        return NextResponse.json({ messages: [updateData("schedule", scheduleData(await getItems(), view))] });
      }
      case "open_item": {
        const item = (await getItems()).find((i) => i.id === str(c.id));
        if (!item) return NextResponse.json({ error: "Item not found" }, { status: 404 });
        return NextResponse.json({ messages: itemEditor(item) });
      }
      case "save_item": {
        const status = str(c.status) as ItemStatus;
        const date = str(c.date);
        await updateItem(str(c.id), {
          title: str(c.title).trim() || undefined,
          status: STATUSES.includes(status) ? status : undefined,
          scheduled_for: date ? (isDate(date) ? date : undefined) : null,
        });
        const view = (VIEWS as readonly string[]).includes(str(c.view)) ? (str(c.view) as View) : undefined;
        return NextResponse.json({
          messages: [updateData("schedule", scheduleData(await getItems(), view ?? "Next two weeks")), remove("editor")],
          keepView: true,
        });
      }
      case "close_editor":
        return NextResponse.json({ messages: [remove("editor")] });
      case "open_product": {
        const p = (await getProducts()).find((x) => x.slug === str(c.slug));
        if (!p) return NextResponse.json({ error: "Product not found" }, { status: 404 });
        return NextResponse.json({ messages: productEditor(p) });
      }
      case "save_product": {
        const price = Number(str(c.price).replace(/[^0-9.]/g, ""));
        const status = str(c.status) as Product["status"];
        const launch = str(c.launch);
        const checkout = str(c.checkout).trim();
        if (checkout && !/^https:\/\//.test(checkout)) return NextResponse.json({ error: "The checkout link must start with https://" }, { status: 400 });
        await updateProduct(str(c.slug), {
          price: Number.isFinite(price) ? price : undefined,
          status: ["draft", "coming soon", "on sale"].includes(status) ? status : undefined,
          checkout_url: checkout || null,
          launch_date: launch && isDate(launch) ? launch : null,
          launch_channel: str(c.channel) || null,
        });
        return NextResponse.json({ messages: [updateData("products", productsData(await getProducts())), remove("editor")] });
      }
      case "set_lead_view": {
        const view = (LEAD_VIEWS as readonly string[]).includes(str(c.view)) ? (str(c.view) as LeadView) : "Open";
        return NextResponse.json({ messages: [updateData("leads", leadsData(await getLeads(), view))] });
      }
      case "open_lead": {
        const lead = (await getLeads()).find((l) => l.id === str(c.id));
        if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
        return NextResponse.json({ messages: leadEditor(lead) });
      }
      case "save_lead": {
        const status = str(c.status) as LeadStatus;
        await updateLead(str(c.id), {
          status: (LEAD_STATUSES as readonly string[]).includes(status) ? status : undefined,
          notes: str(c.notes).trim() || null,
        });
        const view = (LEAD_VIEWS as readonly string[]).includes(str(c.view)) ? (str(c.view) as LeadView) : "Open";
        return NextResponse.json({ messages: [updateData("leads", leadsData(await getLeads(), view)), remove("editor")] });
      }
      case "run_audit": {
        let url: URL;
        try { url = cleanUrl(str(c.url)); } catch (e) { return NextResponse.json({ error: (e as Error).message || "Give a website address, like example.com" }, { status: 400 }); }
        await queueAudit(url);
        return NextResponse.json({ messages: [updateData("audits", auditsData(await listRuns(), await runnerStatus()))] });
      }
      case "refresh_audits":
        return NextResponse.json({ messages: [updateData("audits", auditsData(await listRuns(), await runnerStatus()))] });
      case "open_audit": {
        const r = await getRun(str(c.id));
        if (!r) return NextResponse.json({ error: "Audit not found" }, { status: 404 });
        return NextResponse.json({ messages: auditEditor(r) });
      }
      case "send_audit": {
        await requestSend(str(c.id), str(c.to).trim(), str(c.theme));
        return NextResponse.json({ messages: [updateData("audits", auditsData(await listRuns(), await runnerStatus())), remove("editor")] });
      }
      case "set_email_theme": {
        const theme = (EMAIL_THEMES as readonly string[]).includes(str(c.theme)) ? str(c.theme) : "ink";
        return NextResponse.json({ messages: [
          { version: "1.0", updateDataModel: { surfaceId: "audits", path: "/preview", value: `/api/audits/email-preview?theme=${theme}` } },
        ] });
      }
      case "send_test_email": {
        await requestTestEmail(str(c.to).trim(), str(c.theme));
        return NextResponse.json({ messages: [
          { version: "1.0", updateDataModel: { surfaceId: "audits", path: "/note", value: `Test email (${str(c.theme) || "ink"}) queued for ${str(c.to).trim()}. It goes out within about 10 seconds while the runner is online.` } },
        ] });
      }
      default:
        return NextResponse.json({ error: `Unknown action: ${str(action.name)}` }, { status: 400 });
    }
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
