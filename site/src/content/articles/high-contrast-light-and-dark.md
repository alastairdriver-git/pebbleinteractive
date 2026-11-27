---
title: "Turn it up: designing high-contrast light and dark themes"
description: High contrast is two themes, not one. People who ask for more contrast may want light or dark, so design both on purpose, from the same purpose-named tokens as your default themes. What changes when you turn it up, what high-contrast dark is not, and a live demo.
series: Design systems in practice
pubDate: 2026-11-26
draft: true
related: [pocket-films]
products: [design-tokens-guide, design-system-health-check]
keywords: [high contrast mode, high contrast dark mode, high contrast light theme, prefers-contrast, prefers-color-scheme, accessible themes, design tokens, WCAG 2.2 contrast, halation, theming]
carousel:
  hook: "High contrast is two themes, not one"
  problem: "Most teams treat high contrast as one extra theme, usually black on white. People who ask for more contrast may also prefer dark, so you need both."
  points:
    - { icon: Contrast, title: "Turn it up on purpose", body: "Solid control borders, stronger subtle text, heavier focus rings and outlines instead of shadows. Every decision becomes unmistakable." }
    - { icon: Moon, title: "HC dark isn't black and white", body: "Pure white on pure black can seem to glow for some readers. Near-black and off-white still clear 7:1 with room to spare." }
    - { icon: Layers, title: "Four themes, one set of names", body: "color.text.subtle exists once. Light, dark, HC light and HC dark each give it a value, and components never ask which theme is on." }
    - { icon: Sparkles, title: "It often looks sharper", body: "High contrast strips out decoration that wasn't doing a job. What's left tends to look confident, and teaches the default themes something." }
  takeaways: ["Design HC light and HC dark separately", "Same token names, four sets of values", "Outlines and solid borders, not shadows", "Near-black and off-white, never pure"]
  caption: >
    High contrast is two themes, not one.


    Most teams that have a high-contrast theme have one: black on white. But people
    who ask their device for more contrast may also prefer dark mode, and they get
    a bright white screen or a dark theme with faint borders.


    So design both. Turn the contrast up and decide what changes: borders go solid,
    subtle greys get stronger, focus rings get heavier, shadows give way to outlines.


    High-contrast dark isn't pure white on pure black either. Near-black and
    off-white still clear 7:1 easily, without the glow some readers see.


    Do it with the same purpose-named tokens as light and dark, and you get four
    themes from one set of names.


    It's also a good design exercise. The results often look sharper than the default.


    With a live demo: pebbleinteractive.com/articles/high-contrast-light-and-dark


    #Accessibility #DesignSystems #DesignTokens #DarkMode #a11y
---

High contrast is two themes, not one. People who ask their device for more contrast may also prefer dark mode, so a single black-on-white theme only serves half of them. Design high-contrast light and high-contrast dark on purpose, from the same purpose-named tokens as your light and dark themes. You end up with four themes from one set of names, and components that never need to know which one is on.

It's also one of the more enjoyable exercises in a design system. Here's how we approach it.

## Turn it up

Try this with your own product. Take the light theme and ask, for each decision, what it would look like if it had to be unmistakable. Not louder or bigger. Just impossible to miss.

The faint grey line under a heading: does it need to be seen, or can it go? The input border at a gentle mid-grey: make it solid. The focus ring that's a soft glow: make it a thick, crisp outline. The card that floats on a shadow: give it an edge instead.

Then do the same for dark. You'll find the answers aren't simply the light ones inverted.

## Try it: one card, four themes

Switch the theme with the buttons. Tab into the card to see the real focus ring; the Cancel button is drawn with its ring on so you can compare.

<!-- live-demo -->
<div class="hc-demo">
<style>
.hc-demo{--color-surface-page:#f3efe8;--color-surface-raised:#fff;--color-text:#1c262c;--color-text-subtle:#63707a;--color-border-control:#7b878e;--color-border-subtle:#e4e0d8;--color-action-primary:#0f6e6b;--color-text-on-action:#fff;--color-focus-ring:#0f6e6b;--color-status-success:#1d6141;--color-status-success-surface:#e2f3ea;--border-width-control:1px;--border-raised:1px solid var(--color-border-subtle);--focus-ring-width:2px;--shadow-raised:0 1px 2px rgb(20 30 35/.08),0 12px 32px rgb(20 30 35/.12);margin-block:2.5em;font-size:1rem;line-height:1.5}
.hc-demo:has(#hc-dark:checked){--color-surface-page:#0f1417;--color-surface-raised:#1a2227;--color-text:#e6ebed;--color-text-subtle:#8f9ca4;--color-border-control:#71808a;--color-border-subtle:#2b363c;--color-action-primary:#5cc2ba;--color-text-on-action:#0b1f1e;--color-focus-ring:#7dd3cc;--color-status-success:#8fdcb3;--color-status-success-surface:#163327;--shadow-raised:0 12px 32px rgb(0 0 0/.4)}
.hc-demo:has(#hc-more-light:checked,#hc-more-dark:checked){--border-width-control:2px;--border-raised:2px solid var(--color-text);--focus-ring-width:3px;--shadow-raised:none}
.hc-demo:has(#hc-more-light:checked){--color-surface-page:#fff;--color-surface-raised:#fff;--color-text:#0b0f12;--color-text-subtle:#2e383e;--color-border-control:#0b0f12;--color-border-subtle:#0b0f12;--color-action-primary:#004f4b;--color-text-on-action:#fff;--color-focus-ring:#0b0f12;--color-status-success:#0a4a2c;--color-status-success-surface:#fff}
.hc-demo:has(#hc-more-dark:checked){--color-surface-page:#0c0f11;--color-surface-raised:#12171a;--color-text:#f1f3f4;--color-text-subtle:#cdd4d8;--color-border-control:#e3e7e9;--color-border-subtle:#e3e7e9;--color-action-primary:#93e4dd;--color-text-on-action:#06181a;--color-focus-ring:#ffd75e;--color-status-success:#a9efc8;--color-status-success-surface:#12171a}
.hc-switch{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:0 0 .9rem;padding:0;border:0;min-width:0}
.hc-switch legend{float:left;margin-right:.5rem;padding:0;font-size:.875rem;font-weight:650;color:oklch(var(--foreground))}
.hc-switch input{position:absolute;opacity:0;width:1px;height:1px;margin:0}
.hc-switch label{display:inline-flex;align-items:center;min-height:2.5rem;padding:0 1rem;border:2px solid oklch(var(--foreground)/.35);border-radius:999px;font-size:.9rem;font-weight:600;color:oklch(var(--foreground));cursor:pointer;user-select:none}
.hc-switch label:hover{border-color:oklch(var(--foreground))}
.hc-switch input:checked+label{background:oklch(var(--foreground));border-color:oklch(var(--foreground));color:oklch(var(--background))}
.hc-switch input:focus-visible+label{outline:3px solid oklch(var(--foreground));outline-offset:3px}
.hc-stage{padding:clamp(1rem,4vw,2.5rem);border-radius:var(--radius,.75rem);background:var(--color-surface-page);border:1px solid oklch(var(--foreground)/.15)}
.hc-card{max-width:26rem;margin:0 auto;padding:1.5rem;border-radius:.875rem;background:var(--color-surface-raised);color:var(--color-text);border:var(--border-raised);box-shadow:var(--shadow-raised)}
.hc-card p{margin:0}
.hc-card .hc-title{font-family:var(--font-display,inherit);font-size:1.3rem;line-height:1.25;font-weight:650;color:var(--color-text)}
.hc-card .hc-body{margin-top:.4rem;color:var(--color-text)}
.hc-card .hc-label{display:block;margin-top:1.1rem;font-size:.9rem;font-weight:600}
.hc-card .hc-input{display:block;width:100%;margin-top:.35rem;padding:.6rem .75rem;border:var(--border-width-control) solid var(--color-border-control);border-radius:.5rem;background:var(--color-surface-raised);color:var(--color-text);font:inherit}
.hc-card .hc-subtle{margin-top:.4rem;font-size:.875rem;color:var(--color-text-subtle)}
.hc-card .hc-divider{height:var(--border-width-control);margin:1.25rem 0;background:var(--color-border-subtle)}
.hc-card .hc-row{display:flex;flex-wrap:wrap;gap:.75rem;align-items:center;justify-content:space-between}
.hc-card .hc-badge{display:inline-flex;align-items:center;gap:.45em;padding:.25em .75em;border:var(--border-width-control) solid transparent;border-radius:999px;background:var(--color-status-success-surface);color:var(--color-status-success);font-size:.85rem;font-weight:650}
.hc-card .hc-badge-icon{width:.55em;height:.55em;border-radius:50%;background:currentColor}
.hc-demo:has(#hc-more-light:checked,#hc-more-dark:checked) .hc-badge{border-color:currentColor}
.hc-demo:has(#hc-more-light:checked,#hc-more-dark:checked) .hc-badge-icon{width:auto;height:auto;border-radius:0;background:none;line-height:1}
.hc-demo:has(#hc-more-light:checked,#hc-more-dark:checked) .hc-badge-icon::before{content:"\2713"}
.hc-card .hc-actions{display:flex;gap:.6rem;flex-wrap:wrap}
.hc-card .hc-btn{min-height:2.5rem;padding:0 1rem;border-radius:.5rem;font:inherit;font-weight:650;cursor:pointer}
.hc-card .hc-btn-primary{border:var(--border-width-control) solid var(--color-action-primary);background:var(--color-action-primary);color:var(--color-text-on-action)}
.hc-card .hc-btn-secondary{border:var(--border-width-control) solid var(--color-border-control);background:transparent;color:var(--color-text)}
.hc-card :is(.hc-input,.hc-btn):focus-visible,.hc-card .hc-btn.hc-show-focus{outline:var(--focus-ring-width) solid var(--color-focus-ring);outline-offset:2px}
.hc-demo .hc-note{display:none;margin:.9rem 0 0;font-size:.9rem;line-height:1.55;color:oklch(var(--muted-foreground))}
.hc-demo:has(#hc-light:checked) .hc-note-light,.hc-demo:has(#hc-dark:checked) .hc-note-dark,.hc-demo:has(#hc-more-light:checked) .hc-note-more-light,.hc-demo:has(#hc-more-dark:checked) .hc-note-more-dark{display:block}
@media (prefers-reduced-motion:no-preference){.hc-stage,.hc-card,.hc-card *{transition:background-color .25s,border-color .25s,color .25s,box-shadow .25s}}
@media (forced-colors:active){.hc-switch input:checked+label{background:Highlight;color:HighlightText;border-color:Highlight}}
@media (max-width:30rem){.hc-switch label{flex:1 1 40%;justify-content:center}.hc-switch legend{float:none;width:100%;margin-bottom:.4rem}.hc-card .hc-actions{width:100%}.hc-card .hc-btn{flex:1}}
</style>
<fieldset class="hc-switch">
<legend>Theme</legend>
<input type="radio" name="hc-theme" id="hc-light" checked><label for="hc-light">Light</label>
<input type="radio" name="hc-theme" id="hc-dark"><label for="hc-dark">Dark</label>
<input type="radio" name="hc-theme" id="hc-more-light"><label for="hc-more-light">HC light</label>
<input type="radio" name="hc-theme" id="hc-more-dark"><label for="hc-more-dark">HC dark</label>
</fieldset>
<div class="hc-stage">
<div class="hc-card">
<p class="hc-title">Share this project</p>
<p class="hc-body">Invite someone to view and comment. They'll get an email with a link.</p>
<label class="hc-label" for="hc-email">Email address</label>
<input class="hc-input" id="hc-email" type="email" autocomplete="off">
<p class="hc-subtle">We only use this to send the invite.</p>
<div class="hc-divider"></div>
<div class="hc-row">
<span class="hc-badge"><span class="hc-badge-icon" aria-hidden="true"></span>Link active</span>
<span class="hc-actions"><button type="button" class="hc-btn hc-btn-secondary hc-show-focus">Cancel</button><button type="button" class="hc-btn hc-btn-primary">Send invite</button></span>
</div>
</div>
</div>
<p class="hc-note hc-note-light">Light: text 15.4:1, subtle text 5.0:1, input border 3.6:1. A soft shadow gives the card depth, and the divider is a pale decorative tint.</p>
<p class="hc-note hc-note-dark">Dark: text 13.4:1, subtle text 5.7:1, input border 3.9:1. The accent and focus ring are lighter so they hold up on a dark surface.</p>
<p class="hc-note hc-note-more-light">High-contrast light: text 19.2:1, subtle text 11.9:1, borders 19.2:1 and twice as thick. The shadow has gone and a solid edge does its job. The badge gains a border and a tick.</p>
<p class="hc-note hc-note-more-dark">High-contrast dark: text 16.2:1 and subtle text 12.0:1, with no pure white or pure black. Borders are solid and light, and the focus ring is a 3px yellow outline.</p>
</div>
<!-- /live-demo -->

The four themes in the demo all use the same eleven colour names. Only the values change, plus three structural values: the control border width, the focus ring width and the card shadow.

## What changes when you turn it up

![Comparison of default themes and high-contrast themes: pale borders become solid, subtle grey text gets stronger, shadows give way to outlines, a thin focus ring gets heavier, and status shown by colour gains an icon and a border.](/figures/high-contrast-light-and-dark/turn-it-up.png "wide: The same decisions, made unmistakable.")

- **Borders become solid.** Input and button edges move from a mid-grey to the text colour, and from one pixel to two. WCAG 2.2 asks for 3:1 for the boundaries people need to see (1.4.11 Non-text Contrast). In high contrast we aim well past it.
- **Subtle greys disappear.** Secondary text still looks secondary, through size and weight, but its colour moves towards the main text. We aim for 7:1, the AAA level for normal text in 1.4.6 Contrast (Enhanced), against 4.5:1 for AA. Decorative tints, like the divider, either become a real line or go.
- **Focus rings get heavier.** A thicker outline in a colour that stands out against the surface, set a couple of pixels away from the element so it never merges with a filled button. Use `outline`, not `box-shadow`, so it survives every mode.
- **Shadows give way to outlines.** A shadow is a hint of depth. High contrast wants a fact: here is the edge.
- **Colour stops carrying meaning alone.** The status badge keeps its words, gains a border and swaps its coloured dot for a tick. That should be true in every theme, but high contrast is where you notice when it isn't.

## High-contrast dark is not black and white

The tempting version of high-contrast dark is pure white text on a pure black screen. It's 21:1, the highest ratio there is, so it must be best.

It often isn't. For some readers, especially people with astigmatism, bright white text on pure black seems to glow or smear at the edges. This is called halation, and long passages of text make it worse.

You don't need the extremes to get high contrast. In the demo, off-white text on a near-black surface is 16.2:1, well past the 7:1 AAA threshold. Subtle text sits at 12.0:1.

A few other things change in the dark version:

- **Accents get lighter and calmer.** A saturated colour that works on white can vibrate on near-black. Lift its lightness and ease off the saturation.
- **The focus ring can change hue.** A yellow ring stands out on a dark surface and is never mistaken for the teal button. On the light side, the ring is near-black.
- **Don't invert high-contrast light.** Choose the dark values, check them, and expect to adjust a few by eye.

## Four themes, one set of names

![Four themes from one set of names: light is the default, dark follows prefers-color-scheme: dark, high-contrast light follows prefers-contrast: more, and high-contrast dark follows both together.](/figures/high-contrast-light-and-dark/four-themes.png "wide: Components use the names. The themes supply the values.")

This is where [naming tokens for what they do](/articles/name-tokens-for-what-they-do) pays off. `color.text.subtle`, `color.border.control` and `color.focus.ring` exist once. Each theme gives them a value. A component asks for `color.border.control` and gets the right border in all four, without a single condition.

The browser tells you what the person has asked for. `prefers-color-scheme` says light or dark. `prefers-contrast: more` says they want more contrast, for example after turning on Increase contrast in macOS or iOS settings. Combine the two and you have all four themes:

```css
/* Light is the default */
:root {
  --color-text-subtle: #63707a;
  --color-border-control: #7b878e;
  --border-width-control: 1px;
  --focus-ring-width: 2px;
  --shadow-raised: 0 12px 32px rgb(20 30 35 / 0.12);
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-text-subtle: #8f9ca4;
    --color-border-control: #71808a;
  }
}

/* Both high-contrast themes share the structure */
@media (prefers-contrast: more) {
  :root {
    --color-text-subtle: #2e383e;
    --color-border-control: #0b0f12;
    --border-width-control: 2px;
    --focus-ring-width: 3px;
    --shadow-raised: none;
  }
}

@media (prefers-contrast: more) and (prefers-color-scheme: dark) {
  :root {
    --color-text-subtle: #cdd4d8;
    --color-border-control: #e3e7e9;
  }
}

.input {
  border: var(--border-width-control) solid var(--color-border-control);
}
```

Order matters: the combined query comes last, so it wins. Notice the structure, the widths and the missing shadow, is shared by both high-contrast themes. Only the colours differ. In a token file, that's one high-contrast layer for structure and a colour set for each of the four themes.

We'd also put the four themes in the product's own settings, so people can choose without changing their whole device. The same names make that a matter of setting an attribute, not restyling anything.

Here are the ratios from the demo, measured against the card surface:

| Theme | Text | Subtle text | Control border |
| --- | --- | --- | --- |
| Light | 15.4:1 | 5.0:1 | 3.6:1 |
| Dark | 13.4:1 | 5.7:1 | 3.9:1 |
| HC light | 19.2:1 | 11.9:1 | 19.2:1 |
| HC dark | 16.2:1 | 12.0:1 | 14.5:1 |

The approach is the same one that carried light, dark and brand themes from a single token foundation at [Pocket Films](/work/pocket-films). Adding a theme is a new set of values, not a project.

## Why it's a good design exercise

Good high-contrast themes often look sharper and more confident than the defaults. Removing the soft greys, the glows and the floating shadows shows which decorations were doing a job and which were habit.

It usually teaches the default themes something too. If the high-contrast input border made you realise the light one was too faint to find, fix the light one. If a status only made sense once it had an icon, give it the icon everywhere.

And it's quick to try. Pick one screen, write the two high-contrast colour sets, and look at all four side by side.

Designing the themes is half the job. The other half is checking them, including Windows contrast themes, which replace your colours entirely. We cover that in [light, dark and high contrast: test every theme](/articles/light-dark-and-high-contrast).

## What to take from this

- High contrast is two themes. Design HC light and HC dark on purpose.
- Use the same purpose-named tokens for all four themes, with different values.
- Turn it up: solid borders, stronger subtle text, heavier focus rings, outlines instead of shadows.
- Never let colour carry meaning alone.
- High-contrast dark is near-black and off-white, not the extremes.
- Treat it as a design exercise. What you learn usually improves the defaults.
