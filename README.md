# CampusStore

A mobile app for browsing campus essentials: stationery, snacks, study gear, bottles and hostel-room items.
It is browse-only. There is no checkout, cart, login or backend.

Built with Expo, Expo Router, TypeScript and React Native core components, using local mock data.

## Run it

```bash
npm install
npx expo start        # press a (Android), i (iOS) or w (web), or scan the QR code with Expo Go
```

Checks:

```bash
npx tsc --noEmit
npx expo lint
```

## Milestones

| Tag | What it adds |
| --- | --- |
| `assignment-1` | Static Home: header row, search box, "Shop by Category" intro, safe area, StyleSheet |

## Assignment 1: Static Home

- `SafeAreaView` (from `react-native-safe-area-context`) keeps the header clear of the notch and status bar.
- Header uses `flexDirection: 'row'` with `justifyContent: 'space-between'`: brand and tagline on the left, a campus badge on the right.
- Search `TextInput` has a placeholder. It is uncontrolled in this milestone.
- `ScrollView` holds the "Shop by Category" title and intro text, so small phones can scroll.
- Every string is inside `<Text>`. All styles are in `StyleSheet.create`, and colours come from `src/theme/colors.ts`.
