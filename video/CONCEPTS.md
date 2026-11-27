# Video concepts

Headless videos: screens, steps, code and real case-study recordings, narrated in Ali's ElevenLabs voice. No camera needed. Every one is made with the pipeline in this folder (see `.claude/skills/pebble-video/SKILL.md`). Scripts in `scripts/` stay `approved: false` until Ali signs them off.

Scene types available: `title`, `statement`, `points`, `steps` (numbered, revealed one by one), `code` (a code panel whose lines appear as the voice walks through them, with `highlight` lines), `media` (image or MP4 from `site/public/` or `video/assets/`), `quote`, `end`.

## Ready to preview

| Script | Format | Built from |
|---|---|---|
| `scripts/name-tokens-for-what-they-do.yaml` | 60–75s short, code and steps | Article: Name tokens for what they do |
| `scripts/a2ui-path-binding.yaml` | 30–45s micro-tip, code | A2UI notes; pairs with the draft A2UI mistakes article |
| `scripts/smart-pension-keystone.yaml` | 45–60s case study, screen recording | Smart Pension case study |
| `scripts/why-ai-prototyping-needs-a-design-system.yaml` | existing | Article |
| `scripts/pebble-content-engine.yaml` | existing | Behind the scenes |

Preview any of them with the free local voice:

```bash
cd video && pnpm video <slug> --preview
```

## Series ideas

### 1. One-minute token tips (code)
One rule per video, shown in a `code` scene with the before and after. Feeds the token products.
- Name the job, not the colour (scripted)
- Never put the mode in the name (`color.dark.background` vs one name, many modes)
- `$description` on every semantic token, and why AI tools need it
- Renaming a token without breaking anyone: alias, deprecate, remove
- One token source, three platforms: the same token as CSS, Swift and Kotlin output, side by side

### 2. A2UI tips that save an afternoon (code)
Each one a silent failure, shown broken then fixed. Pairs with the draft article *The A2UI mistakes that fail silently*.
- `path` vs `@path` (scripted)
- Template child lists: `componentId` and `path`
- Enum props can't be bound
- Duplicate or missing component IDs
- Replaying a surface from its messages (screen capture of the article's live demo Replay button)

### 3. Case study shorts (screens)
One per case study, 45–60s, from the published case study only: the brief, what we did, where it is now. Real recordings already in `site/public/work/`.
- Smart Pension: Keystone (scripted, uses `smartpension-keystone-trimmed.mp4`)
- Pocket Films: one token foundation (uses `pocketfilms-demo.mp4`)
- Glint, BrightLocal, Metadvice, Deceptive Patterns: screenshots and steps

### 4. Prompt to prototype (screen recording, the strongest one for "AI prototyper")
A real session, speed-ramped: a prompt goes in, Grade components come out, the prototype is checked against the design system and opened as a pull request. Voiceover explains each decision. Needs one screen recording by Ali (QuickTime is fine), dropped into `video/assets/`, then cut into `media` scenes. 16:9 for YouTube, plus a 60s short.

### 5. Same prompt, with and without a design system (split screens)
Two outputs from one prompt: generic vs built on Grade tokens and components. Statement scene, two `media` scenes, then the checklist. Pairs with *Why AI prototyping needs a design system*.

### 6. Theme switch (automated capture)
One screen cycling light, dark and high contrast, captured headlessly with Playwright's `recordVideo` against the local site. No manual recording. Pairs with *Light, dark and high contrast*. The same capture tool could later record any page for case-study shorts.

### 7. AGENTS.md in 60 seconds (code)
The sections an agent reads before touching a design system repo, revealed line by line. Pairs with the draft *Writing an AGENTS.md for your design system*.

### 8. Figma MCP vs Figma Console MCP (steps)
What each is for, in two `steps` scenes and a verdict. Pairs with the article.

### 9. What an AI prototyper actually does (16:9 explainer)
Three to five minutes for YouTube, built from the draft article of the same name, with case-study screens. This is the one to link from LinkedIn and both websites for the "Brighton AI prototyper" positioning: YouTube videos are often cited in AI answers.

### 10. Audio editions
Every published article as narration only (`out/<slug>-narration.mp3`), embedded on the article page and published as a Substack podcast feed later.

## Formats per channel

| Channel | Format | Notes |
|---|---|---|
| LinkedIn | 9:16 or 4:5 native upload, captions burned in | Upload the MP4 itself, not a YouTube link |
| YouTube | 16:9 explainer, plus 9:16 as Shorts | Title and description carry the keywords; link the article |
| Instagram Reels / TikTok | 9:16 short | Same file as LinkedIn |
| Article page | 16:9 at the top, audio player | The canonical home |

Say in every published video's description that the narration is an AI version of Ali's voice.
