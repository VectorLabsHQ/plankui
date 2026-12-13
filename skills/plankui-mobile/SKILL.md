---
name: plankui-mobile
description: Build React Native and Expo screens with PlankUI Mobile (the npm package plankui-mobile). Use when adding or editing screens, navigation bars, lists, forms, sheets or other UI in an Expo or React Native app that uses PlankUI Mobile, or when the user asks for PlankUI on iOS or Android.
license: MIT
---

# PlankUI Mobile

PlankUI Mobile is a set of React Native components for Expo apps. They are imported from the npm package `plankui-mobile`; nothing is copied into the project. One look on iPhone, Android and the web, in PlankUI's six themes and five component styles.

## Setting up
- In an Expo app (SDK 53 or later), run `npx expo install plankui-mobile react-native-safe-area-context react-native-svg expo-haptics`.
- Wrap the app root once in `<PlankProvider theme="volt" look="soft">` and, inside it, `<ToastProvider>`. Both come from `plankui-mobile`.
- Icons are optional and separate: `npx expo install @plankui/icons-native`, then import one file per icon, such as `import Bell from "@plankui/icons-native/icons/bell"`.

## Finding the API
- With the PlankUI MCP server (`npx -y @plankui/mcp`): `list_mobile_components`, then `get_mobile_component` for the imports, usage and props of each one you use.
- For a whole screen (sign-in, onboarding, settings, profile, chat, checkout, wallet, paywall, empty and error states): `list_mobile_screens`, then `get_mobile_screen`. Save the file it returns and change only the copy, the sample data and the placeholder calls. A screen used unchanged can be imported instead: `import { SettingsScreen } from 'plankui-mobile/screens'` (plankui-mobile 0.4.0 or later; screens with icons need `@plankui/icons-native`).
- Without the server, read https://plankui.com/docs/mobile and https://plankui.com/docs/mobile/blocks.
- Do not guess a prop. Read the component's page first.

## Choosing components
- Every page is a `<Screen>` with a `<NavBar>` in its `header`: variant "large" for the root of a tab, "standard" for a pushed screen, "modal" inside a sheet.
- A button fixed to the bottom of the page goes in the `footer` of `<Screen>`, not in an absolutely positioned view.
- Settings and forms are `<ListSection>` with `<ListItem>`, `<Switch>` and `<TextField>`. A grouped page sets `grouped` on both `<Screen>` and `<NavBar>`.
- Use `<Sheet>` for a short task in place of a custom modal, a toast (`useToast()`) to confirm an action, and `<Dialog>` only before something that cannot be undone.
- Use `<EmptyState>` for an empty list, `<Banner>` for a problem with the whole page and the `error` prop of a field for a problem with that field.
- Text is `<Text variant tone>`, never a bare React Native `<Text>` with its own font size.

## Styling
- Never hard-code a colour, a corner radius or a font size. Read them from `useTheme()`: `t.c.accent`, `t.c.muted`, `t.look.r(14)`, `t.wash()`, `t.washInk()`.
- Do not branch on `Platform.OS` for looks. The components already follow each platform's behaviour: tap target sizes, Android's ripple, the back button and the native switch.
- Spacing between blocks comes from `<Screen>` (16 pt). Inside a block, use multiples of 4.

## Accessibility
- Give every icon-only control an `accessibilityLabel`. `IconButton`, `Slider`, `Stepper` and `Switch` take one.
- Keep each field's `label`. A placeholder is not a label.
- Tap targets stay at least 44 pt on iOS and 48 dp on Android; do not shrink a component below its own size.
