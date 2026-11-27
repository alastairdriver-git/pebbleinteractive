# Video direction

How Pebble videos look, sound and move, so every one feels like part of a series. Read with `CONCEPTS.md` (ideas) and `.claude/skills/pebble-video/SKILL.md` (how to build).

## The promise

Useful in under a minute, then point to the article. Every video teaches one thing someone can use today: a ramp they can build, a name they can fix, a theme they can test. The article is the "more".

## Three formats

| Format | Length | Who's on screen | Use it for |
|---|---|---|---|
| **Quick tip** | 15–45s | Voice only (Ali or Rae) over visuals | One rule, one visual: ramps, quizzes, before/after, code fixes |
| **Explainer** | 45–90s | Voice, with a face for the hook and sign-off | An article's argument in five beats |
| **Duet** | 60–90s | Ali and Rae trading lines (ElevenLabs Avatars) | Opinion, banter, myth-busting; the series' personality |

Mostly voice, sometimes a face. Faces earn attention at the start and trust at the end; the middle belongs to the thing being explained.

## Shot grammar

Four ways to show a speaker. Pick per line, not per video:

1. **Full screen** (`clip` with `full: true`). The face fills the frame. For the hook (first 3 seconds) and the sign-off. Captions sit on a dark gradient.
2. **Framed** (default `clip`). The face in a rounded frame on the brand ground. For conversational lines with nothing to show.
3. **Picture-in-picture** (`insert` with the default `pip`). The visual takes the frame and the speaker shrinks to a corner. For explaining something on screen (code, steps, ramps), where seeing who's talking helps.
4. **Cutaway** (`insert` with `pip: false`). The face goes, and the voice carries on over the visual. For punchlines, statements and big visuals ("Plausible ≠ usable", the theme capture).

The L-cut rule: cut to the visual partway through a line (`at: 0.3`–`0.5`), never at its start. The voice leads and the picture follows.

## Visual building blocks

`title`, `statement`, `points`, `steps`, `code`, `swatches` (colour ramps, step by step), `compare` (wrong vs right), `media` (screens, case-study images, captures; `fit: contain` for tall things), `quote`, `clip`, `end`. Real material beats illustration: case-study screens, the live demos (`tools/capture.mjs`), real token values.

## Pacing

- **Hook in 3 seconds:** a question, a claim, or a wrong thing on screen ("blue-500?").
- One idea per scene, **5–10 seconds** each. Nothing static for more than about 4 seconds: reveal points, steps and swatches as they're spoken.
- End on the article: "The full guide's at pebbleinteractive dot com", then a 3–4 second end card.

## Voice and character

- **Ali:** the expert and founder. Calm, plain, specific. Launches, offers, "why I made this".
- **Rae:** fictional co-host, Manchester voice. Quick, dry and funny. Explainers, quizzes, verdicts ("Plausible. Not usable."), product demos from the product page's claims. No testimonials or personal backstory presented as fact.
- **Catchphrases:** "Name the job, not the colour." "Plausible. Not usable." Sign-off: "Put it in the system." / "Not on the screen."
- **Humour:** hypothetical and about the work ("a button that says Submit-ish"), never about clients.

## Look

- Brand ground (ink), cream text, teal accent, pink for emphasis. Mona Sans. Pebble wordmark top left; a progress bar along the bottom.
- Captions always on, a few words at a time, the spoken word in teal.
- Both shapes from one script: 9:16 for LinkedIn, Shorts, Reels and TikTok; 16:9 for YouTube and the article page.

## Series ideas using this

- **Token tips:** ramps, naming quizzes, three tiers, deprecating safely.
- **Theme tests:** four themes, dark isn't inverted, focus rings in forced colours.
- **AI prototyping:** spot the three bugs, plausible vs usable, review like code.
- **A2UI tips:** silent failures, shown broken then fixed.
- **Walkthroughs** (next): `capture.mjs` recording real prototypes and demos, narrated by Ali.
