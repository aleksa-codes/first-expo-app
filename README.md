# First Expo Todo

My first React Native / Expo app. A small personal hub with three things:

- **Todos** — add, edit, toggle, delete, filter by status
- **Pomodoro** — focus timer with break intervals and a stats tracker
- **Recipes** — image upload, ingredients, steps, notes, favorites

Built with Expo SDK 56, HeroUI Native, Uniwind, MMKV, and bun.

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

All scripts use `bun run <name>`:

- `bun run start` — Metro / HMR
- `bun run ios` — `expo start --ios`
- `bun run android` — `expo start --android`
- `bun run web` — `expo start --web`
- `bun run lint` — `expo lint`
- `bun test` — `jest --watchAll=false`
