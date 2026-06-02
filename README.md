# First Expo Todo

My first React Native / Expo app. A small personal hub with three things:

- **Todos** — add, edit, toggle, delete, filter by status
- **Pomodoro** — focus timer with break intervals and a stats tracker
- **Recipes** — image upload, ingredients, steps, notes, favorites

Built with Expo SDK 56, HeroUI Native, Uniwind, and MMKV. Package management uses bun (see below).

## Run it

```bash
bun install
bun run start
```

In the terminal that opens, press `s` (switch to dev client) then `i` (open iOS simulator).

That's it for the daily loop. HMR and Fast Refresh work as normal.

### First time, or after adding a new native module

```bash
LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 npx expo run:ios
```

A fresh dev-client build takes 10–15 min. Don't abort it.

## Why not Expo Go?

The app uses native modules (`react-native-mmkv`, `expo-image-picker`, `expo-file-system`), so it has to run in a dev client. Expo Go doesn't have these. See `AGENTS.md` for the full dev-loop notes.

## Project layout

```
app/                expo-router screens (index = todos, pomodoro, recipes/...)
components/         shared UI (RecipeForm)
contexts/           RecipesProvider
hooks/              useTodos, useFocusStats, useRecipes
lib/                MMKV storage, theme
__tests__/          jest tests
```

The `ios/` and `android/` folders are gitignored. Run `npx expo prebuild` to regenerate them after a clean checkout.

## Storage

Local data is in MMKV. A one-time migration from AsyncStorage runs on first launch, so existing todos and recipes from the earlier version carry over. Recipe images are stored on-device under `documentDirectory/recipes/`.

## Scripts

All scripts are invoked via `bun run <name>` (bun's script runner — equivalent to `npm run`):

- `bun run start` — Metro / HMR (runs on Node)
- `bun run ios` — `expo start --ios` (runs on Node)
- `bun run android` — `expo start --android` (runs on Node)
- `bun run web` — `expo start --web` (runs on Node)
- `bun run lint` — `expo lint` (runs on Node)
- `bun test` — `jest --watchAll=false` (runs on Node)

Bun is **not** the runtime here — the dev tools (Metro, jest, Expo CLI) all run on Node, and the app itself runs on Hermes (the iOS/Android native JS engine). Bun is only used to install and manage dependencies.

## Adding a dependency

```bash
bun add <package>          # runtime dep
bun add -d <package>       # dev dep
```

If `bun add` fails because a native module is involved, you also need a fresh dev-client build:

```bash
LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 npx expo run:ios
```
