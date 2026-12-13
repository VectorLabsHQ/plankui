# PlankUI Icons

6,039 outline icons for [PlankUI](https://plankui.com) on a 24 px grid: one stroke weight, round caps and joins.
React components and plain SVG. MIT licence, by Vector Labs.

The drawings are from [Hugeicons](https://hugeicons.com)' free Stroke Rounded set (MIT, © Hugeicons). PlankUI picks
one for each name and adds the components and hover motion.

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

## How it works

The set is every drawing in Hugeicons' free Stroke Rounded set, in Hugeicons' own 59 categories and with its
search words. `src/icons.mjs` lists the 543 names of our own that stay stable across releases, and
`src/huge-map.mjs` says which Hugeicons icon each takes (unlisted names take the same name). Every other
Hugeicons icon joins under its Hugeicons name; one whose name is already ours with another drawing comes in as
`<name>-alt`. `node scripts/import-hugeicons.mjs <unpacked @hugeicons/core-free-icons>` reads the package and
Hugeicons' icon index (categories and search words, from `https://hugeicons.com/api/icons`, or a saved copy as
the second argument) and writes `src/hugeicons.mjs`. `node scripts/build-icons.mjs` (from the PlankUI root,
also run by `npm run build`) checks it and writes:

- `svg/<name>.svg`, one file per icon
- `lib/index.js`, `lib/index.d.ts` and `lib/icons.json`, the package (ESM, React 18 and 19, no JSX at runtime)
- `../src/icons/index.tsx`, the same components for the PlankUI site, and `../src/icons/list.ts`, the Icons page's data
- `lib/motion.css` and `../src/icons/motion.css`, the hover keyframes, from the motion map in `src/motion.mjs`
- `../icons-native/lib/`, the React Native package `@plankui/icons-native`: one file per icon, drawn with react-native-svg
- `../../plankui-mobile/src/icons.tsx`, the 21 glyphs PlankUI Mobile's own components draw

To add an icon: add its row to `src/icons.mjs`, map it in `src/huge-map.mjs` if the Hugeicons name differs,
then run the import and the build.

## Publish an update

1. Edit `src/icons.mjs` and `src/huge-map.mjs`, run the import, then run `npm run icons` in the PlankUI root and check `/docs/icons`.
2. Bump `version` in `icons/package.json` and run `npm run icons` again (the version is stamped into `lib/`).
3. From `icons/`: `npm publish --access public`.
4. The first time, set `ICONS_PUBLISHED = true` in `src/site/config.ts`. PlankUI's components import `@plankui/icons`, so until then `npm run deploy` and `scripts/export-public.mjs` stop with a reminder (`scripts/check-icons-published.mjs`): a deploy before the package exists would break `plankui add`.
