/* Pebble's design tokens in the DTCG format: primitives (named for what they
   look like) and semantic tokens (named for what they do) for every mode.
   Linked from /llms.txt so AI tools can use the real values. */
import primitives from "@pebble/brand/tokens.json";
import light from "@pebble/brand/semantic/light.json";
import dark from "@pebble/brand/semantic/dark.json";
import lightContrast from "@pebble/brand/semantic/light-contrast.json";
import darkContrast from "@pebble/brand/semantic/dark-contrast.json";

export async function GET() {
  const body = {
    $description: "Pebble Interactive design tokens (DTCG 2025.10). Use the semantic tokens in product code; primitives are the palette they point at. Each mode file has the same names.",
    primitives,
    semantic: { light, dark, "light-contrast": lightContrast, "dark-contrast": darkContrast },
  };
  return new Response(JSON.stringify(body, null, 2), { headers: { "Content-Type": "application/json; charset=utf-8" } });
}
