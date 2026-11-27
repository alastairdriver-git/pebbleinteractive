---
title: The A2UI mistakes that fail silently
description: An A2UI message can pass validation and still render nothing, or the wrong thing. Validation checks shape, not meaning. Here are the traps we have found in our own catalogue, from a binding written as path instead of @path to a status the component doesn't know, and how to catch each one.
series: AI in the design process
pubDate: 2026-11-26
draft: true
related: []
products: [a2ui-starter-guide, a2ui-catalogue-guide]
keywords: [A2UI, A2UI data binding, A2UI validation, generative UI, A2UI catalogue, AI agents, DynamicString, A2UI testing, agent interfaces, design systems]
carousel:
  hook: "Valid A2UI can still render nothing"
  problem: "A2UI validation checks that a message has the right shape. It can't tell you the surface will show what you meant, and some mistakes leave no error at all."
  points:
    - { icon: Braces, title: "Bind with @path, not path", body: "In 1.0 a binding is {\"@path\": \"/x\"}. The older {\"path\"} still validates but never resolves, so the component renders empty." }
    - { icon: Unlink, title: "Child ids that don't match", body: "A typo in a child id looks like a component that hasn't arrived yet. The renderer waits and draws nothing. The same goes for a root not called root." }
    - { icon: EyeOff, title: "Paths that point at nothing", body: "A binding to a path that isn't in the data model returns nothing. Inside a list template, paths are relative to the item, so a leading slash breaks them." }
    - { icon: FlaskConical, title: "Fallbacks that hide typos", body: "Data-driven statuses are free text, so a component maps them to a tone. An unknown value quietly gets the default. Test the values, then look." }
  takeaways: ["Validation checks shape, not meaning", "Use @path for values, path for lists", "Check every child id and data path", "Wire up onError and look at the result"]
  caption: >
    An A2UI message can pass validation and still render nothing.


    Validation checks shape. It doesn't check meaning. Building our own catalogue,
    we found a handful of mistakes that get through without a single error: a
    binding written as {"path"} instead of {"@path"}, a child id with a typo, a
    root component with the wrong name, a data path that doesn't exist, and a
    status value the component doesn't recognise.


    Each one leaves an empty slot or the wrong colour, and nothing in the console
    unless you've wired up the surface's error handler.


    I've written up each trap with real snippets from our catalogue, and the checks
    we'd add before any surface reaches a user:
    pebbleinteractive.com/articles/a2ui-mistakes-that-fail-silently


    #A2UI #GenerativeUI #DesignSystems #AIAgents
---

An A2UI message can pass validation and still render nothing, or the wrong thing. Validation checks that each message has the right shape for the catalogue. It doesn't check that a binding points at real data, that a child id matches a component, or that a status is one the component understands. Five mistakes get through that way: a binding written as `{"path"}` instead of `{"@path"}`, a child id that doesn't match, a root component with the wrong name, a data path that leads nowhere, and a free-text value the component doesn't recognise. All of them are visible in Pebble's own catalogue code, and all of them can be caught before a user sees the surface.

We built our catalogue on [Grade](https://gradeui.com) and wrote about choosing it in [your catalogue is your design system](/articles/your-catalogue-is-your-design-system). This piece is about what goes wrong between a valid message and a correct screen.

## Why does a valid A2UI message render nothing?

Because A2UI is built for streaming. An agent can send components in any order, and data after layout, so the renderer has to tolerate things that haven't arrived yet. The React renderer's changelog is explicit: a component that has not arrived, has an unknown type, or repeats one of its ancestors renders nothing, as does the surface until its root arrives.

Some mistakes do fail loudly. A surface that names a catalogue the client hasn't registered throws "Catalog not found". An `updateDataModel` path without a leading slash is rejected as invalid. A binding on a property defined as a fixed list fails validation. Those are the safe ones, because you find out.

The silent ones are anything the renderer can read as "not yet" or "empty".

![Comparison: mistakes that fail loudly, such as an unregistered catalogue id or a binding on a fixed-list property, against mistakes that fail silently, such as a path binding, a child id typo or an unknown status.](/figures/a2ui-mistakes-that-fail-silently/loud-or-silent.png "wide: Validation catches the left column. Nothing catches the right one unless you look.")

## Why does a {"path"} binding validate but never resolve?

In protocol 1.0, a data binding uses `@path`. This is from our schedule example, where a Stat takes its number from the data model:

```json
{
  "id": "s1",
  "component": "Stat",
  "label": "Going out",
  "value": { "@path": "/counts/out" }
}
```

Earlier versions of the protocol used `path`. The 1.0 schema still accepts an object with either key, so `{"path": "/counts/out"}` passes validation. But the 1.0 resolver only looks for `@path`. The binding never resolves, and the Stat renders without its number.

The trap has a twist. A template child list, which repeats a component once per item in an array, still uses `path`:

```json
"children": { "componentId": "item", "path": "/items" }
```

Write `@path` there and validation fails, which is at least loud. So the rule is `@path` for values, and `path` only in a template list.

## What happens when a child id doesn't match?

A Card lists its children by id. In the schedule example the root Card has `"children": ["stats", "list", "actions"]`. Change `"stats"` to `"stat"` and the renderer can't tell a typo from a component that is still on its way. It draws a placeholder that renders nothing and waits for a component called `stat` that never comes.

The root works the same way. A surface renders from a component with the id `root`, and the protocol says one component must have it. Call it `main` and the surface stays blank.

The React renderer does report an unresolved child through the surface's `onError`. That only helps if something is listening. Our own article demo collects processing errors and writes them to the console with `console.warn`, and it doesn't pass an `onError` to the surface, so a missing child would show up nowhere. Wire it up.

## Why does a list show blank fields?

Inside a template, bindings are relative to the item. Our ContentItem template reads `{"@path": "kind"}`, with no leading slash, so for each entry in `/items` it reads that entry's `kind`. Write `{"@path": "/kind"}` and the path is resolved from the root of the data model instead, where there is no `kind`. The data model returns nothing for a path it doesn't have. There's no error.

The same applies to any absolute path with a typo. `{"@path": "/count/out"}` instead of `/counts/out` gives an empty Stat, silently.

You can see both kinds of path in the live surface below. Switch to **Messages**: the Stats use absolute paths, the ContentItem template uses relative ones.

{{a2ui schedule}}

## Why is a status the wrong colour?

This one we made for ourselves. A property defined as a fixed list rejects a binding, so a status that comes from data, inside a list, can't be an enum. We made it a `DynamicString` and listed the allowed values in its description:

```ts
status: S.DynamicString.describe("REF:#/$defs/DynamicString|One of: idea, draft, needs review, approved, scheduled, published"),
```

The component then maps the value to a badge tone:

```ts
const tone = STATUS_TONE[status] ?? "neutral";
```

That swaps a loud failure for a quiet one. If the agent sends "In review" instead of "needs review", nothing rejects it. The item renders with a neutral pill instead of the pink one that says it needs someone.

The pattern repeats across the catalogue. An unknown `kind` on a ContentItem gets a generic circle icon. An unknown provider `logo` on a MetricRow leaves a blank space. A ListItem `tone` outside its list falls back to neutral. A MetricRow only draws its bar when the value is digits followed by `%`, so "70 %" or "70.5%" shows the figure without the bar. A Link with an empty `href` renders nothing at all.

Falling back is the right behaviour for a user: a grey pill beats a broken screen. It's the wrong behaviour for finding mistakes, so the checking has to happen somewhere else.

## How do you catch silent A2UI failures?

None of these checks needs anything clever. They need to exist.

![Checklist for catching silent A2UI failures: bindings use @path, every child id resolves, one component is called root, every data path exists, free-text values are in their allowed list, onError is wired up, and someone looks at the result.](/figures/a2ui-mistakes-that-fail-silently/catch-them.png "wide: The checks we'd run on every example surface.")

- **Lint the bindings.** Any object with a `path` key and no `componentId` is a mistake in 1.0.
- **Resolve every child id.** Collect the ids in each `updateComponents`, check that every child reference is among them, and check that one is `root`.
- **Check every absolute data path** against the data model you send, and remember that template paths are relative.
- **Check free-text values against their allowed list.** Our descriptions already list them in a fixed form, so a test can read them.
- **Treat any error as a failure.** The message processor returns its errors, and the surface reports render errors through `onError`. Fail the test on either.
- **Watch what goes back.** An action context with a wrong path sends the agent an empty value. Our demos show a "Sent back to the agent" log for exactly this.
- **Look at it.** We render every example in the browser before it goes on the site. Validation, as we said in the catalogue piece, won't tell you a surface makes sense.

The first five can run in CI on every example and every catalogue change. The last two need a person, which is the point of [the designer as editor](/articles/the-designer-as-editor).

## What to take from this

- A2UI validation checks shape, not meaning.
- Use `@path` for bound values, and `path` only in template child lists.
- A child id or root that doesn't match renders nothing, with no error unless you listen for one.
- Template paths are relative to the item. A wrong path returns nothing.
- Free-text props with fallbacks hide typos, so test the values.
- Wire up `onError`, and look at every surface before a user does.

The protocol is doing what it should: tolerating partial, streamed input. The cost is that a mistake and a delay look the same. Tests are how you tell them apart.
