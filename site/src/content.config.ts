import { defineCollection, reference, z } from "astro:content";
import { glob } from "astro/loaders";
import { corePageSchema } from "@grade/astro-kit/content";

/* Pebble Interactive is a services studio — the generic core schema covers the
   info pages. Case studies live in their own `work` collection, rendered by
   src/pages/work/[slug].astro and listed (by `order`) on /work.

   Every case study has the same structure, enforced here (modelled on the
   Glint and BrightLocal one-pagers):
     header (eyebrow, title, standfirst, facts, hero)
     → the brief → what we did (2–4 work streams) → outcome (+ metrics)
     → what this demonstrates → testimonial (optional) → link */
const media = {
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  video: z.string().optional(),
  poster: z.string().optional(),
  caption: z.string().optional(),
};

const work = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/work" }),
  schema: z.object({
    // Header
    client: z.string(),
    title: z.string(),
    category: z.string(),
    intro: z.string(),
    sector: z.string(),
    role: z.string(),
    period: z.string(),
    hero: z.object(media),
    // Body
    brief: z.string(),
    workstreams: z
      .array(z.object({ title: z.string(), body: z.string(), ...media }))
      .min(2)
      .max(4),
    outcome: z.string(),
    metrics: z.array(z.object({ value: z.string(), label: z.string() })).max(3).optional(),
    demonstrates: z.array(z.object({ skill: z.string(), evidence: z.string() })).min(3).max(4),
    testimonial: z.object({ quote: z.string(), name: z.string(), role: z.string() }).optional(),
    link: z.object({ label: z.string(), href: z.string() }),
    // Listing and SEO
    thumb: z.string(),
    ogImage: z.string().optional(),
    order: z.number(),
    year: z.string(),
    keywords: z.array(z.string()).default([]),
  }),
});

/* Articles: Markdown with a body. `draft` defaults to true so nothing goes out
   until it has been edited and the flag is flipped to false. Drafts render in
   `astro dev` and on Vercel preview deploys, never in production. */
const articles = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/articles" }),
  schema: z.object({
    title: z.string(),
    description: z.string(), // standfirst, also the meta description
    series: z.enum([
      "Design systems in practice",
      "AI in the design process",
      "Curating AI output",
      "Ethics and trust",
    ]),
    pubDate: z.coerce.date(),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(true),
    related: z.array(reference("work")).default([]), // case studies it draws on
    products: z.array(reference("products")).default([]), // products to mention at the end
    image: z.string().optional(), // optional hero image, also used on the thumbnail
    imageAlt: z.string().optional(),
    ogImage: z.string().optional(),
    keywords: z.array(z.string()).default([]),
    // LinkedIn carousel (1080×1350 PDF document post) and its post copy.
    // Rendered by src/pages/carousel-cards, printed by `pnpm og -- carousels`
    // into public/carousels/articles/<slug>.pdf. Copy must come from the article.
    carousel: z
      .object({
        hook: z.string().optional(), // slide 1; defaults to the title
        problem: z.string(),
        points: z.array(z.object({ icon: z.string(), title: z.string(), body: z.string() })).min(2).max(4), // icon = lucide name
        takeaways: z.array(z.string()).min(3).max(4),
        caption: z.string().optional(), // LinkedIn post text to go with the PDF
      })
      .optional(),
  }),
});

/* Digital products sold through a merchant of record (Lemon Squeezy).
   status: draft (hidden in production) → soon (listed, no checkout)
   → live (needs checkoutUrl, or price 0 for a free download). */
const products = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/products" }),
  schema: z
    .object({
      title: z.string(),
      summary: z.string(), // one sentence for cards and meta
      price: z.number(), // in `currency`; 0 = free
      currency: z.string().default("USD"),
      priceGbp: z.number().optional(), // shown alongside; Polar charges UK buyers in GBP
      status: z.enum(["draft", "soon", "live"]).default("draft"),
      checkoutUrl: z.string().url().optional(), // Polar checkout link
      downloadUrl: z.string().optional(), // free products: direct file
      format: z.string(), // e.g. "PDF and editable Word files"
      includes: z.array(z.string()).min(1),
      forWho: z.string(),
      image: z.string().optional(), // shop/social preview card (also the meta image)
      imageAlt: z.string().optional(),
      heroImage: z.string().optional(), // product shot for the page hero (fanned pages, no title)
      sample: z.object({ label: z.string(), href: z.string() }).optional(),
      order: z.number(),
      // Marketing brief: the product page, carousel and marketing video are
      // all generated from these. Sell the outcome, not the file.
      headline: z.string().optional(), // benefit-led page title
      problem: z.string().optional(), // the pain, one or two sentences
      outcomes: z.array(z.string()).default([]), // "You'll be able to..."
      highlights: z.array(z.object({ icon: z.string(), title: z.string(), body: z.string() })).default([]), // icon = lucide name
      inside: z.array(z.object({ icon: z.string(), title: z.string(), body: z.string() })).default([]),
      previews: z.array(z.object({ src: z.string(), alt: z.string() })).default([]),
      video: z.object({ src: z.string(), poster: z.string().optional() }).optional(),
      faqs: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
      keywords: z.array(z.string()).default([]),
    })
    .refine((p) => p.status !== "live" || p.checkoutUrl || (p.price === 0 && p.downloadUrl), {
      message: "A live product needs a checkoutUrl (or, if free, a downloadUrl)",
    }),
});

/* Diagram cards for articles: one YAML file per article (named after it),
   holding that article's figures. Rendered by src/pages/figure-cards and
   screenshotted by `pnpm og` into public/figures/<article>/<id>.png. */
const figureItem = z.union([z.string(), z.object({ label: z.string(), note: z.string().optional() })]);
const figures = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/content/figures" }),
  schema: z.object({
    figures: z.array(
      z.object({
        id: z.string(),
        type: z.enum(["checklist", "steps", "comparison", "flow", "fanout", "grid", "statement"]),
        tone: z.enum(["dark", "light"]).default("dark"),
        eyebrow: z.string().optional(),
        title: z.string(),
        items: z.array(figureItem).default([]), // checklist, steps, flow, grid
        left: z.object({ label: z.string(), items: z.array(z.string()) }).optional(), // comparison
        right: z.object({ label: z.string(), items: z.array(z.string()) }).optional(),
        source: z.string().optional(), // fanout: the one thing at the root
        note: z.string().optional(), // statement: supporting line
      }),
    ),
  }),
});

export const collections = {
  pages: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/pages" }),
    schema: corePageSchema,
  }),
  work,
  articles,
  products,
  figures,
};
