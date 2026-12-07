/*
 * PlankUI Icons hover motion, drawn by Vector Labs. MIT licence.
 *
 * Each entry: name → [motion, parts, origin, turn].
 *   motion  one of MOTIONS below (keyframes live in scripts/build-icons.mjs → motion.css)
 *   parts   indexes of the shapes that move; leave out (or null) to move the whole icon
 *   origin  [x, y] on the 24 grid that turns and scales pivot on; default the centre
 *   turn    degrees for spin; default 180
 * The motion acts out what the thing does: arrows step the way they point, a bell swings from its top,
 * a lid lifts, a check draws itself. Keep it small: 2 to 3 units of travel, under 0.7 s, played once per hover.
 */

export const MOTIONS = ["nudge-r", "nudge-l", "nudge-u", "nudge-d", "nudge-ur", "nudge-dr", "spin", "swing", "pop", "wiggle", "lift", "draw", "blink", "bob", "shake"];

export const motion = {
  /* Arrows step the way they point. */
  "arrow-right": ["nudge-r"],
  "arrow-left": ["nudge-l"],
  "arrow-up": ["nudge-u"],
  "arrow-down": ["nudge-d"],
  "arrow-up-right": ["nudge-ur"],
  "chevron-right": ["nudge-r"],
  "chevron-left": ["nudge-l"],
  "chevron-up": ["nudge-u"],
  "chevron-down": ["nudge-d"],
  "chevrons-right": ["nudge-r"],
  "chevrons-left": ["nudge-l"],
  "trending-up": ["nudge-ur"],
  "external-link": ["nudge-ur", [1, 2]],
  download: ["nudge-d", [0, 1]],
  upload: ["nudge-u", [0, 1]],
  "cloud-upload": ["nudge-u", [1, 2]],
  "cloud-download": ["nudge-d", [1, 2]],
  share: ["nudge-u", [0, 1]],
  "log-out": ["nudge-r", [1, 2]],
  "log-in": ["nudge-r", [1, 2]],
  send: ["nudge-ur"],
  "send-horizontal": ["nudge-r"],
  rocket: ["nudge-u"],
  "rocket-2": ["nudge-ur"],
  copy: ["nudge-dr", [0]],

  /* Things that turn. */
  refresh: ["spin", null, null, 180],
  "refresh-ccw": ["spin", null, null, -180],
  settings: ["spin", null, null, 90],
  cog: ["spin", null, null, 60],
  loader: ["spin", null, null, 360],
  plus: ["spin", null, null, 90],
  x: ["spin", null, null, 90],
  sun: ["spin", [1], null, 45],

  /* Things that swing or rock from a pivot. */
  bell: ["swing", null, [12, 3.5]],
  "bell-ring": ["swing", [0, 1], [12, 3.5]],
  "bell-plus": ["swing", null, [12, 3.5]],
  flag: ["swing", [1], [5, 4.75]],
  pencil: ["wiggle", null, [4, 19.75]],
  "pen-line": ["wiggle", [0], [4, 18.75]],
  edit: ["wiggle", [1], [10, 14.75]],
  search: ["wiggle", null, [10.75, 10.75]],
  moon: ["wiggle"],
  link: ["wiggle"],
  paperclip: ["wiggle", null, [12, 3.5]],

  /* Things that open, lift or draw. */
  trash: ["lift", [0, 1]],
  unlock: ["lift", [1]],
  gift: ["lift", [0, 3, 4]],
  check: ["draw", [0]],
  "check-circle": ["draw", [1]],
  "check-square": ["draw", [1]],
  eye: ["blink"],

  /* Things that react. */
  heart: ["pop"],
  "heart-pulse": ["pop"],
  star: ["pop"],
  sparkles: ["pop"],
  sparkle: ["pop"],
  "thumbs-up": ["wiggle", null, [5.5, 19.75]],
  bookmark: ["bob"],
  "zoom-in": ["pop"],
  "zoom-out": ["pop"],
  play: ["pop"],
  save: ["pop"],
  volume: ["pop", [1, 2], [12, 12]],
  mic: ["bob"],
  home: ["bob"],
  user: ["bob"],
  mail: ["bob"],
  inbox: ["bob"],
  lock: ["shake"],
  zap: ["shake"],
  "alert-circle": ["shake"],
  warning: ["shake"],
};
