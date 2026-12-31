<a href="https://plankui.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://plankui.com/readme/components-dark.jpg" />
    <img src="https://plankui.com/readme/components-light.jpg" alt="PlankUI component previews with charts, forms, menus and navigation" width="100%" />
  </picture>
</a>

# PlankUI

[![CLI version](https://img.shields.io/npm/v/plankui?label=CLI)](https://www.npmjs.com/package/plankui)
[![MCP version](https://img.shields.io/npm/v/%40plankui%2Fmcp?label=MCP)](https://www.npmjs.com/package/@plankui/mcp)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

<a href="https://www.producthunt.com/products/plankui?utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-plankui"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1324147&theme=light" alt="PlankUI on Product Hunt" width="250" height="54"></a>

**194 free React components and 75 ready-made blocks for Tailwind CSS v4.** Choose Radix UI or Base UI and copy the components into your project. Shared CSS variables power six themes, five styles, and light and dark mode.

[Website](https://plankui.com) · [Docs](https://plankui.com/docs) · [Component playground](https://plankui.com/docs/components) · [MCP setup](https://plankui.com/docs/mcp)

## Quick start

Run these commands in a React 19 project with Tailwind CSS v4.

```bash
npx plankui@latest init
npx plankui@latest add button select dialog
```

`init` saves your choice of Radix UI or Base UI and adds the shared styles and class helper. `add` copies the component source and installs its dependencies. See the [installation guide](https://plankui.com/docs/installation) for Vite, Next.js, React Router, and manual setup.

Already on shadcn? Every free component is also a shadcn registry item. Use `/r/shadcn/base/` for shadcn's base styles (the default) and `/r/shadcn/` for new-york and the radix styles:

```bash
npx shadcn@latest add https://plankui.com/r/shadcn/base/button.json
```

PlankUI's colours arrive as `plank-accent`, `plank-muted`, `plank-card` and `plank-ring`, so your shadcn components keep their look. See [With shadcn and v0](https://plankui.com/docs/installation#shadcn).

Run `npx plankui@latest list` to browse the catalog from your terminal. Works the same with `pnpm dlx`, `yarn dlx`, `bunx` or `deno run -A npm:`; the CLI installs dependencies with the package manager your project uses.

## Use PlankUI with an agent

The MCP server gives your agent component source, props, and usage examples. To connect it to Claude Code, run the following command.

```bash
claude mcp add plankui -- npx -y @plankui/mcp
```

For Cursor and other clients that use an `mcpServers` config, add the following entry.

```json
{
  "mcpServers": {
    "plankui": { "command": "npx", "args": ["-y", "@plankui/mcp"] }
  }
}
```

To teach any agent (Claude Code, Codex, Cursor, Copilot and others) how to use PlankUI, add the skills. They install two: `plankui` for React and Tailwind, and `plankui-mobile` for React Native and Expo apps built with [PlankUI Mobile](https://plankui.com/mobile):

```bash
npx skills add VectorLabsHQ/plankui
```

In Claude Code, the plugin installs the skill and the MCP server together:

```
/plugin marketplace add VectorLabsHQ/plankui
/plugin install plankui@plankui
```

The MCP server also serves PlankUI Mobile: its components, nine ready-made screens and the setup for an Expo app.

Try asking your agent to build a settings panel with PlankUI's Tabs, Switch, and Button. See the [MCP guide](https://plankui.com/docs/mcp) for setup in Codex, VS Code, and other clients.

## Repository layout

| Folder | Contents |
| --- | --- |
| [components/ui](components/ui) | Free components, including the Radix UI implementations |
| [components/base-ui](components/base-ui) | 28 dedicated Base UI implementations. The other components use shared source |
| [styles](styles) and [lib](lib) | Theme tokens, base styles, and the class helper |
| [templates](templates) | Complete screens built from PlankUI components |
| [cli](cli) | The `plankui` installer |
| [icons](icons) | PlankUI Icons, the `@plankui/icons` package: React components and SVGs |
| [icons-native](icons-native) | The same icons for React Native, the `@plankui/icons-native` package |
| [mcp](mcp) | The `@plankui/mcp` server and component registry |
| [skills/plankui](skills/plankui/SKILL.md) | The agent skill, also served as [AGENTS.md](AGENTS.md) |

## Browse components

Select a component to see its live preview and usage examples. Run its CLI command from your project to add it.

### Actions

| Component | Description | CLI command |
| --- | --- | --- |
| [Toolbar](https://plankui.com/docs/components/toolbar) | Group related actions with a shared label and regular Tab navigation. | `npx plankui@latest add toolbar` |
| [Icon button](https://plankui.com/docs/components/icon-button) | A compact icon-only action with a required accessible label. | `npx plankui@latest add icon-button` |
| [Button](https://plankui.com/docs/components/button) | A keycap with a real bottom edge. It lifts on hover and sinks when pressed. | `npx plankui@latest add button` |
| [Segmented control](https://plankui.com/docs/components/segmented) | One choice from a short set. A raised pill slides to the chosen option. | `npx plankui@latest add segmented` |
| [Dropdown menu](https://plankui.com/docs/components/dropdown-menu) | A menu of actions with shortcuts, checkable items and nested submenus. | `npx plankui@latest add dropdown-menu` |
| [Toggle](https://plankui.com/docs/components/toggle) | A two-state button for formatting and view options. | `npx plankui@latest add toggle` |
| [Toggle group](https://plankui.com/docs/components/toggle-group) | A set of toggles on one tray: one on at a time, or several. Arrow keys move between them. | `npx plankui@latest add toggle-group` |
| [Command](https://plankui.com/docs/components/command) | A searchable, keyboard-driven list of actions. CommandDialog wraps it in a modal with a hotkey. | `npx plankui@latest add command` |
| [Button group](https://plankui.com/docs/components/button-group) | Buttons fused into one row, for ranges and paired actions. | `npx plankui@latest add button-group` |
| [Copy button](https://plankui.com/docs/components/copy-button) | Copies a value and confirms with a check for a moment. | `npx plankui@latest add copy-button` |
| [Theme toggle](https://plankui.com/docs/components/theme-toggle) | Switch light and dark: a sliding switch, a three-way segmented control with system, or one icon button. | `npx plankui@latest add theme-toggle` |
| [Hold button](https://plankui.com/docs/components/hold-button) | A button that acts only after being held down, for steps that cannot be undone. Works with a held key too. | `npx plankui@latest add hold-button` |
| [Slide to confirm](https://plankui.com/docs/components/slide-confirm) | A handle dragged across a track to confirm a payment or another big step, with busy, done and failed states. | `npx plankui@latest add slide-confirm` |
| [Reaction bar](https://plankui.com/docs/components/reaction-bar) | Emoji reactions under a message or post: tap one to add yours, tap again to take it back. | `npx plankui@latest add reaction-bar` |
| [Split button](https://plankui.com/docs/components/split-button) | The usual action on the left and its variations behind the arrow. | `npx plankui@latest add split-button` |
| [Share button](https://plankui.com/docs/components/share-button) | Opens the phone's own share sheet, or a small menu with the link on a computer. | `npx plankui@latest add share-button` |
| [Like and save](https://plankui.com/docs/components/like-button) | A heart with a count, and a bookmark. Both answer at once and go back if saving fails. | `npx plankui@latest add like-button` |
| [Full screen](https://plankui.com/docs/components/fullscreen) | A button that makes one part of the page fill the screen. | `npx plankui@latest add fullscreen` |

### Forms

| Component | Description | CLI command |
| --- | --- | --- |
| [Checkbox card](https://plankui.com/docs/components/checkbox-card) | A whole card that toggles like a checkbox, for pick-any-number choices. | `npx plankui@latest add checkbox-card` |
| [Fieldset](https://plankui.com/docs/components/fieldset) | Group related form controls under a native legend. | `npx plankui@latest add fieldset` |
| [Textarea counter](https://plankui.com/docs/components/textarea-counter) | A multiline field that shows the character count and enforces a length limit. | `npx plankui@latest add textarea-counter` |
| [Native select](https://plankui.com/docs/components/native-select) | A styled browser select that keeps the platform’s own picker and keyboard behavior. | `npx plankui@latest add native-select` |
| [Input](https://plankui.com/docs/components/input) | A text field with optional leading and trailing slots. Pair it with Field for label, hint and error. | `npx plankui@latest add input` |
| [Textarea](https://plankui.com/docs/components/textarea) | A multi-line field that shares the input's border, focus ring and error states. | `npx plankui@latest add textarea` |
| [Select](https://plankui.com/docs/components/select) | A listbox for picking one value, with groups, labels and disabled options. | `npx plankui@latest add select` |
| [Checkbox](https://plankui.com/docs/components/checkbox) | A binary or indeterminate choice, for lists where many items can be on. | `npx plankui@latest add checkbox` |
| [Radio group](https://plankui.com/docs/components/radio-group) | One choice from a visible set. RadioCard wraps each option in a selectable panel. | `npx plankui@latest add radio-group` |
| [Switch](https://plankui.com/docs/components/switch) | An on and off setting that applies immediately. | `npx plankui@latest add switch` |
| [Slider](https://plankui.com/docs/components/slider) | Pick a value or a range by dragging. Pass two values for a range. | `npx plankui@latest add slider` |
| [Label and Field](https://plankui.com/docs/components/label) | A form label, and Field: label, control and hint or error in one, wired together for screen readers. | `npx plankui@latest add label` |
| [Combobox](https://plankui.com/docs/components/combobox) | A select with a search field, for option lists too long to scan. | `npx plankui@latest add combobox` |
| [Number input](https://plankui.com/docs/components/number-input) | A number field with step keys. Arrow keys step by one, Shift by ten. | `npx plankui@latest add number-input` |
| [Input OTP](https://plankui.com/docs/components/input-otp) | One-time code entry with auto-advance, paste support and grouped cells. | `npx plankui@latest add input-otp` |
| [Calendar](https://plankui.com/docs/components/calendar) | A month grid with event dots, disabled days and full keyboard navigation. | `npx plankui@latest add calendar` |
| [File upload](https://plankui.com/docs/components/file-upload) | A drop zone that is also a button, with a list of files and their progress. | `npx plankui@latest add file-upload` |
| [Date picker](https://plankui.com/docs/components/date-picker) | A field that opens a calendar, plus DateRangePicker with quick presets. | `npx plankui@latest add date-picker` |
| [Password input](https://plankui.com/docs/components/password-input) | A password field with a show and hide key and an optional strength meter. | `npx plankui@latest add password-input` |
| [Form](https://plankui.com/docs/components/form) | A form that checks its fields when it is sent, then again as people fix them. No extra packages. | `npx plankui@latest add form` |
| [Error summary](https://plankui.com/docs/components/error-summary) | What to fix, at the top of a long form. Each line takes people to its field. | `npx plankui@latest add error-summary` |
| [Masked input](https://plankui.com/docs/components/masked-input) | Adds the slashes, spaces and dashes of a fixed pattern while people type or paste. | `npx plankui@latest add masked-input` |
| [Time picker](https://plankui.com/docs/components/time-picker) | A list of times to pick from, with taken ones switched off. | `npx plankui@latest add time-picker` |
| [Month picker](https://plankui.com/docs/components/month-picker) | Picks a month and a year, with a first and last month if you need them. | `npx plankui@latest add month-picker` |
| [Duration input](https://plankui.com/docs/components/duration-input) | A length of time typed the way people say it: 1h 30m, 1:30 or 90. | `npx plankui@latest add duration-input` |
| [Time zone picker](https://plankui.com/docs/components/time-zone-picker) | Finds a time zone by city or offset, and shows what time it is there. | `npx plankui@latest add time-zone-picker` |
| [Survey scale](https://plankui.com/docs/components/survey-scale) | A question answered with a number, such as 0 to 10 for how likely people are to recommend you. | `npx plankui@latest add survey-scale` |
| [Avatar upload](https://plankui.com/docs/components/avatar-upload) | A profile picture people can change, drop a file on, or remove. | `npx plankui@latest add avatar-upload` |
| [Autocomplete](https://plankui.com/docs/components/autocomplete) | A text field that suggests as people type. They can pick a suggestion or keep their own words. | `npx plankui@latest add autocomplete` |
| [Tag input](https://plankui.com/docs/components/tag-input) | Type and press Enter or comma to add tags, with suggestions and a limit. | `npx plankui@latest add tag-input` |
| [Rating](https://plankui.com/docs/components/rating) | Stars as a radio group with hover preview, arrow keys and a read-only mode. | `npx plankui@latest add rating` |
| [Search field](https://plankui.com/docs/components/search-field) | A search input with a clear button, a focus shortcut and a loading state. Escape clears it. | `npx plankui@latest add search-field` |
| [Time field](https://plankui.com/docs/components/time-field) | A time input in segments. Arrows step, digits type, left and right move between hours, minutes and AM/PM. | `npx plankui@latest add time-field` |
| [Inline edit](https://plankui.com/docs/components/inline-edit) | Text that turns into a field when pressed. Enter saves, Escape puts the old text back. | `npx plankui@latest add inline-edit` |
| [Money input](https://plankui.com/docs/components/money-input) | An amount field that groups thousands while you type and gives back whole cents, in any currency. | `npx plankui@latest add money-input` |
| [Mention input](https://plankui.com/docs/components/mention-input) | A text box where @ opens a list of people, and your code gets the ids that were mentioned. | `npx plankui@latest add mention-input` |
| [Range histogram](https://plankui.com/docs/components/range-histogram) | A two-handle range with bars showing where the items are, so people do not filter down to nothing. | `npx plankui@latest add range-histogram` |
| [Signature pad](https://plankui.com/docs/components/signature-pad) | Sign by drawing or by typing a name. Drawings come back as a small SVG. | `npx plankui@latest add signature-pad` |
| [Shortcut recorder](https://plankui.com/docs/components/shortcut-recorder) | Press it, then press the keys. It refuses keys that would fire while typing and says what already uses a shortcut. | `npx plankui@latest add shortcut-recorder` |
| [Multi-select](https://plankui.com/docs/components/multi-select) | Pick several from a searchable list. Picks show as chips in the field and the list stays open. | `npx plankui@latest add multi-select` |
| [Transfer list](https://plankui.com/docs/components/transfer-list) | Two lists side by side. Tick items and move them across. | `npx plankui@latest add transfer-list` |
| [Filter builder](https://plankui.com/docs/components/filter-builder) | Rules people put together themselves, such as Status is Open and Amount is over 500, with a function that applies them. | `npx plankui@latest add filter-builder` |
| [Date and time picker](https://plankui.com/docs/components/date-time-picker) | One field for a day and a time, with a calendar and a time field in the panel. | `npx plankui@latest add date-time-picker` |
| [Rich text editor](https://plankui.com/docs/components/rich-text-editor) | Write with headings, lists, quotes, links and tables. Built on Tiptap, and gives you HTML. | `npx plankui@latest add rich-text-editor` |
| [Phone field](https://plankui.com/docs/components/phone-field) | A phone number with its country. It groups digits as people type, and a pasted + number picks its own country. | `npx plankui@latest add phone-field` |
| [Address form](https://plankui.com/docs/components/address-form) | A postal address that changes with the country: which lines it needs, what they are called and how a postcode looks. | `npx plankui@latest add address-form` |
| [Repeat picker](https://plankui.com/docs/components/repeat-picker) | Sets how often something happens and when it stops, says the rule back in words and shows the next dates. | `npx plankui@latest add repeat-picker` |
| [Opening hours](https://plankui.com/docs/components/opening-hours) | Hours for each day of the week, with breaks and nights past midnight, and a way to copy one day to the others. | `npx plankui@latest add opening-hours` |
| [Emoji picker](https://plankui.com/docs/components/emoji-picker) | Emoji by group, with search and the ones people used last. | `npx plankui@latest add emoji-picker` |
| [Input group](https://plankui.com/docs/components/input-group) | Text, a select, an input and a button in one border, with one focus ring. | `npx plankui@latest add input-group` |
| [Repeating rows](https://plankui.com/docs/components/list-input) | Rows of the same fields that people add, remove and put in order. | `npx plankui@latest add list-input` |
| [Content picker](https://plankui.com/docs/components/content-picker) | Looks and works like a select, but opens anything: seats, swatches or a map. | `npx plankui@latest add content-picker` |
| [Credit card input](https://plankui.com/docs/components/credit-card-input) | Card number, expiry and security code in one field, checked as people type. | `npx plankui@latest add credit-card-input` |
| [Listbox](https://plankui.com/docs/components/listbox) | A list of choices that stays open on the page, for one pick or several. | `npx plankui@latest add listbox` |
| [Date field](https://plankui.com/docs/components/date-field) | A date typed in parts, in the order people write it where they live. | `npx plankui@latest add date-field` |
| [Year picker](https://plankui.com/docs/components/year-picker) | Picks a year from pages of twelve. | `npx plankui@latest add year-picker` |
| [Conditional fields](https://plankui.com/docs/components/conditional-fields) | Fields that appear once an earlier answer calls for them. Hidden ones are never sent. | `npx plankui@latest add conditional-fields` |

### Overlays

| Component | Description | CLI command |
| --- | --- | --- |
| [Info tip](https://plankui.com/docs/components/info-tip) | A small info icon beside a label that explains it on hover or focus. | `npx plankui@latest add info-tip` |
| [Lightbox](https://plankui.com/docs/components/lightbox) | A grid of thumbnails that opens each image large, with previous and next. | `npx plankui@latest add lightbox` |
| [Dialog](https://plankui.com/docs/components/dialog) | A modal window that traps focus and returns it to the trigger when closed. | `npx plankui@latest add dialog` |
| [Popover](https://plankui.com/docs/components/popover) | Rich, interactive content anchored to a trigger. | `npx plankui@latest add popover` |
| [Tooltip](https://plankui.com/docs/components/tooltip) | A short label on hover or focus, with an optional key hint. Wrap your app in TooltipProvider. | `npx plankui@latest add tooltip` |
| [Drawer](https://plankui.com/docs/components/drawer) | A sheet that rises from the bottom with a grab handle. It follows the finger; drag it down or flick it to close. | `npx plankui@latest add drawer` |
| [Responsive dialog](https://plankui.com/docs/components/responsive-dialog) | A dialog on wide screens and a bottom drawer on phones, built from one set of parts. It stays open when the window crosses the breakpoint. | `npx plankui@latest add responsive-dialog` |
| [Sheet](https://plankui.com/docs/components/sheet) | A panel that slides in from an edge, for forms and details that keep page context. | `npx plankui@latest add sheet` |
| [Alert dialog](https://plankui.com/docs/components/alert-dialog) | A modal that interrupts to confirm an important or irreversible action. | `npx plankui@latest add alert-dialog` |
| [Hover card](https://plankui.com/docs/components/hover-card) | A preview of a linked person or page, shown on hover or focus. | `npx plankui@latest add hover-card` |
| [Popconfirm](https://plankui.com/docs/components/popconfirm) | A small question beside the button that was pressed, before anything happens. | `npx plankui@latest add popconfirm` |
| [Context menu](https://plankui.com/docs/components/context-menu) | The menu that opens on right-click or a long press. | `npx plankui@latest add context-menu` |
| [Snap drawer](https://plankui.com/docs/components/snap-drawer) | A bottom drawer that stops at set heights. Drag it, flick it, or use the arrow keys. | `npx plankui@latest add snap-drawer` |
| [Media dialog](https://plankui.com/docs/components/media-dialog) | A dialog that opens with a picture: news, a first visit or an offer. | `npx plankui@latest add media-dialog` |

### Feedback

| Component | Description | CLI command |
| --- | --- | --- |
| [Native meter](https://plankui.com/docs/components/native-meter) | Show a measured value within a known range, such as storage usage. | `npx plankui@latest add native-meter` |
| [Status indicator](https://plankui.com/docs/components/status-indicator) | A colored dot and text label for service health, availability or job state. | `npx plankui@latest add status-indicator` |
| [Toast](https://plankui.com/docs/components/toast) | Brief, non-blocking messages that can be swiped away. Mount Toaster once and call toast() from anywhere. | `npx plankui@latest add toast` |
| [Alert](https://plankui.com/docs/components/alert) | An inline message about the state of a page or section. | `npx plankui@latest add alert` |
| [Progress](https://plankui.com/docs/components/progress) | Linear progress for a task, and Meter, a cell meter for quotas. | `npx plankui@latest add progress` |
| [Skeleton](https://plankui.com/docs/components/skeleton) | A shimmering placeholder that holds the shape of content while it loads. | `npx plankui@latest add skeleton` |
| [Spinner](https://plankui.com/docs/components/spinner) | An indeterminate loading indicator that inherits the text colour. | `npx plankui@latest add spinner` |
| [Empty state](https://plankui.com/docs/components/empty-state) | What a list or page shows before it has content, with a way forward. | `npx plankui@latest add empty-state` |
| [Announcement](https://plankui.com/docs/components/announcement) | A dismissible card for product news, with one action. | `npx plankui@latest add announcement` |
| [Offline notice](https://plankui.com/docs/components/offline-notice) | Tells people the connection is gone, and for a moment that it is back. | `npx plankui@latest add offline-notice` |
| [Progress circle](https://plankui.com/docs/components/progress-circle) | A ring that fills to a value, with the percentage or your own content inside. | `npx plankui@latest add progress-circle` |
| [State view](https://plankui.com/docs/components/state-view) | One frame for loading, empty, error and ready. It glides between their heights, so the page below never jumps. | `npx plankui@latest add state-view` |
| [Comment pin](https://plankui.com/docs/components/comment-pin) | Comments pinned to a spot on a picture or page, each with its own thread. | `npx plankui@latest add comment-pin` |
| [Pull to refresh](https://plankui.com/docs/components/pull-to-refresh) | Pull a list down on a touch screen to fetch it again. A button does the same from the keyboard. | `npx plankui@latest add pull-to-refresh` |
| [Autosave](https://plankui.com/docs/components/autosave-indicator) | Saves once people stop typing, and says in one quiet line whether it worked. | `npx plankui@latest add autosave-indicator` |
| [Feedback widget](https://plankui.com/docs/components/feedback-widget) | A small button that asks how things are going, wherever people are in your app. | `npx plankui@latest add feedback-widget` |
| [Loading overlay](https://plankui.com/docs/components/loading-overlay) | Covers one part of a page while it saves or loads, and keeps it from being used. | `npx plankui@latest add loading-overlay` |

### Display

| Component | Description | CLI command |
| --- | --- | --- |
| [Direction](https://plankui.com/docs/components/direction) | Sets left-to-right or right-to-left for everything inside, including which way the arrow keys move. | `npx plankui@latest add direction` |
| [Figure](https://plankui.com/docs/components/figure) | Group an image, diagram, or code sample with a caption. | `npx plankui@latest add figure` |
| [Typewriter](https://plankui.com/docs/components/typewriter) | Types words letter by letter with a blinking caret, then deletes them and types the next. | `npx plankui@latest add typewriter` |
| [Text rotate](https://plankui.com/docs/components/text-rotate) | Swaps one word in a sentence on a timer, each new word rising into place. | `npx plankui@latest add text-rotate` |
| [Code block](https://plankui.com/docs/components/code-block) | A block of code with a file name, line numbers, marked lines and a copy button. | `npx plankui@latest add code-block` |
| [Timer](https://plankui.com/docs/components/timer) | A countdown or stopwatch with steady digits and start, pause and reset. | `npx plankui@latest add timer` |
| [Resizable panels](https://plankui.com/docs/components/resizable) | Two panels with a handle between them that you drag or move with the arrow keys. | `npx plankui@latest add resizable` |
| [Item](https://plankui.com/docs/components/item) | One row of a list: media, a title and description, and actions at the end. | `npx plankui@latest add item` |
| [Inline code](https://plankui.com/docs/components/inline-code) | Highlight short commands, identifiers, and code inside a sentence. | `npx plankui@latest add inline-code` |
| [Timestamp](https://plankui.com/docs/components/timestamp) | Display a date or time with a machine-readable value. | `npx plankui@latest add timestamp` |
| [Blockquote](https://plankui.com/docs/components/blockquote) | Set off a quotation with an accent rule and optional attribution. | `npx plankui@latest add blockquote` |
| [Scroll area](https://plankui.com/docs/components/scroll-area) | A keyboard-focusable region for scrolling lists or panels within a limited height. | `npx plankui@latest add scroll-area` |
| [Disclosure](https://plankui.com/docs/components/disclosure) | A single expandable section for shipping details, notes or other supporting information. | `npx plankui@latest add disclosure` |
| [Description list](https://plankui.com/docs/components/description-list) | A responsive list of labeled values for account details, specifications or summaries. | `npx plankui@latest add description-list` |
| [Card](https://plankui.com/docs/components/card) | A hairline-bordered surface with header, content and a footer strip. | `npx plankui@latest add card` |
| [Avatar](https://plankui.com/docs/components/avatar) | An image with initials as fallback, a presence dot, and an overlapping group. | `npx plankui@latest add avatar` |
| [Badge](https://plankui.com/docs/components/badge) | A compact label for status, version or category. | `npx plankui@latest add badge` |
| [Kbd](https://plankui.com/docs/components/kbd) | A keyboard key, for shortcuts in menus, tooltips and docs. | `npx plankui@latest add kbd` |
| [Separator](https://plankui.com/docs/components/separator) | A hairline between groups of content, horizontal or vertical. | `npx plankui@latest add separator` |
| [Marquee](https://plankui.com/docs/components/marquee) | A row of logos, cards or words that scrolls on its own and loops without a seam. Pauses on hover, stands still under reduced motion. | `npx plankui@latest add marquee` |
| [Read more](https://plankui.com/docs/components/read-more) | Long text clamped to a few lines, with a Read more button that only shows when the text is cut off. | `npx plankui@latest add read-more` |
| [Collapsible](https://plankui.com/docs/components/collapsible) | Shows and hides one section, growing smoothly to its height. For a list of sections, use Accordion. | `npx plankui@latest add collapsible` |
| [Aspect ratio](https://plankui.com/docs/components/aspect-ratio) | Keeps media at a fixed shape as the width changes. Images and video inside crop to fill it. | `npx plankui@latest add aspect-ratio` |
| [Table](https://plankui.com/docs/components/table) | Ruled data table parts with selectable rows and a sortable header button. | `npx plankui@latest add table` |
| [Stat](https://plankui.com/docs/components/stat) | One number with its label, change against a previous period and a sparkline. | `npx plankui@latest add stat` |
| [Chip](https://plankui.com/docs/components/chip) | A compact, removable token for filters and selections. | `npx plankui@latest add chip` |
| [Reveal](https://plankui.com/docs/components/reveal) | Children rise in one after another as they scroll into view, once. Charts inside wait for that moment too. | `npx plankui@latest add reveal` |
| [Count up](https://plankui.com/docs/components/count-up) | A number that springs to its new value once it is on screen. Still under reduced motion. | `npx plankui@latest add count-up` |
| [Virtual list](https://plankui.com/docs/components/virtual-list) | A list of thousands of rows that draws only the ones in view, and can load more at the end. | `npx plankui@latest add virtual-list` |
| [Carousel](https://plankui.com/docs/components/carousel) | Slides on a scroll-snap track with arrows, dots, swipe and arrow keys. | `npx plankui@latest add carousel` |
| [Timeline](https://plankui.com/docs/components/timeline) | A vertical list of events joined by a line, with icons and tones. | `npx plankui@latest add timeline` |
| [Divider](https://plankui.com/docs/components/divider) | A rule with an optional label, such as “or” between sign-in options or a date between messages. | `npx plankui@latest add divider` |
| [Data table](https://plankui.com/docs/components/data-table) | Search, column filters, sorting, row selection with bulk actions, and pages. | `npx plankui@latest add data-table` |
| [Sortable list](https://plankui.com/docs/components/sortable-list) | Rows people put in order by dragging, or with the arrow keys on the handle. | `npx plankui@latest add sortable-list` |
| [Image compare](https://plankui.com/docs/components/image-compare) | Two versions of a picture under one divider. Drag anywhere, or use the arrow keys. | `npx plankui@latest add image-compare` |
| [Text scramble](https://plankui.com/docs/components/text-scramble) | Letters settle into place from left to right, on arrival and whenever the text changes. | `npx plankui@latest add text-scramble` |
| [Data grid](https://plankui.com/docs/components/data-grid) | A table for long, wide data. Columns resize, move, pin and hide, rows group and open, and thousands of them scroll smoothly. | `npx plankui@latest add data-grid` |
| [Tree table](https://plankui.com/docs/components/tree-table) | A table whose rows open into more rows, for budgets, folders and parts lists. | `npx plankui@latest add tree-table` |
| [Overflow list](https://plankui.com/docs/components/overflow-list) | One line of tags, people or actions. The ones that do not fit move into a +3 menu. | `npx plankui@latest add overflow-list` |
| [Audio player](https://plankui.com/docs/components/audio-player) | Plays a recording: its shape, where you are in it, and a speed button. | `npx plankui@latest add audio-player` |
| [JSON viewer](https://plankui.com/docs/components/json-viewer) | Any data as a tree that folds, with search and a copy button for a value or its path. | `npx plankui@latest add json-viewer` |
| [Clickable card](https://plankui.com/docs/components/clickable-card) | A card that works as one link, with room for buttons that keep their own click. | `npx plankui@latest add clickable-card` |
| [Media overlay](https://plankui.com/docs/components/media-overlay) | Text and buttons over a picture, with a shade that keeps them readable. | `npx plankui@latest add media-overlay` |
| [Thumbnail](https://plankui.com/docs/components/thumbnail) | A small picture with its states: uploading, failed, missing and chosen. | `npx plankui@latest add thumbnail` |
| [Swipe actions](https://plankui.com/docs/components/swipe-actions) | A list row with buttons behind it. Swipe, drag with a mouse, or press Tab. | `npx plankui@latest add swipe-actions` |
| [Ruby text](https://plankui.com/docs/components/ruby-text) | Japanese or Chinese with small readings over it: furigana, bopomofo or pinyin. | `npx plankui@latest add ruby-text` |
| [Video player](https://plankui.com/docs/components/video-player) | Plays a video with captions, chapters, speed and full screen. Every control has a key. | `npx plankui@latest add video-player` |
| [Masonry](https://plankui.com/docs/components/masonry) | Items of different heights, packed without holes, in an order that still reads. | `npx plankui@latest add masonry` |
| [Number ticker](https://plankui.com/docs/components/number-ticker) | A number whose digits roll to their new place, like a meter. | `npx plankui@latest add number-ticker` |
| [Animated list](https://plankui.com/docs/components/animated-list) | A list whose rows glide when something is added, removed or put in another order. | `npx plankui@latest add animated-list` |
| [Heading](https://plankui.com/docs/components/heading) | A heading whose level and size are set apart. | `npx plankui@latest add heading` |
| [Text](https://plankui.com/docs/components/text) | Body text in the theme's sizes and tones. | `npx plankui@latest add text` |
| [Truncate](https://plankui.com/docs/components/truncate) | Cuts long text and shows all of it on hover or focus, but only when something is missing. | `npx plankui@latest add truncate` |
| [Highlight](https://plankui.com/docs/components/highlight) | Marks the words someone searched for inside a piece of text. | `npx plankui@latest add highlight` |
| [Visually hidden](https://plankui.com/docs/components/visually-hidden) | Text only for screen readers. | `npx plankui@latest add visually-hidden` |
| [Empty state art](https://plankui.com/docs/components/empty-art) | Eight quiet line drawings for lists and pages with nothing on them, in your theme's own colours. | `npx plankui@latest add empty-art` |

### Navigation

| Component | Description | CLI command |
| --- | --- | --- |
| [Skip link](https://plankui.com/docs/components/skip-link) | Let keyboard users bypass repeated navigation and jump to content. | `npx plankui@latest add skip-link` |
| [Tabs](https://plankui.com/docs/components/tabs) | Switch between views in place. Two variants: a tray with a sliding pill, and a line. | `npx plankui@latest add tabs` |
| [Accordion](https://plankui.com/docs/components/accordion) | Stacked sections that expand one or many at a time. | `npx plankui@latest add accordion` |
| [Navigation menu](https://plankui.com/docs/components/navigation-menu) | A site's top bar of links, where an item can open a panel of links with icons and descriptions. | `npx plankui@latest add navigation-menu` |
| [Bottom nav](https://plankui.com/docs/components/bottom-nav) | The tab bar a phone web app keeps at the bottom: icons with labels, badges and room for the home indicator. | `npx plankui@latest add bottom-nav` |
| [Breadcrumb](https://plankui.com/docs/components/breadcrumb) | Where the current page sits in the hierarchy, with links back up. | `npx plankui@latest add breadcrumb` |
| [Pagination](https://plankui.com/docs/components/pagination) | Move through pages of results, with gaps for long ranges. | `npx plankui@latest add pagination` |
| [Stepper](https://plankui.com/docs/components/stepper) | Progress through a multi-step flow, horizontal or vertical. | `npx plankui@latest add stepper` |
| [Sidebar](https://plankui.com/docs/components/sidebar) | App navigation that collapses to an icon rail, with sections, badges and tooltips. | `npx plankui@latest add sidebar` |
| [Table of contents](https://plankui.com/docs/components/table-of-contents) | On-this-page links that follow the reader, with a marker that moves to the section in view. | `npx plankui@latest add table-of-contents` |
| [App shell](https://plankui.com/docs/components/app-shell) | The frame of an app: top bar, sidebar and page, with a menu on phones and a skip link. | `npx plankui@latest add app-shell` |
| [Mega menu](https://plankui.com/docs/components/mega-menu) | A top bar with wide panels: columns of links and one featured card. On phones it becomes a menu with sections. | `npx plankui@latest add mega-menu` |
| [Page stack](https://plankui.com/docs/components/page-stack) | Pages that open over each other, as on a phone, with a way back. | `npx plankui@latest add page-stack` |
| [Back to top](https://plankui.com/docs/components/back-to-top) | A button in the corner that takes people back to the top of a long page. | `npx plankui@latest add back-to-top` |
| [Step progress](https://plankui.com/docs/components/step-progress) | Where people are in a few steps, on two slim lines. | `npx plankui@latest add step-progress` |
| [Link](https://plankui.com/docs/components/link) | A text link that keeps its underline and says when it opens a new tab. | `npx plankui@latest add link` |

### Utilities

| Component | Description | CLI command |
| --- | --- | --- |
| [Hooks](https://plankui.com/docs/components/hooks) | Six small hooks for things every app needs: media queries, breakpoints, the clipboard, storage, waiting and clicks outside. | `npx plankui@latest add hooks` |
| [Formatting](https://plankui.com/docs/components/format) | Numbers, money, dates, file sizes and lists written the way people in each country write them. | `npx plankui@latest add format` |
| [Keyboard shortcuts](https://plankui.com/docs/components/shortcuts) | One listener for the whole app, shortcuts that come and go with the screen, and a list of them behind the ? key. | `npx plankui@latest add shortcuts` |

### Charts

| Component | Description | CLI command |
| --- | --- | --- |
| [Bar chart](https://plankui.com/docs/components/bar-chart) | Rounded bars on a track. Bars grow in; hover or focus a bar for its value. | `npx plankui@latest add bar-chart` |
| [Pie chart](https://plankui.com/docs/components/pie-chart) | Slices of one whole, with each share in the legend. Hover or tab to a slice for its amount. | `npx plankui@latest add pie-chart` |
| [Histogram](https://plankui.com/docs/components/histogram) | Shows how values spread: how many fall into each range. Give it the raw numbers and it does the counting. | `npx plankui@latest add histogram` |
| [Bullet chart](https://plankui.com/docs/components/bullet-chart) | How far each number is, its target as a mark, and what counts as poor, fair and good behind it. | `npx plankui@latest add bullet-chart` |
| [Sparkline](https://plankui.com/docs/components/sparkline) | A small trend line for tables, stats and cards. | `npx plankui@latest add sparkline` |
| [Line chart](https://plankui.com/docs/components/line-chart) | Lines with a y axis and legend. Dash a series for targets or last period. Hover or arrow through points. | `npx plankui@latest add line-chart` |
| [Bar list](https://plankui.com/docs/components/bar-list) | Ranked rows with a bar behind each name, for top pages, sources or countries. | `npx plankui@latest add bar-list` |
| [Stacked bar chart](https://plankui.com/docs/components/stacked-bar-chart) | Bars split into parts that add up to a total, as amounts or as shares. Hover or focus a bar for its numbers. | `npx plankui@latest add stacked-bar-chart` |
| [Stage bars](https://plankui.com/docs/components/stage-bars) | Horizontal bars split into stages, such as a pipeline per rep or sleep phases per night. | `npx plankui@latest add stage-bars` |
| [Chart card](https://plankui.com/docs/components/chart-card) | The shell every chart card shares: title, number and change, the chart on a white panel, a footer. | `npx plankui@latest add chart-card` |
| [Steps card](https://plankui.com/docs/components/steps-card) | Daily steps against a dashed goal line. Days over the goal are lit. | `npx plankui@latest add steps-card` |
| [Most active days](https://plankui.com/docs/components/active-days-card) | Seven columns for the week with the busiest day lit and named. | `npx plankui@latest add active-days-card` |
| [Waffle chart](https://plankui.com/docs/components/waffle-chart) | A hundred squares, one for each percent. Easier to read than a pie when parts are close in size. | `npx plankui@latest add waffle-chart` |

### Blocks

| Component | Description | CLI command |
| --- | --- | --- |
| [Profile form](https://plankui.com/docs/components/profile-form) | Picture, name, username, email and a short text about a person. Save stays off until something changes. | `npx plankui@latest add profile-form` |
| [Notification settings](https://plankui.com/docs/components/notification-settings) | Which news reaches people, and how: a row for each topic, a column for each channel, and a switch to pause it all. | `npx plankui@latest add notification-settings` |
| [Delete account](https://plankui.com/docs/components/delete-account) | The last part of a settings page. Says what goes, offers a copy, and asks people to type a name first. | `npx plankui@latest add delete-account` |
| [Upgrade prompt](https://plankui.com/docs/components/upgrade-prompt) | Says what a bigger plan adds, at the moment someone meets a limit. As a card, or as one slim line. | `npx plankui@latest add upgrade-prompt` |
| [Bulk action bar](https://plankui.com/docs/components/bulk-action-bar) | Floats over a list once rows are picked, with what can be done to all of them. | `npx plankui@latest add bulk-action-bar` |
| [Maintenance page](https://plankui.com/docs/components/maintenance-page) | Shown while the site is off for work: why, for how long, and a button that looks whether it is back. | `npx plankui@latest add maintenance-page` |
| [Reviews](https://plankui.com/docs/components/reviews) | What buyers thought: the average, a bar for each number of stars that also filters, and the reviews. | `npx plankui@latest add reviews` |
| [Promo code](https://plankui.com/docs/components/promo-code) | A field for discount codes that starts as one quiet line, says why a code fails, and shows what each one gives. | `npx plankui@latest add promo-code` |
| [Wishlist](https://plankui.com/docs/components/wishlist) | Things people saved for later, with price drops, stock, and a way to hear when something is back. | `npx plankui@latest add wishlist` |
| [Order history](https://plankui.com/docs/components/order-history) | Past orders people can search and open, to track a parcel, buy again or get an invoice. | `npx plankui@latest add order-history` |
| [Task list](https://plankui.com/docs/components/task-list) | A checklist with progress, priorities, add and delete. Done tasks strike through. | `npx plankui@latest add task-list` |
| [Profile card](https://plankui.com/docs/components/profile-card) | A person at a glance: avatar and status, role, labelled details and contact actions. | `npx plankui@latest add profile-card` |
| [Invite members](https://plankui.com/docs/components/invite-members) | Invite by email, change each member's role, and copy a link that gives access. | `npx plankui@latest add invite-members` |
| [Page header](https://plankui.com/docs/components/page-header) | The top of an app page: breadcrumb, title, a line of description and the page's actions. | `npx plankui@latest add page-header` |
| [Activity feed](https://plankui.com/docs/components/activity-feed) | What people did and when, newest first, with avatars joined by a line. | `npx plankui@latest add activity-feed` |
| [Poll card](https://plankui.com/docs/components/poll-card) | A question to vote on; after voting it shows each option's share. | `npx plankui@latest add poll-card` |
| [Onboarding checklist](https://plankui.com/docs/components/onboarding-checklist) | Setup steps for a new account with progress; open steps link to where they are done. | `npx plankui@latest add onboarding-checklist` |
| [Plan usage](https://plankui.com/docs/components/plan-usage) | The current plan with a meter per limit that warns near the limit and turns red at it. | `npx plankui@latest add plan-usage` |
| [FAQ section](https://plankui.com/docs/components/faq-section) | A page section of questions and answers, one open at a time. | `npx plankui@latest add faq-section` |
| [Settings section](https://plankui.com/docs/components/settings-section) | A group of settings: a heading, then a row per setting with its label, help and switch. | `npx plankui@latest add settings-section` |
| [API keys](https://plankui.com/docs/components/api-keys) | A project's API keys, masked, with created and last-used dates, a create button and a confirmed revoke. | `npx plankui@latest add api-keys` |
| [Cookie consent](https://plankui.com/docs/components/cookie-consent) | A cookie banner with equal Accept and Reject buttons and a panel to choose each kind. | `npx plankui@latest add cookie-consent` |
| [Error page](https://plankui.com/docs/components/error-page) | A full-page error: the status large, what happened in plain words and a way out. | `npx plankui@latest add error-page` |
| [Comment thread](https://plankui.com/docs/components/comment-thread) | A thread of comments with a box to add one; ⌘ or Ctrl Enter posts. | `npx plankui@latest add comment-thread` |
| [Changelog](https://plankui.com/docs/components/changelog) | Release notes, newest first: version and date beside what is new, improved and fixed. | `npx plankui@latest add changelog` |
| [Account menu](https://plankui.com/docs/components/account-menu) | The signed-in user's menu: name and plan, a dark mode switch, links, another account and sign out. | `npx plankui@latest add account-menu` |
| [Applied filters](https://plankui.com/docs/components/applied-filters) | The filters in effect as removable chips, with clear all and a button to add more. | `npx plankui@latest add applied-filters` |
| [Billing history](https://plankui.com/docs/components/billing-history) | Past invoices in a table with date, what was billed, amount, a status badge and a PDF link. | `npx plankui@latest add billing-history` |
| [File list](https://plankui.com/docs/components/file-list) | A list of files with a type icon, a readable size, a note and a remove button. | `npx plankui@latest add file-list` |
| [Auth card](https://plankui.com/docs/components/auth-card) | Sign in, sign up and a one-time code step in one card. Uncontrolled, it hands you FormData. | `npx plankui@latest add auth-card` |
| [Stat cards](https://plankui.com/docs/components/stat-cards) | KPI cards: a grey shell, a lit icon tile, the number and a white footer with the change. | `npx plankui@latest add stat-cards` |
| [Product card](https://plankui.com/docs/components/product-card) | A shop product with picture, name, price and old price, rating, colour swatches and an Add to cart button that shows when it is added. | `npx plankui@latest add product-card` |
| [Cart summary](https://plankui.com/docs/components/cart-summary) | A cart with quantity steppers, remove, a promo code field, subtotal, discount, shipping, a live total and a Checkout button. | `npx plankui@latest add cart-summary` |
| [Order status](https://plankui.com/docs/components/order-status) | Where an order is, from placed to delivered, with the current step marked, a tracking number to copy, the delivery estimate and a help link. | `npx plankui@latest add order-status` |
| [Search results](https://plankui.com/docs/components/search-results) | Results for a query with a count heading, removable filter chips, matches highlighted with <mark> and an empty state that clears filters. | `npx plankui@latest add search-results` |
| [Integrations grid](https://plankui.com/docs/components/integrations-grid) | A searchable grid of apps filtered by category, each with a lettered tile, a one-line description and a Connect or Connected button. | `npx plankui@latest add integrations-grid` |
| [Members table](https://plankui.com/docs/components/members-table) | A team's people in a table with avatar, name, email, a role menu and last active, plus Invite and a confirmed remove. | `npx plankui@latest add members-table` |
| [Security sessions](https://plankui.com/docs/components/security-sessions) | Signed-in devices with place and last active, Sign out per device, a confirmed sign-out of all others and a two-factor switch. | `npx plankui@latest add security-sessions` |
| [Two-factor setup](https://plankui.com/docs/components/two-factor-setup) | Two-step sign-in in three steps: scan, check a code, save the recovery codes. | `npx plankui@latest add two-factor-setup` |
| [Share access](https://plankui.com/docs/components/share-access) | Who can open something: invite by email, change roles, and open or close the link. | `npx plankui@latest add share-access` |
| [Ticket picker](https://plankui.com/docs/components/ticket-picker) | Ticket types with quantities, what is left and a running total. | `npx plankui@latest add ticket-picker` |
| [Export data](https://plankui.com/docs/components/export-data) | Which rows, which columns and what kind of file, before a list leaves your app. | `npx plankui@latest add export-data` |
| [What's new](https://plankui.com/docs/components/whats-new) | A button in the header with a dot when there is news, and the news behind it. | `npx plankui@latest add whats-new` |
| [Help article](https://plankui.com/docs/components/help-article) | One page of help: the short answer, the steps, whether it helped, and where to go next. | `npx plankui@latest add help-article` |
| [Support thread](https://plankui.com/docs/components/support-thread) | One support request from start to end, with replies people see and notes they do not. | `npx plankui@latest add support-thread` |
| [Inbox with reading pane](https://plankui.com/docs/components/inbox-pane) | A list beside what is open. In a narrow place they take turns, with a way back. | `npx plankui@latest add inbox-pane` |

### AI

| Component | Description | CLI command |
| --- | --- | --- |
| [Citation](https://plankui.com/docs/components/citation) | A numbered source mark for AI answers that previews the source on hover. | `npx plankui@latest add citation` |
| [Chat message](https://plankui.com/docs/components/chat-message) | An incoming or outgoing message with author, time, and optional avatar. | `npx plankui@latest add chat-message` |
| [Composer](https://plankui.com/docs/components/composer) | A chat input with a light band that laps the rim while the agent works. | `npx plankui@latest add composer` |
| [Prompt suggestions](https://plankui.com/docs/components/prompt-suggestions) | Things to ask, for people who do not know where to begin: cards for an empty chat, or one quiet row above the field. | `npx plankui@latest add prompt-suggestions` |
| [Answer feedback](https://plankui.com/docs/components/answer-feedback) | Thumbs under an answer. A thumbs down counts straight away, then asks what was wrong. | `npx plankui@latest add answer-feedback` |
| [Thinking](https://plankui.com/docs/components/thinking) | A shimmering status line that cycles through an agent's steps. | `npx plankui@latest add thinking` |
| [Agent limits](https://plankui.com/docs/components/agent-limits) | Usage against plan limits. Bars turn amber at 80% and red at the limit, with a note. | `npx plankui@latest add agent-limits` |
| [Approval card](https://plankui.com/docs/components/approval-card) | Ask a person before an agent acts. After the choice, the card says what was decided. | `npx plankui@latest add approval-card` |
| [Tool call](https://plankui.com/docs/components/tool-call) | One step an agent took with a tool: its name, how it went, and the input and output on request. | `npx plankui@latest add tool-call` |
| [Code diff](https://plankui.com/docs/components/code-diff) | An edit to a file: removed and added lines with numbers, and long unchanged stretches folded. | `npx plankui@latest add code-diff` |
| [Sources list](https://plankui.com/docs/components/sources-list) | Where an answer came from: numbered links with the site and a short excerpt. Numbers match Citation marks. | `npx plankui@latest add sources-list` |
| [Context meter](https://plankui.com/docs/components/context-meter) | How full a model's context window is: a small ring for the composer, with what takes the space in a popover. | `npx plankui@latest add context-meter` |
| [Autonomy dial](https://plankui.com/docs/components/autonomy-dial) | Sets how much an agent may do alone, with the list of what that means changing as the handle moves. | `npx plankui@latest add autonomy-dial` |
| [Email draft](https://plankui.com/docs/components/email-draft) | An email an assistant wrote: switch its tone, edit it, and send it with a few seconds to change your mind. | `npx plankui@latest add email-draft` |
| [Chat thread](https://plankui.com/docs/components/chat-thread) | The frame around a chat. It follows a reply as it grows, stops when someone scrolls up, and counts new messages. | `npx plankui@latest add chat-thread` |
| [Markdown](https://plankui.com/docs/components/markdown) | AI replies drawn with PlankUI’s own headings, lists, tables and code blocks, also while they stream. | `npx plankui@latest add markdown` |
| [Dictation button](https://plankui.com/docs/components/dictation-button) | Turns speech into text with the browser’s own speech recognition, and hides itself where there is none. | `npx plankui@latest add dictation-button` |

### Marketing

| Component | Description | CLI command |
| --- | --- | --- |
| [Feature grid](https://plankui.com/docs/components/feature-grid) | A page section that lists what the product does: a heading, then one card per feature with an icon. | `npx plankui@latest add feature-grid` |
| [Logo cloud](https://plankui.com/docs/components/logo-cloud) | One line of text over a row of customer or partner logos that wraps on small screens. | `npx plankui@latest add logo-cloud` |
| [Stats section](https://plankui.com/docs/components/stats-section) | Two to four large figures, each with what it counts and how it was measured. | `npx plankui@latest add stats-section` |
| [Team section](https://plankui.com/docs/components/team-section) | The people behind a product: photo or initials, role, a line about them and their links. | `npx plankui@latest add team-section` |
| [How it works](https://plankui.com/docs/components/how-it-works) | A page section that explains a product in numbered steps, each with a title, a line of text and an optional small visual. | `npx plankui@latest add how-it-works` |
| [Blog section](https://plankui.com/docs/components/blog-section) | A page section of blog post cards with a topic filter, each with cover, tag, title link, excerpt, author, date and read time. | `npx plankui@latest add blog-section` |
| [Contact section](https://plankui.com/docs/components/contact-section) | A page section with a short contact form, with field errors and sending and sent states, beside the email, office area and hours. | `npx plankui@latest add contact-section` |
| [Pattern background](https://plankui.com/docs/components/pattern-background) | A quiet drawn pattern behind a section: grid, dots, lines, crosses, contours or planks. One small SVG that follows the theme. | `npx plankui@latest add pattern-background` |
| [Careers list](https://plankui.com/docs/components/careers-list) | Open jobs by team, with a filter for team and place once the list is long. | `npx plankui@latest add careers-list` |
| [Press strip](https://plankui.com/docs/components/press-strip) | What papers and shows wrote about you, with a link to check each one. | `npx plankui@latest add press-strip` |
| [Download the app](https://plankui.com/docs/components/app-download) | Sends people to the app stores, with a code to scan for those on a computer. | `npx plankui@latest add app-download` |
| [Case study](https://plankui.com/docs/components/case-study) | One customer's story: what changed, the numbers, how it went and what they say about it. | `npx plankui@latest add case-study` |

**Templates** · [People](https://plankui.com/docs/templates/people) · [Calendar](https://plankui.com/docs/templates/calendar) · [Contact form](https://plankui.com/docs/templates/contact-form) · [Card grid](https://plankui.com/docs/templates/card-grid) · [Chat landing](https://plankui.com/docs/templates/chat-landing) · [Sign in](https://plankui.com/docs/templates/sign-in) · [Pricing](https://plankui.com/docs/templates/pricing) · [Inbox](https://plankui.com/docs/templates/inbox) · [Blog](https://plankui.com/docs/templates/blog) · [Docs page](https://plankui.com/docs/templates/docs-page) · [Waitlist](https://plankui.com/docs/templates/waitlist) · [Status page](https://plankui.com/docs/templates/status-page) · [Changelog](https://plankui.com/docs/templates/changelog-page) · [Store](https://plankui.com/docs/templates/store) · [Event page](https://plankui.com/docs/templates/event-page) · [Portfolio](https://plankui.com/docs/templates/portfolio-page) · [Product detail](https://plankui.com/docs/templates/product-detail) · [Order detail](https://plankui.com/docs/templates/order-detail) · [Work item](https://plankui.com/docs/templates/work-item) · [Incident console](https://plankui.com/docs/templates/incident-console) · [Service monitoring](https://plankui.com/docs/templates/service-monitoring) · [Page editor](https://plankui.com/docs/templates/page-editor) · [Help center](https://plankui.com/docs/templates/help-center) · [Job board](https://plankui.com/docs/templates/job-board) · [Knowledge base](https://plankui.com/docs/templates/knowledge-base) · [Account pages](https://plankui.com/docs/templates/account-pages) · [Photo gallery](https://plankui.com/docs/templates/photo-gallery) · [Team messaging](https://plankui.com/docs/templates/team-messaging) · [Two-column form](https://plankui.com/docs/templates/split-form) · [Grouped table](https://plankui.com/docs/templates/grouped-table) · [My work](https://plankui.com/docs/templates/my-work) · [Link in bio](https://plankui.com/docs/templates/link-in-bio) · [Recipe site](https://plankui.com/docs/templates/recipe-site) · [API reference](https://plankui.com/docs/templates/api-reference) · [Coming soon](https://plankui.com/docs/templates/coming-soon) · [Careers](https://plankui.com/docs/templates/careers-page) · [Error pages](https://plankui.com/docs/templates/error-set)

[MIT license](LICENSE) · Built by Vector Labs
