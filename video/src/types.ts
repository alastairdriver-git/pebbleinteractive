export type Word = { text: string; start: number; end: number };
export type Voiced = { audio: string | null; duration: number; words: Word[]; clip?: boolean; ar?: number };

export type Scene = {
  type: "title" | "points" | "steps" | "media" | "code" | "quote" | "statement" | "end" | "clip" | "swatches" | "compare";
  say?: string;
  hold?: number; // seconds, for scenes with no narration
  // title
  eyebrow?: string;
  title?: string;
  kicker?: string;
  // points
  heading?: string;
  points?: string[];
  // steps (numbered, revealed one by one like points)
  steps?: string[];
  // code: a code panel whose lines reveal across the narration
  filename?: string;
  code?: string;
  highlight?: number[]; // 1-based line numbers to pick out in the accent colour
  // swatches: a colour ramp revealed step by step
  swatches?: { color: string; label: string; note?: string; dark?: boolean }[];
  // compare: two panels side by side, left then right
  left?: { label: string; items: string[]; bad?: boolean };
  right?: { label: string; items: string[]; bad?: boolean };
  // clip: full = the talking head fills the whole frame (hooks, sign-offs)
  full?: boolean;
  // clip: camera moves. push = slow zoom-in across the clip; punch = jump-cut
  // closer at each sentence break (true = automatic, or a list of 0-1 positions).
  push?: boolean;
  focusX?: number; // clip: horizontal focus 0-1 for cropping (vertical shorts), default 0.5
  lower?: { title: string; subtitle?: string }; // clip: a lower third shown near the start
  punch?: boolean | number[];
  // clip: a talking-head video (src) that plays its own audio; `say` is its
  // line, for captions. `speaker` shows as a name tag. `insert` is another
  // scene that takes over the frame from `insert.at` (0-1 of the clip) while
  // the speaker shrinks to a corner and keeps talking.
  speaker?: string;
  insert?: Scene & { at?: number; pip?: boolean }; // pip: false = full cutaway, face hidden, voice continues
  // media
  src?: string; // path under the site's public folder, e.g. /work/glint/gl-wallets.png
  caption?: string;
  fit?: "cover" | "contain"; // media: contain shows the whole image or video (tall captures, pages)
  // quote / statement
  quote?: string;
  attribution?: string;
  text?: string;
  // end
  cta?: string;
  url?: string;
};

export type VideoProps = {
  meta: { title: string; eyebrow?: string; url?: string; series?: string };
  scenes: Scene[];
  voice: Voiced[];
  mode: "elevenlabs" | "preview";
};

export const FPS = 30;
export const LEAD = 0.35; // seconds of silence before each scene's narration
export const TAIL = 0.55; // after it
export const sceneFrames = (v: Voiced) => Math.round((v.clip ? v.duration : LEAD + v.duration + TAIL) * FPS);
