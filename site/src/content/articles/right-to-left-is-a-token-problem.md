---
title: "Right-to-left is a token problem, not a translation problem"
description: Supporting Arabic or Hebrew isn't mainly about translated strings. It's about whether your spacing, layout and icons know which way is start. Name tokens start and end, build with logical properties, decide which icons mirror, and test in a real right-to-left language early.
series: Design systems in practice
pubDate: 2026-11-27
draft: true
related: [smart-pension]
products: [design-tokens-guide, design-system-health-check]
keywords: [right-to-left design, RTL layout, CSS logical properties, bidirectional text, design tokens, spacing tokens, icon mirroring, dir attribute, internationalisation, design systems]
carousel:
  hook: "Arabic support starts in your tokens"
  problem: "Teams treat right-to-left as a translation job. Then the strings arrive and every margin, icon and padding is on the wrong side, because the system only knew left and right."
  points:
    - { icon: Tag, title: "Name tokens start and end", body: "A token called padding-left is wrong in Arabic. Start and end stay true both ways, and map to leading and trailing on iOS and start and end on Android." }
    - { icon: ArrowLeftRight, title: "Build with logical properties", body: "margin-inline-start, padding-inline and inset-inline-end follow the dir attribute. Flexbox and grid already do. Transforms and shadows don't." }
    - { icon: FlipHorizontal2, title: "Decide which icons mirror", body: "Back arrows, chevrons and progress mirror. Play buttons, clocks, checkmarks and logos don't. Write the rule down per icon." }
    - { icon: Languages, title: "Test in a real RTL language", body: "Mixed text, numbers and long Arabic labels find problems a flipped English screen won't. Do it early, not after translation." }
  takeaways: ["Start and end, never left and right", "Logical properties in every component", "A mirror rule for every icon", "Test RTL before the strings arrive"]
  caption: >
    Right-to-left support usually gets planned as a translation job. It isn't one.


    The strings are the easy part. The hard part is that every margin, padding, icon
    and position in the product was written as left or right. In Arabic or Hebrew,
    start is on the right, and all of those are now on the wrong side.


    That makes it a design system problem. Name spacing tokens with start and end, not
    left and right. Build components with logical properties like
    margin-inline-start, so they follow the dir attribute. Decide which icons mirror
    and which never do.


    Do that in the tokens and components and a new right-to-left language is mostly
    content. Leave it and it's a rebuild.


    Keystone, the system we built for Smart Pension, now runs in four countries
    including right-to-left languages.


    pebbleinteractive.com/articles/right-to-left-is-a-token-problem


    #DesignSystems #DesignTokens #RTL #Localisation #CSS
---

Supporting a right-to-left language such as Arabic, Hebrew or Persian is mostly not about translation. The strings are the easy part. The hard part is that most products are built with a fixed idea of where things go: padding on the left, an icon on the right, a back arrow pointing left. In a right-to-left language, the start of a line is on the right, and every one of those decisions is now on the wrong side. Fix that in your design tokens and components, with names and properties that say start and end, and a new right-to-left language becomes mostly content.

## Why isn't it a translation problem?

Translation changes what the words say. Direction changes where everything sits. When a page switches to right-to-left, text aligns to the right, reading order flips, and a layout built for left-to-right should mirror: the navigation that sat on the left moves to the right, the icon before a label moves to its other side, a progress bar fills from the right.

If your system only knows `left` and `right`, none of that happens on its own. Someone has to write an override for every component, and keep writing them. That's a design system problem, and it has a design system answer.

## How should you name spacing tokens?

Name them for the side of the content they sit on, not the side of the screen. We argued for naming tokens by purpose in [name tokens for what they do, not how they look](/articles/name-tokens-for-what-they-do). Direction is the same idea. `padding-left` describes the screen. `inset.start` describes the content, and stays true in both directions.

![Comparison of physical and logical names: margin-left, padding-right, left: 0, text-align: left and space.inset.left against margin-inline-start, padding-inline-end, inset-inline-start: 0, text-align: start and space.inset.start.](/figures/right-to-left-is-a-token-problem/logical-not-physical.png "wide: The same decisions, named so they survive a change of direction.")

- **Symmetric values need no side at all.** `space.inset.card` applies to both sides, so direction doesn't matter.
- **Asymmetric values name start and end.** A list item with more room before its text than after gets `space.inset.start` and `space.inset.end`, not left and right.
- **Component tokens follow the same rule.** `button.icon.gap` is fine. `button.icon.margin-right` will be wrong the day you ship Arabic.

Start and end also travel well across platforms. iOS layout talks about leading and trailing, Android and Jetpack Compose use start and end, and CSS has logical properties. A token named `start` maps cleanly to all three. A token named `left` maps to the wrong side on every one of them in a right-to-left locale.

## Which CSS properties follow direction?

Logical properties do. They are written in terms of the inline direction (the way text runs) and the block direction (the way lines stack), and the browser works out which physical side that is from the `dir` attribute.

- `margin-inline-start` and `margin-inline-end` instead of left and right margins.
- `padding-inline` and `padding-block` for both sides at once.
- `inset-inline-start` and `inset-inline-end` instead of `left` and `right` on positioned elements.
- `border-inline-start` for a border on the leading edge.
- `text-align: start` and `text-align: end`.

```css
.list-item {
  padding-block: var(--space-inset-stack);
  padding-inline-start: var(--space-inset-start);
  padding-inline-end: var(--space-inset-end);
  border-inline-start: 3px solid var(--color-border-accent);
}
```

Flexbox and grid already follow direction: a row starts at the inline start, so a flex row of icon then label reverses on its own. That's one more reason to lay out with gaps rather than margins on one side.

Some things don't flip. `transform: translateX()`, box-shadow offsets, `background-position` and anything positioned with JavaScript all stay physical. A slide-in panel or a shadow that falls to the right needs its own rule for right-to-left, using `[dir="rtl"]` or the `:dir(rtl)` selector. Check current support for `:dir()` before relying on it.

## Which icons should mirror?

Not all of them. The rule is that an icon mirrors when it shows direction along the line of reading, and stays as it is when it shows something in the physical world or a fixed convention.

![Grid of icons that mirror and icons that don't: back and forward arrows, list chevrons and progress bars mirror; media playback, clocks, and logos and checkmarks stay the same.](/figures/right-to-left-is-a-token-problem/mirror-or-not.png "wide: Mirror direction, not objects.")

- **Mirror:** back and forward arrows, chevrons that mean "go into this", progress bars and sliders, and a reply arrow.
- **Don't mirror:** play and fast-forward buttons, which follow the convention of tape direction, clocks and anything clockwise, checkmarks, logos, and icons that contain readable text or numbers.

Write the decision into the icon library, as a property or a flag on each icon, so a component can mirror automatically and nobody decides again for each screen.

## What about the text itself?

Set `dir="rtl"` and the right `lang` on the `html` element. Don't fake direction with `text-align: right`; it moves the text but not the reading order.

Mixed text is where most bugs hide. An Arabic sentence containing a product name, an email address or a number is bidirectional, and the browser follows the Unicode bidirectional algorithm to order it. That usually works. It goes wrong at the edges, when user content of unknown direction sits next to your own text and punctuation lands on the wrong side. Use `dir="auto"` on fields that hold user content, and wrap inserted values in `<bdi>` so they can't upset the text around them. Phone numbers and most numerals still read left to right inside right-to-left text.

Type needs a look too. Arabic script joins its letters, so letter-spacing can break the joins. Fonts need Arabic or Hebrew glyphs, and line heights tuned for Latin text may need more room.

## How do you test it?

Early, and in a real right-to-left language. Flipping `dir` on an English screen in developer tools is a good first check, and it catches most physical properties in minutes. It won't catch mixed text, long labels or font problems.

Both mobile platforms help. Android has a developer option to force right-to-left layout and a right-to-left pseudo-locale. Xcode can run an app in a right-to-left pseudolanguage. On the web, a Storybook toolbar toggle for direction makes every component reviewable both ways.

Then test with real Arabic or Hebrew content, ideally with someone who reads it. Look for anything on the wrong side, icons pointing the wrong way, numbers broken up, and labels that no longer fit.

## Where does this matter most?

Anywhere a system serves more than one market. Keystone, the design system we built for Smart Pension, is now live in four countries, including right-to-left languages. Whatever the system, that kind of support is far cheaper when direction is part of the tokens and components from the start than when it's added screen by screen later. If you're moving an existing product onto a new system, it's worth making direction part of the move, which we describe in [lift and shift](/articles/lift-and-shift-moving-a-live-platform-onto-a-new-design-system).

## What to take from this

- Right-to-left is a layout and token problem first, a translation problem second.
- Name asymmetric tokens start and end, never left and right.
- Build components with logical properties, and lay out with flexbox, grid and gaps.
- Mark every icon as mirrored or not, once, in the library.
- Use `dir`, `dir="auto"` and `<bdi>` for text, and test with a real language early.
