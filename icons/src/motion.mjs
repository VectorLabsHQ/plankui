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

export const MOTIONS = ["nudge-r", "nudge-l", "nudge-u", "nudge-d", "nudge-ur", "nudge-dr", "nudge-ul", "nudge-dl", "spin", "swing", "pop", "wiggle", "lift", "draw", "blink", "bob", "shake", "flip", "tilt", "grow", "shrink", "rise"];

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

/*
 * Every other icon moves as a whole. groups: motion → [names, origin?, turn?], read top to bottom;
 * an icon named in motion above keeps its own entry. Anything left takes its category's motion.
 */
const groups = [
  ["nudge-r", ["arrow-right-circle arrow-right-square chevron-right-circle forward skip-forward fast-forward redo indent align-right truck car bus train bike ship wind waves route activity git-commit toggle-left"]],
  ["nudge-l", ["arrow-left-circle arrow-left-square chevron-left-circle skip-back rewind undo reply reply-all outdent align-left toggle-right"]],
  ["nudge-u", ["arrow-up-circle arrow-up-square chevron-up-circle chevrons-up arrow-up-from-line sort-asc superscript sunrise bring-to-front footprints graduation-cap plug usb receipt"]],
  ["nudge-d", ["arrow-down-circle arrow-down-square chevron-down-circle chevrons-down arrow-down-to-line sort-desc subscript sunset send-to-back inbox-arrow droplet droplets stamp thumbs-down printer"]],
  ["nudge-ur", ["arrow-up-right-circle corner-up-right rocket-launch plane navigation line-chart chart-spline chart-scatter"]],
  ["nudge-dr", ["arrow-down-right corner-down-right trending-down shooting-star"]],
  ["nudge-ul", ["arrow-up-left corner-up-left"]],
  ["nudge-dl", ["arrow-down-left corner-down-left"]],
  ["bob", ["arrow-up-down chevrons-up-down"]],
  ["shake", ["arrow-left-right"]],
  ["grow", ["maximize expand focus scan crop move frame"]],
  ["shrink", ["minimize shrink minus"]],
  ["spin", ["repeat disc life-buoy orbit"], null, 360],
  ["spin", ["hourglass contrast sun-moon"], null, 180],
  ["spin", ["history"], null, -180],
  ["spin", ["blend radar dice chart-donut pie-chart compass crosshair user-cog"], null, 90],
  ["spin", ["snowflake flower sun-dim"], null, 60],
  ["flip", ["flip-horizontal shuffle contact id-card credit-card banknote dollar dollar-circle euro pound coins"]],
  ["blink", ["flip-vertical eye-off scan-face webcam camera camera-off"]],
  ["draw", ["check-check"]],
  ["swing", ["bell-off bell-dot"], [12, 3.5]],
  ["swing", ["medal award tag tag-plus anchor"], [12, 3]],
  ["wiggle", ["key scissors wrench hammer brush brush-vertical paintbrush pen-tool pipette eraser wand wand-sparkles spray-can ruler megaphone paint-roller paint-bucket pin pin-off mouse-pointer mouse-pointer-click magnet signpost umbrella flask utensils pizza gamepad mouse thermometer leaf tree sprout fish flame satellite-dish music radio watch scale help-circle bot user-search link-2 shirt gauge"]],
  ["tilt", ["italic globe telescope planet clock timer meh map"]],
  ["shake", ["alarm phone-call smartphone alert-octagon alert-square badge-alert shield-alert x-circle x-square ban mail-x file-x folder-x user-x calendar-x list-x filter-x shield-x heart-crack frown lock-keyhole phone-off wifi-off cloud-off zap-off power-off mic-off volume-off video-off image-off lightbulb-off star-off heart-off shield-off cloud-lightning bug unlink strikethrough battery-charging"]],
  ["lift", ["map-pin map-pin-check map-pin-off trophy crown keyboard"]],
  ["rise", ["bar-chart chart-column chart-area chart-bar chart-gantt signal sprout"], [12, 21]],
];

/** Categories of things rather than signs: their icons bob, where every other icon with no motion of its own pops. */
export const categoryMotion = Object.fromEntries(
  "users files-folders communications devices e-commerce buildings maps weather foods furnitures clothing games medical logistics kitchen gym education energy space islamic home crypto award emojis hands logos"
    .split(" ").map((c) => [c, "bob"]),
);

for (const [fx, [names], origin, turn] of groups)
  for (const name of names.split(" ")) if (!motion[name]) motion[name] = [fx, null, origin ?? null, turn ?? null];
