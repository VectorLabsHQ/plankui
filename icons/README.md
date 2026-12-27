# PlankUI Icons

6,164 icons for [PlankUI](https://plankui.com) on a 24 px grid, as outlines and in five more styles: solid, duotone,
two-tone, bulk and sharp. React components and plain SVG. MIT licence, by Vector Labs.

Browse, search and copy them at [plankui.com/docs/icons](https://plankui.com/docs/icons).

## Install

```bash
npm i @plankui/icons
```

For React Native, install [`@plankui/icons-native`](../icons-native): the same icons and names, drawn with
`react-native-svg`.

## Use

```tsx
import { SearchIcon, SettingsIcon } from "@plankui/icons";

export function Toolbar() {
  return (
    <div className="flex items-center gap-2">
      <SearchIcon className="size-4" />
      <SettingsIcon size={20} strokeWidth={1.5} title="Settings" />
    </div>
  );
}
```

Every icon is named after its file with `Icon` on the end (`arrow-right` → `ArrowRightIcon`).

| Prop | Default | What it does |
| --- | --- | --- |
| `size` | `24` | Width and height. A class such as `size-4` wins over it. |
| `strokeWidth` | `1.5` | Line weight on the 24 px grid. |
| `color` | `currentColor` | Stroke colour. |
| `title` | | Names the icon for screen readers. Without it (or `aria-label`) the icon is `aria-hidden`. |
| `...props` | | Passed to the `<svg>`: `className`, `style`, `ref`, events. |

Each SVG also has the class `plank-icon plank-icon-<name>`.

Plain SVGs are in `svg/` (`@plankui/icons/svg/arrow-right.svg`), and `icons.json`
(`@plankui/icons/icons.json`) lists every icon with its category, search words and shapes.
React is an optional peer, so Vue, Svelte or plain HTML projects can install the package for the
SVGs and the JSON without pulling in React.

### Styles

Each style is its own import with the same component names, so an app loads only the styles it uses:

```tsx
import { HomeIcon } from "@plankui/icons";
import { HomeIcon as HomeSolid } from "@plankui/icons/solid";

{active ? <HomeSolid size={24} /> : <HomeIcon size={24} />}
```

| Style | Import | Icons | What it looks like |
| --- | --- | --- | --- |
| Outline | `@plankui/icons` | 6,164 | Lines with round ends, the default |
| Solid | `@plankui/icons/solid` | 6,164 | Filled, details cut out; plain strokes are drawn heavier |
| Duotone | `@plankui/icons/duotone` | 6,031 | Outline over a soft fill |
| Two-tone | `@plankui/icons/twotone` | 6,016 | Outline with its details faded |
| Bulk | `@plankui/icons/bulk` | 6,031 | Soft filled body, full-strength details |
| Sharp | `@plankui/icons/sharp` | 6,164 | Outline with square corners and ends |

An icon that does not work in a style is not in it, and TypeScript reports the missing name: use the outline there.
Arrows, letters and other plain strokes have no area to fill, so their solids are the same lines, heavier. `strokeWidth` does nothing on solids.
In Duotone, Two-tone and Bulk an icon made only of lines gets one full line and the rest faded.

Plain SVG: `svg/<style>.svg` is one sprite per style, with a `<symbol>` per icon named after it.

### Hover motion

Every icon acts out what it is when pointed at: arrows step the way they point, a bell swings, a bin lifts
its lid, a check draws itself, a gear turns,
a chart rises, a coin flips. Import the stylesheet once and add `animated`:

```tsx
import "@plankui/icons/motion.css";
import { ArrowRightIcon } from "@plankui/icons";

<button>Continue <ArrowRightIcon className="size-4" animated /></button>
```

The motion plays once when the icon, or the link, button, tab or menu item around it, is hovered or focused
from the keyboard, and never with reduced motion. `icons.json` lists each
icon's motion.

