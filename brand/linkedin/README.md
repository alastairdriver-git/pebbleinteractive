# LinkedIn: Pebble Interactive page and Ali's profile

Images in this folder are rendered at 2× from `site/src/pages/linkedin-cards/[...slug].astro`. To change one, edit that page and run, from `site/`:

```bash
pnpm build && node scripts/og.mjs linkedin
```

| File | Where it goes | Size LinkedIn asks for |
|---|---|---|
| `company-logo.png` | Company page logo | 400×400 (this is 800×800) |
| `company-cover.png` | Company page cover image | 1128×191 (this is 2256×382) |
| `profile-banner.png` | Ali's personal profile background | 1584×396 (this is 3168×792) |
| `intro-post.png` | First company page post, and pinned/featured | 1080×1350 feed image |
| `services-post.png` | Second post, or the page's Featured section | 1080×1350 feed image |

The cover and banner keep their text right of centre, because LinkedIn puts the logo or profile photo over the lower left and phones crop the sides. Check both on a phone after uploading.

## Company page fields

**Name:** Pebble Interactive

**Tagline** (120 characters max):
> Brighton design systems and AI prototyping studio. Tokens, components and prototypes built to ship.

**Website:** https://www.pebbleinteractive.com

**Industry:** Design Services

**Location:** Brighton, England, United Kingdom

**Founded:** 2012

**Company type:** Privately held (Pebble Interactive Ltd)

**Company size:** Ali to choose.

**About:**
> Pebble Interactive is a Brighton design systems and AI prototyping studio, run by Alastair Driver, a design engineer and AI prototyper.
>
> We design and build design systems, prototypes and front-end code for fintech, healthcare and SaaS teams, so products stay consistent as they grow. That means token architectures and component libraries that keep design and code in step, interactive prototypes built from real components and real data, and accessible React and Astro front ends that treat the design system as the source of truth.
>
> We also make Grade, an open design system for AI prototyping, so an idea can become a testable product in hours rather than weeks.
>
> Work includes Keystone, the design system behind Smart Pension's platform across four countries, prototypes reviewed like code for BrightLocal, and real-data prototypes for Glint.
>
> Articles, case studies and guides: pebbleinteractive.com

**Specialties** (LinkedIn allows 20):
Design systems, Design tokens, AI prototyping, Design engineering, Component libraries, Front-end engineering, Interactive product design, Prototyping, Accessibility, Theming and dark mode, React, Figma, Generative UI, A2UI, MCP, Fintech UX, Healthcare UX, SaaS design

**Button:** "Visit website" → https://www.pebbleinteractive.com

## Ali's profile (to match)

**Headline:**
> Design engineer and AI prototyper · Founder, Pebble Interactive · Design systems, tokens and AI prototypes · Brighton

**About, first lines** (what shows before "see more"):
> I'm a Brighton-based design engineer and AI prototyper. I build and scale design systems (the tokens, the components and the front-end code behind them) and use AI to turn ideas into working prototypes on real components.

**Location:** Brighton, England, United Kingdom

**Experience:** Founder, Pebble Interactive (link the company page so the logo shows).

**Featured:** alastairdriver.com, pebbleinteractive.com/articles, and the latest carousel.

Use the same wording on alastairdriver.com, Substack, YouTube and GitHub. Assistants build their picture of a person from descriptions that match across sites, and both websites' JSON-LD now say the same thing.

## First posts

1. `intro-post.png` with a short "Pebble is on LinkedIn" post: what we do, who for, link to the site.
2. `services-post.png` with one line per service and a link to /work.
3. Then the article carousels in `site/public/carousels/articles/`, one a week, each with its `.txt` post copy.
