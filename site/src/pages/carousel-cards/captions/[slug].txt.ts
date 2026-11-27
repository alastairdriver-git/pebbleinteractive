/* LinkedIn post text for each article carousel, from `carousel.caption`.
   `pnpm og -- carousels articles` copies these next to the PDFs as
   public/carousels/articles/<slug>.txt, so each post is one PDF + one text file. */
import { getCollection } from "astro:content";

export async function getStaticPaths() {
  const articles = (await getCollection("articles")).filter(
    (a) => a.data.carousel?.caption && (!a.data.draft || import.meta.env.DEV || process.env.CAROUSEL_DRAFTS),
  );
  return articles.map((a) => ({ params: { slug: a.id }, props: { caption: a.data.carousel!.caption! } }));
}

export function GET({ props }: { props: { caption: string } }) {
  // Folded YAML gives one newline between paragraphs; LinkedIn needs a blank line.
  const text = props.caption.trim().split(/\n+/).map((p) => p.trim()).join("\n\n") + "\n";
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
