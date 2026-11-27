---
title: Tool descriptions agents actually use
description: An agent picks an MCP tool from its name, description and input schema, and nothing else. Say when to use the tool and when not to, what it returns and what it changes. Describe every parameter, use enums, write errors that say what to do next, and keep the list short.
series: AI in the design process
pubDate: 2026-11-27
draft: true
related: []
products: [design-system-mcp-guide, mcp-for-designers]
keywords: [MCP tool descriptions, model context protocol, MCP server, tool design, AI agents, input schema, tool errors, design system MCP, Claude Code, AI in design]
carousel:
  hook: "Agents choose tools by reading. Write for them."
  problem: "An agent only sees a tool's name, description and input schema. If those are vague, it picks the wrong tool, guesses the inputs, or ignores your server entirely."
  points:
    - { icon: Signpost, title: "Say when, and when not", body: "One line on what the tool does, then when to use it, when to use another tool instead, what it returns and what it changes." }
    - { icon: ListFilter, title: "Describe every parameter", body: "Give each input a description and an example. Where there's a fixed set of values, use an enum instead of a free string." }
    - { icon: MessageSquareWarning, title: "Errors that say what next", body: "Not just invalid input. Say what was wrong, what was close, which tool to call and whether anything changed." }
    - { icon: Boxes, title: "Fewer tools, chosen better", body: "Every tool is read on every request. Merge near-duplicates, drop what nobody calls and fill in values with one right answer." }
  takeaways: ["Write descriptions for a literal reader", "When not to is the key line", "Enums beat free strings", "Every error names the next step"]
  caption: >
    An agent picks a tool by reading three things: its name, its description and its
    input schema. Nothing else.


    So when a design system MCP server gets ignored, or an agent calls the wrong tool
    with made-up arguments, the problem is usually the writing, not the model.


    The descriptions that work say what the tool does in one line, then when to use
    it, when to use something else instead, what comes back and whether anything
    changes. Every parameter gets a description and an example, and fixed choices are
    enums.


    Errors matter just as much. "Invalid input" is a dead end. "No component called
    Buton. Did you mean Button?" gets the agent there on the next call.


    And keep the list short. Every tool you add is one more for the agent to read.


    With a before and after example:
    pebbleinteractive.com/articles/tool-descriptions-agents-actually-use


    #MCP #AIAgents #DesignSystems #AIinDesign
---

An agent decides which MCP tool to call, and what to pass it, from three things: the tool's name, its description and its input schema. It doesn't see your code, your README or your intentions. So the description has to do the work a colleague would do by explaining: what the tool is for, when to use it, when to use something else, what comes back and whether it changes anything. Add a description and an example to every parameter, use enums for fixed choices, return errors that say what to do next, and keep the number of tools small.

## Why do agents pick the wrong tool?

Because the text they choose from is thin. The MCP specification gives every tool a `name`, an optional `title`, a `description` and an `inputSchema`, a JSON Schema for its arguments. When a person asks for something, the agent compares the request against those descriptions and picks the best match.

If a server has `get_data`, `fetch_info` and `lookup`, each described in five words, the agent has no real basis to choose. It guesses, or it skips your server and answers from memory. That is the same failure we described in [design system docs for people and AI agents](/articles/design-system-docs-for-people-and-ai-agents): a reader that takes every word literally and can't ask questions. Tool descriptions are documentation for that reader, in the smallest space you'll ever write in.

## What goes in a tool description?

Five things, in this order, with the most important first.

![Checklist of what a tool description should say: what it does, when to use it, when not to and what instead, what it returns, and what it changes.](/figures/tool-descriptions-agents-actually-use/what-to-say.png "wide: Five things every tool description should say.")

- **What it does.** One plain sentence, starting with a verb.
- **When to use it.** The situation, in the words a person might use when asking.
- **When not to, and what to use instead.** The most useful line for an agent choosing between similar tools. "If you don't know the exact name, call `list_components` first."
- **What it returns.** The shape and format, so the agent knows what it will get and how much.
- **What it changes.** Read-only, or does it write, send or delete something? Say so in words. MCP also has annotations such as `readOnlyHint` and `destructiveHint`, but the specification treats them as hints a client shouldn't trust from servers it doesn't know, so don't rely on them alone.

Name the tool so it reads as an action: `get_component`, `search_guidance`, `create_variable`. The specification recommends letters, digits, underscores, hyphens and dots, up to 128 characters. A shared prefix, as Figma Console MCP does with `figma_`, helps an agent tell your tools apart from another server's when several are connected.

## What does a good definition look like?

Here's an example we've written for this article: a tool that returns one component's documentation from a design system server. First, the kind of definition we often see.

```json
{
  "name": "component",
  "description": "Gets component data.",
  "inputSchema": {
    "type": "object",
    "properties": { "name": { "type": "string" } }
  }
}
```

The agent doesn't know what "data" means, whether to call this before or after building something, what a valid name looks like, or whether it's safe to call. Here's the same tool, rewritten.

```json
{
  "name": "get_component",
  "description": "Get the documentation for one design system component: what it's for, when to use it and when not to, its props and variants, and a correct code example. Call this before writing UI that uses the component. If you don't know the exact name, call list_components first. Read-only. Returns Markdown.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "name": {
        "type": "string",
        "description": "Component name exactly as list_components returns it, for example \"Button\" or \"EmptyState\"."
      },
      "section": {
        "type": "string",
        "enum": ["usage", "props", "examples", "all"],
        "default": "all",
        "description": "Which part of the documentation to return. Use \"props\" when you only need the API."
      }
    },
    "required": ["name"],
    "additionalProperties": false
  }
}
```

It's longer, but every added sentence answers a question the agent would otherwise guess at.

## How should you describe parameters?

As carefully as the tool. Every property gets a `description`, and most get an example of a valid value. If a value has to match something from another tool, such as a component name or a token path, say which tool it comes from.

Where there's a fixed set of choices, use an `enum`. A free string called `size` invites "medium", "md", "M" and "regular". An enum of `["sm", "md", "lg"]` gives one right answer. Mark what's required, set sensible defaults and set `additionalProperties: false`, so invented arguments fail early.

If a value has only one right answer, don't ask for it at all. In a small agent harness we've been building for A2UI, the tool that renders a surface fills in the protocol version and catalogue ID itself instead of asking the model for them and failing when it gets them wrong. The same tool's description says the order messages must arrive in, because that's the mistake an agent would otherwise make.

## What should an error message say?

What went wrong, what was close, and what to do next. The MCP specification separates protocol errors, such as an unknown tool, from tool execution errors, which come back as a normal result with `isError: true`. It says execution errors should carry feedback the model can use to correct itself and try again, and that clients should pass them on to the model.

![Comparison of error messages: dead ends like Error, Invalid input, 404 Not Found and Something went wrong, against next steps like naming the missing component, suggesting the nearest match, naming the tool to call and saying nothing was changed.](/figures/tool-descriptions-agents-actually-use/errors-that-help.png "wide: An error is an instruction for the next call.")

So instead of "Not found":

> No component called "Buton". Did you mean "Button"? Call list_components to see every name. Nothing was changed.

Our A2UI harness does the same. When a message wouldn't render, the call fails with the validation error and the description tells the agent to fix it and call again. A theme tool that's called with nothing to change replies "Pass at least one of theme, accent or radius." Each error names the next step.

Keep successful results short too. If the agent wrote the content, it only needs to know it worked: "Rendered the surface. The user can see it now."

## How many tools is too many?

Fewer than you think. Every tool's name, description and schema is part of what the agent reads on each request, so each one costs space and adds a chance of choosing wrong.

- **Merge near-duplicates.** Three tools that fetch a component's usage, props and examples are one tool with a `section` enum.
- **Build for tasks, not endpoints.** `search_guidance` that answers "can I use a modal here?" beats exposing every table in your docs.
- **Drop what nobody calls.** Check the logs.
- **Group the rest.** Figma Console MCP has well over a hundred tools; recent versions list a core set first and load the others in groups when a task needs them.

The starter server in our [MCP for your design system](/products/design-system-mcp-guide) guide has four tools: `list_components`, `get_component`, `get_tokens` and `search_guidance`. All read-only. That covers most of what an agent needs to build with a design system.

## How do you know it's working?

Test it like a new starter, the same way you'd test the docs. Connect the server, give an agent a realistic task such as "build a settings page with our components", and watch which tools it calls and with what. Every wrong choice points at a description that didn't say enough. Fix the wording, not the prompt, and run it again. We compare two servers that get this right in different ways in [official Figma MCP vs Figma Console MCP](/articles/figma-mcp-vs-figma-console-mcp).

## What to take from this

- The name, description and schema are all an agent knows about a tool.
- Say what it does, when to use it, when not to, what it returns and what it changes.
- Describe every parameter, use enums for fixed choices, and don't ask for values with one right answer.
- Every error names the next step and says whether anything changed.
- Keep the tool list short, and test it with a real task.
