/* The A2UI catalogue at its own id, generated from the live catalogue. */
import { catalogJson } from "@pebble/a2ui/catalog-json";

export async function GET() {
  return new Response(JSON.stringify(catalogJson(), null, 2), { headers: { "Content-Type": "application/json; charset=utf-8" } });
}
