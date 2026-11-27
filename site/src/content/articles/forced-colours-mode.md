---
title: "Forced colours mode: what breaks, and how to fix it in your components"
description: When someone turns on a Windows contrast theme, the browser replaces your colours with theirs and removes shadows and gradients. Focus rings, selected states, custom checkboxes and icons are what usually break. Why each one fails, the small CSS fix for each, and how to test.
series: Design systems in practice
pubDate: 2026-11-27
draft: true
related: []
products: [design-system-health-check, advanced-design-system-audit]
keywords: [forced colors mode, forced-colors media query, Windows contrast themes, Windows high contrast, CSS system colors, forced-color-adjust, focus indicators, accessible components, design systems, accessibility testing]
carousel:
  hook: "Turn on a contrast theme. What's still there?"
  problem: "In forced colours mode the browser swaps your colours for the person's own palette and removes shadows and gradients. Components that relied on them quietly lose their edges and states."
  points:
    - { icon: Focus, title: "Shadow focus rings disappear", body: "box-shadow is set to none, so a focus ring built from it vanishes. Use outline, which the browser recolours instead of removing." }
    - { icon: SquareDashed, title: "Fill-only shapes lose edges", body: "Backgrounds become the page colour. Give buttons, inputs and cards a border, even a transparent one, and the browser will draw it." }
    - { icon: SquareCheck, title: "Colour-only states look identical", body: "A selected tab or checked box shown only by a fill looks unselected. Add a border, a mark or a system colour such as Highlight." }
    - { icon: Image, title: "Icons need currentColor", body: "Inline SVGs that use currentColor follow the text beside them. Icons drawn as images keep their own colours and can disappear." }
  takeaways: ["Outline for focus, never shadow alone", "Every control gets a border", "States need more than a fill", "Test with a dark and a light theme"]
  caption: >
    Turn on a Windows contrast theme and look at your product. What's still there?


    In forced colours mode the browser replaces your colours with the person's own
    palette. It also removes box shadows and gradient backgrounds. That is the point
    of the feature, and it's how some people with low vision or light sensitivity use
    the web.


    The components that break are predictable. Focus rings built from box-shadow
    vanish. Buttons that were only a filled shape become loose text. A selected tab or
    a checked custom checkbox looks exactly like its neighbours.


    The fixes are small and belong in the component, once: outline for focus, a
    border on every control (transparent is fine), currentColor for icons, and system
    colours such as Highlight and GrayText where a state needs help.


    What breaks, why, and how to test it:
    pebbleinteractive.com/articles/forced-colours-mode


    #Accessibility #DesignSystems #a11y #CSS #InclusiveDesign
---

Forced colours mode is what happens when someone turns on a Windows contrast theme: the browser throws away your text, background and border colours and uses the person's chosen palette instead. It also removes box shadows, text shadows and gradient backgrounds. Anything in your components that relied on those to show an edge, a focus position or a selected state disappears. The fix is to give every component something the browser can recolour: a real border, an outline for focus, `currentColor` for icons, and system colours where a state needs extra help.

We covered dark mode and increased contrast in [light, dark and high contrast](/articles/light-dark-and-high-contrast). This article goes deeper on the one mode you don't design, component by component.

## What does forced colours mode actually do?

People turn it on because they need a particular palette: very high contrast for low vision, or a dark, low-glare palette for light sensitivity or migraines. In Windows 11 it lives under Settings, Accessibility, Contrast themes, with built-in themes such as Aquatic, Desert, Dusk and Night sky, and people can edit the colours themselves.

When it's on, the page matches the `forced-colors: active` media query, and the browser does three things.

- **Replaces colours.** `color`, `background-color`, `border-color`, `outline-color`, `text-decoration-color` and SVG `fill` and `stroke` all get colours from the person's palette instead of yours.
- **Removes decoration.** `box-shadow` and `text-shadow` become `none`, and so does any `background-image` that isn't a `url()`, which includes gradients.
- **Leaves images alone.** Photos, and icons drawn as `<img>` or a CSS background image, keep their original colours.

Your layout, type and spacing stay exactly as they were. Only colour and decoration change.

## Which system colours does it use?

The person's palette reaches your CSS as system colour keywords. The main ones line up roughly with the colour roles in a Windows contrast theme:

- `Canvas` and `CanvasText`: the page background and normal text.
- `LinkText`: links.
- `ButtonFace` and `ButtonText`: button background and button text. `ButtonBorder` is the edge.
- `Highlight` and `HighlightText`: selected items and the text on them.
- `GrayText`: disabled text.

There are newer keywords too, such as `SelectedItem` and `AccentColor`. Check current support before relying on them. You can use these keywords anywhere, but they are most useful inside a `forced-colors` query, where they are guaranteed to match what the person chose.

## What breaks in components?

The same handful of problems turn up in almost every component library we look at.

![Comparison of what breaks in forced colours and the fix for each: background-only states need a border or icon, box-shadow focus rings need an outline, fill-only buttons need a transparent border, custom checkboxes need a native input or Highlight, and icons as images need currentColor in SVG.](/figures/forced-colours-mode/breaks-and-fixes.png "wide: Each failure has a small fix in the component.")

- **Focus rings made of `box-shadow`.** Shadows are removed, so the ring vanishes and keyboard users lose their place. That fails 2.4.7 Focus Visible.
- **Buttons and inputs with no border.** A button that is only a coloured rectangle becomes floating text once its background matches the page. An input with only a tinted fill loses its edge entirely.
- **States shown only by background colour.** A selected tab, a highlighted table row, an active nav item or a toggle that is on. If the only difference was the fill, they now all look the same.
- **Custom checkboxes and radios.** A native input hidden and replaced with a styled `span` usually shows its checked state as a filled background. In forced colours that fill becomes the page colour, so checked and unchecked are identical.
- **Gradients and images that carry meaning.** A progress bar drawn with a gradient, a status shown by a coloured image, a button whose shape is a background picture. Gradients are removed; images stay, but may be invisible on the person's background.
- **Icons with the wrong colour.** An icon in an `<img>` keeps its dark fill and can disappear on a dark theme. An inline SVG may be recoloured, but not necessarily in step with a state you've styled.

## How do you fix each one?

Most fixes go in the component's normal styles, so they apply all the time and cost nothing in the default themes.

**Use `outline` for focus.** Outlines are recoloured, not removed. If your design needs a shadow for the default look, keep a transparent outline alongside it. It is invisible normally and becomes visible in forced colours.

```css
.button:focus-visible {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: 0 0 0 4px var(--color-focus-ring);
}
```

Better still, use a real outline with your focus token as its colour, and drop the shadow.

**Give every control a border.** A `1px solid transparent` border changes nothing in your default design. In forced colours the browser colours it, and the button, input or card gets its edge back. Put this in the base component so nobody has to remember it.

**Show states with more than a fill.** A selected tab can have a thick bottom border. A selected row can have a check icon or a left border. These help everyone, not only people using contrast themes. Where a fill really is the design, add a small override:

```css
@media (forced-colors: active) {
  .tab[aria-selected="true"] {
    background-color: Highlight;
    color: HighlightText;
  }
  .button:disabled {
    color: GrayText;
    border-color: GrayText;
  }
}
```

**Use native inputs where you can.** A real checkbox or radio already works in forced colours. If you style your own, draw the tick as an inline SVG and give the checked box a `Highlight` background inside the forced colours query.

**Use `currentColor` in SVG icons.** Set `fill="currentColor"` or `stroke="currentColor"` on inline SVGs. The icon then follows whatever colour the browser gives the text next to it, including `HighlightText` on a selected item. Don't put meaningful icons in `<img>` tags.

**Use `forced-color-adjust: none` sparingly.** It opts an element out of forced colours entirely. It is inherited, so setting it on a component opts out everything inside too. Keep it for small things where the actual colour is the content, such as a colour swatch in a picker, and nothing else.

One more: if your CSS still has `-ms-high-contrast` media queries, they come from old versions of Internet Explorer and Edge. Replace them with `forced-colors`.

## How do you test forced colours?

![Four steps to test forced colours: emulate it in browser developer tools, turn on a real Windows contrast theme, try both a dark and a light theme, and keyboard through key flows.](/figures/forced-colours-mode/how-to-test.png "wide: Emulation on every change, real themes once a release.")

1. **Emulate it on every change.** In Chrome or Edge developer tools, the Rendering panel can emulate `forced-colors: active`. It's quick enough to check every pull request that touches a component.
2. **Use a real contrast theme each release.** On Windows, turn one on in Settings or with left Alt, left Shift and Print Screen. Use Edge or Chrome. Emulation can miss how native controls and scrollbars look.
3. **Try a dark theme and a light one.** Night sky and Desert behave very differently. An icon that survives one can disappear in the other.
4. **Use the keyboard.** Tab through a key flow and watch the focus ring the whole way. Find a selected item, a checked box, an error and a disabled control, and check you can tell each from its neighbours.

Firefox has its own setting to override page colours, which also triggers forced colours. Check its current behaviour if your users rely on it. If you run visual regression tests, add a forced colours render of each component state. It catches the shadow-only focus ring the day someone adds it.

## What to take from this

- Forced colours replaces your colours and removes shadows and gradients. Don't fight it; make sure nothing important depends on them.
- Focus uses `outline`, never `box-shadow` alone.
- Every control has a border, even a transparent one.
- No state relies on a background fill alone.
- Icons are inline SVGs using `currentColor`.
- `forced-color-adjust: none` only on swatch-sized elements.

These fixes are cheapest in the base components of a design system, where they're written once. If you also offer your own high-contrast themes, we cover designing those in [turn it up: high-contrast light and dark themes](/articles/high-contrast-light-and-dark).
