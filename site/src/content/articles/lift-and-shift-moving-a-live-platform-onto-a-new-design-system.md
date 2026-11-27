---
title: "Lift and shift: moving a live fintech platform onto a new design system"
description: Separate the move from the redesign. Lift the screens you already have onto the new system's tokens and components, one at a time, so the product keeps shipping. Then shift the design forward on a foundation every product and brand shares. How we approached it on Smart Pension's Keystone.
series: Design systems in practice
pubDate: 2026-11-26
draft: true
related: [smart-pension]
products: [design-tokens-guide, design-system-health-check]
keywords: [design system migration, lift and shift, design tokens, fintech design system, multi-brand design system, theming, right-to-left languages, React component library, Figma libraries, legacy UI]
carousel:
  hook: "Move the platform first. Redesign it second."
  problem: "A live product can't stop for a redesign. Moving to a new design system and changing the design at the same time makes every problem harder to trace."
  points:
    - { icon: ClipboardList, title: "Take an inventory first", body: "List every colour, type size, spacing value and component across each product and brand. The overlap is usually larger than people expect." }
    - { icon: GitMerge, title: "Map old values to tokens", body: "Near-duplicates merge into one token. Real brand differences become theme values, not one-off exceptions." }
    - { icon: ArrowRightLeft, title: "Move one screen at a time", body: "Rebuild each screen from the system's components so it looks as it did before. Check it against the old one, then ship." }
    - { icon: Palette, title: "Redesign on the new foundation", body: "Once screens sit on tokens and components, a change made once in the system reaches every product and every brand." }
  takeaways: ["Keep the move and the redesign apart", "Ship screen by screen, never all at once", "Brands are themes, not separate codebases", "Try new ideas as betas first"]
  caption: >
    The riskiest way to adopt a new design system is to redesign everything at the same time.

    At Smart Pension we established Keystone, the design system behind a platform used by Smart Pension UK,
    Allied Irish Bank and Zurich Insurance Group, now live in four countries including right-to-left languages.
    Existing designs moved onto it through a programme called Lift and Shift.

    The idea is simple. Lift what you already have onto the new tokens and components, screen by screen,
    so customers see little change and the product keeps shipping. Then shift the design forward on a
    foundation every brand shares.

    I've written up how we approach it: the inventory, mapping old values to tokens, moving one screen at a
    time, and how several brands share one product.

    pebbleinteractive.com/articles/lift-and-shift-moving-a-live-platform-onto-a-new-design-system

    #DesignSystems #DesignTokens #Fintech #ProductDesign
---

To move a live product onto a new design system without a big-bang redesign, keep the move and the redesign as two separate jobs. First lift the screens you already have onto the system's tokens and components, one at a time, so customers see little or no change. Then shift the design forward on a foundation that every product and brand now shares. The product keeps shipping throughout.

That is the thinking behind "Lift and Shift", the programme that moved Smart Pension's existing designs onto Keystone, the design system we established for the Smart platform. This article covers what that involved and how we approach a migration like it.

## Why not redesign everything at once?

A big-bang redesign is tempting. There's a new system, the old screens look tired, and doing both together feels efficient.

In practice it piles risk into one place. Everything changes on the same day. When something looks wrong or a customer gets stuck, it's hard to tell whether the cause is the new component, the new design or the old code underneath. And while the redesign is being finished, the live product either waits or carries on changing in the old style, which means the target keeps moving.

For a financial product the cost is higher still. People are checking their savings, and regulated journeys can't simply be paused while a team finishes a new look.

![Comparison: a big-bang redesign (one launch date, everything changes at once, hard to tell what broke, the product waits) against lift and shift (ships screen by screen, looks the same at first, each screen checked against the old one, redesign follows on the system).](/figures/lift-and-shift-moving-a-live-platform-onto-a-new-design-system/big-bang-vs-lift-and-shift.png "wide: Moving and redesigning at once piles the risk into one release.")

## What did Keystone have to do?

Smart Pension is a retirement platform serving over a million savers and £10 billion of assets. The Smart platform spans consumer and business products as well as internal administration, and it is used by Smart Pension UK, Allied Irish Bank and Zurich Insurance Group.

Each of those institutions needed its own brand on the same product, across countries and languages, without the platform splitting into separate codebases.

![A wall of screens from the Smart platform on Keystone, across several brands and including right-to-left Arabic screens.](/work/smart-pension/smartpension-keystone-poster.webp "wide: Screens from the Smart platform on Keystone, across brands and languages, including right-to-left.")

We established Keystone from scratch: the tokens, the Figma libraries and a React front end. The Lift and Shift programme then moved existing designs onto the new system. Every application on the Smart platform was redesigned on Keystone, alongside an innovation roadmap and a beta programme that delivered more than 15 beta features, five of which were adopted into the platform.

Keystone is now live in four countries, including right-to-left languages, with three financial institutions running on one design system.

## What does "lift and shift" actually mean?

**Lift** is the move. Take a screen as it is today and rebuild it from the new system's tokens and components. The goal is that nobody notices. If the screen looks and behaves the same, the move has worked.

**Shift** is the change. Once a screen sits on the system, improving it is cheaper, because the improvement happens in shared parts rather than one-off code. A better form field or a clearer error state, made once, reaches every screen and every brand that uses it.

Keeping the two apart is what makes each one safe. The lift can be checked against something that already exists. The shift can be tested and released on its own terms. At Smart, new ideas went out as beta features first, and only the ones that earned it were adopted into the platform.

## How do we approach a migration like this?

This is the method we use when moving a live product onto a design system. Every product is different, but the order rarely changes.

![Five steps: take an inventory, map old values to tokens, build the components screens use, move one screen at a time, then redesign on the system.](/figures/lift-and-shift-moving-a-live-platform-onto-a-new-design-system/migration-steps.png "wide: Lift first, shift second.")

1. **Take an inventory.** Pull every colour, type size, spacing value and component from each product and each brand, and put them side by side. The overlap is usually larger than people expect, and the list shows where the real differences are.
2. **Map old values to tokens.** Each old value gets a destination. Near-duplicates, such as three greys that differ by a few shades, merge into one token named for its purpose. Genuine brand differences become values in a theme rather than exceptions in the code.
3. **Build the components the screens use.** Start with what appears most often, such as buttons, form fields, cards and page layouts, rather than the full catalogue. A component nobody needs yet can wait.
4. **Move one screen at a time.** Rebuild each screen from the system, compare it with the live version and ship it. Start with screens the team is already changing, so the migration rides on work that was happening anyway.
5. **Redesign on the system.** Once a flow sits fully on tokens and components, change it. Improvements now land in shared parts and spread from there.

A useful sign of progress is a list of screens still on the old styles that gets shorter every sprint.

## How can several brands share one product?

The answer is theming, and it depends on step two. If colours are named for what they do, such as `surface`, `text`, `accent` and `danger`, then a brand is a set of values for the same names. Components don't need to know which brand they're in.

![Smart Pension interface elements: dashboard cards, a pension growth chart, icons and step-by-step questions, alongside brand colours.](/work/smart-pension/smartpension-og.jpg "wide: Smart Pension cards, charts, icons and flows, from the same set of tokens.")

Languages work in a similar way. In our experience, right-to-left support costs far less when it's built into the components than when it's added screen by screen. That means describing spacing and alignment as start and end rather than left and right, marking which icons need to mirror, and checking screens in a right-to-left language as part of normal review.

We wrote more about naming in [name tokens for what they do](/articles/name-tokens-for-what-they-do), and about sharing one foundation across platforms in [one token foundation, three platforms](/articles/one-token-foundation-three-platforms).

## How do you know the migration is working?

A few plain questions will tell you:

- Can you change a brand colour in one place and see it change everywhere that brand appears?
- Is every new screen built only from the system's components and tokens?
- Is the list of screens on the old styles getting shorter?
- When a search through the code turns up a raw colour value, is it in a file you haven't moved yet?

If the answer to any of these is no, that's where the old system is still leaking in.

## What to take from this

- Keep the move and the redesign apart. Lift first, shift second.
- Ship screen by screen. The product shouldn't wait for the migration to finish.
- Treat brands as themes on one product, not as separate codebases.
- Try new ideas as betas and adopt the ones that earn it.

You can read more about the work in the [Smart Pension case study](/work/smart-pension).
