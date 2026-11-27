---
title: What an AI prototyper actually does
description: An AI prototyper sets up the conditions for AI tools to make work a team can build, with a design system, real components, tokens and real or realistic data. Then they generate, edit with judgement and get the result reviewed like code. The prompt is the smallest part.
series: AI in the design process
pubDate: 2026-11-26
draft: true
related: [brightlocal, glint]
products: [design-system-mcp-guide, mcp-for-designers]
keywords: [AI prototyper, AI prototyping, design engineer, AI-generated prototypes, design systems, design tokens, real data in prototypes, design review, Storybook, Grade design system]
carousel:
  hook: "AI prototyping is mostly not prompting."
  problem: "Anyone can type a prompt and get a plausible screen. Getting one a team could actually build takes setup before the prompt and judgement after it."
  points:
    - { icon: Layers, title: "Set up the system first", body: "Tokens named by purpose, real components and usage guidance, so the AI builds from parts you've already designed and built." }
    - { icon: Database, title: "Put real data in", body: "Public data where you can, like the market prices behind Glint's portal. Realistic, awkward sample data where real data isn't right." }
    - { icon: PenLine, title: "Edit with judgement", body: "Check every generated screen against the brief and the system: purpose, states, labels, tokens and what's missing." }
    - { icon: GitPullRequest, title: "Review it like code", body: "At BrightLocal, prototypes go through pull requests in the design system repository, with usage guidance in Storybook." }
  takeaways: ["The prompt is the smallest part", "The design system does the heavy lifting", "Real data changes the conversation", "Repeated fixes belong in the system"]
  caption: >
    "AI prototyper" sounds like someone who types prompts into a generator. In practice the prompt is the
    smallest part of the job.

    Most of the work happens before it: a design system with real components and purpose-named tokens,
    and real or realistic data, so whatever the tool makes is built from parts a team can ship. At Glint
    that meant real market prices in every chart. At BrightLocal it meant prototypes built from their own
    design system.

    The rest happens after: editing the output against the brief, and getting it reviewed like code.
    BrightLocal's prototypes go through pull requests, the same as production code.

    I've written up what the role involves day to day, and what a team gets at the end.

    pebbleinteractive.com/articles/what-an-ai-prototyper-does

    #AIPrototyping #DesignSystems #DesignEngineering #ProductDesign
---

An AI prototyper makes working prototypes with AI tools, but most of the job happens before and after the prompt. Before it, they set up a design system, real components, tokens and real or realistic data, so whatever the tool produces is made from parts a team can build. After it, they edit the output with judgement and get it reviewed like code. The prompt in the middle is the smallest part.

It's most of what we do at Pebble, a design systems and AI prototyping studio in Brighton. This is what the role looks like in practice.

## Isn't AI prototyping just typing prompts?

Type a prompt into a generator and you'll get a screen. It will look finished. It will also have spacing that's nearly yours, a button that's a slightly different shape, a component nobody has built and a table full of round numbers.

That's a picture of a product. It's useful for a quick conversation and not much else, because nobody can build it as it stands. Every near miss has to be found and redone by hand.

An AI prototyper's job is to close that gap, so the output is an early version of the product rather than an impression of it. We made the longer case for this in [why AI prototyping needs a design system](/articles/why-ai-prototyping-needs-a-design-system).

![Comparison: prompting a generator (invented components, spacing that's nearly yours, placeholder data, reviewed by eye) against AI prototyping (your components and tokens, real or realistic data, edited against the brief, reviewed like code).](/figures/what-an-ai-prototyper-does/generator-vs-prototyper.png "wide: The same tools, set up differently.")

## What does an AI prototyper set up before generating anything?

**A design system the tools can use.** That means tokens named for what they do, such as `surface`, `accent` and `danger`, a library of real components, and written guidance on when to use each one. With those in place, the tool composes screens from known parts instead of inventing new ones.

We make our own for this: [Grade](https://gradeui.com), an open design system for AI prototyping. It covers the token architecture, the component library and an AI-assisted studio, and it sits behind everything we ship, including this site.

**The client's own system, where there is one.** Grade is our starting point, not a requirement. At BrightLocal, prototypes are built from BrightLocal's own design system. At Glint, bringing the app's design system into code from Figma, alongside its brand guidelines, was part of the work, so the prototypes and the product could draw on the same source.

**Docs a tool can read.** Most design system documentation was written for people. Usage guidance in plain Markdown next to the components, with examples, does more for AI output than any prompt. There's more on that in [design system docs for people and AI agents](/articles/design-system-docs-for-people-and-ai-agents).

## Where does the data come from?

Data is the second half of the setup, and it changes how people react to a prototype.

![Glint business portal wallets for gold, silver and US dollars, valued with real market prices](/work/glint/gl-wallets.png "wide: Glint's business portal, priced with real market data.")

For Glint, a gold and silver payments platform, every price and chart in the business portal prototype came from real, public market data. That made it credible enough to show partners before anything was built, and it brought rounding, formatting and currency questions to the surface while they were cheap to answer.

Real data isn't always right. BrightLocal's product manages businesses' listings and reviews, so its prototypes use sample data rather than real businesses' details. The skill is knowing which to use, and making sample data as awkward as the real thing: long names, missing fields, a location with no reviews. We covered this in [real data in prototypes](/articles/real-data-in-prototypes).

AI tools make this part quick. Connecting a public API, or generating messy, realistic sample data, is now a short job rather than one for a developer.

## What happens after the AI has made something?

This is where most of the time goes. Generating is cheap. Deciding whether the result is right is the work.

**Edit against the brief, not by taste.** Every generated screen gets checked against what it's for and what the system allows. Glint's business onboarding was built from the compliance officer's data-capture specification and branches on business type to meet US and UK ownership rules. A tool can draft a tidy onboarding form in seconds. Only someone reading it against the spec can say whether it asks the right questions of the right business.

The checks we run every time are purpose, invented components, tokens, states, accessibility, content and what's missing. The full list is in [the designer as editor](/articles/the-designer-as-editor).

**Get it reviewed like code.** At BrightLocal, prototypes sit in the design system repository and go through pull requests, with usage guidance written into Storybook. Developers see which components a design uses and spot anything new before it's built. Designers hear about feasibility while the idea is still cheap to change. We wrote about this in [prototypes reviewed like code](/articles/prototypes-reviewed-like-code).

![BrightLocal Location Manager screen map showing every screen and the routes between them](/work/brightlocal/bl-screen-map.jpg "wide: A BrightLocal screen map. Prototypes cover whole flows, not single screens.")

**Write repeated fixes into the system.** When the same correction comes up three times, it becomes a line of usage guidance, a clearer token name or a worked example. That way the next screen starts from a better place, whoever or whatever makes it.

![The AI prototyping loop: set up the system with tokens, components and real data; generate and edit against the brief; review like code; write fixes back into the system.](/figures/what-an-ai-prototyper-does/ai-prototyping-loop.png "wide: Most of the work sits either side of the prompt.")

## Is an AI prototyper a designer or a developer?

A bit of both, which is why the role overlaps so much with what's often called a design engineer.

On the design side, it needs judgement: what the screen is for, what's missing, whether a flow makes sense to the person using it. On the engineering side, it needs enough code to read the imports, spot a hard-coded colour, and know when a small change has arrived with five hundred lines nobody asked for. And it needs a working knowledge of design systems, because that's what the whole approach rests on.

It isn't production engineering. Prototype code proves a direction. It usually still needs to be built properly, with tests and error handling, by the team who will own it.

## What does a team get at the end?

Not just a set of screens. At BrightLocal, the prototypes led to recommended directions and a prioritised list of improvements, and to a way of working the in-house team now shares. At Glint, the result was a working product to show partners, plus a design system and specifications the developers build from.

In both cases, the team is left with something it can carry on with: a system that's better documented than before, and a prototype workflow that keeps the next idea honest.

## What to take from this

- The prompt is the smallest part of AI prototyping.
- Set up the design system and the data first. They decide whether the output can be built.
- Edit against the brief and the system, never by eye alone.
- Review prototypes where the code lives.
- Turn repeated corrections into guidance, so the system improves with every screen.
