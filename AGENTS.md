# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ before writing any code.

# Package manager: bun

Bun is used **only as a package manager** (install deps, manage the lockfile, trust postinstall scripts). It is **not** the runtime: dev tools (Metro, Expo CLI, jest) all run on Node, and the app itself runs on Hermes on iOS/Android. `bun run <script>` is just a script runner (equivalent to `npm run`).

- `bun install` — install deps
- `bun add <pkg>` — add a dependency
- `bun add -d <pkg>` — add a dev dependency
- `bun run <script>` — run a script (e.g. `bun run start`)
- `bun pm trust <pkg>` — run a postinstall script for a package
- Lockfile is `bun.lock` (NOT `package-lock.json`)

Do **not** run `npm install` or `npm i` — it would regenerate `package-lock.json` and conflict with `bun.lock`. If you accidentally do, delete `package-lock.json` and re-run `bun install`.

Some packages have postinstall scripts blocked by default. If something seems broken after install, run `bun pm untrusted` to see what's blocked, then `bun pm trust <pkg>` for the ones you trust (e.g. `unrs-resolver`).

# Dev client (not Expo Go)

This project uses native modules (`react-native-mmkv`, `expo-image-picker`, `expo-file-system`), so it runs in a **dev client**, not Expo Go.

## Daily dev loop (HMR)

```bash
bun run start
```

Then in the terminal menu:
- `s` → switch to **dev client** (NOT Expo Go — Expo Go does not have the native modules)
- `i` → open iOS simulator

## Adding a new native module

Only needed when you install a package that has native code (e.g. `expo-camera`, `react-native-mmkv`).

```bash
LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 npx expo run:ios
```

Fresh build takes 10-15 min on first run. Don't abort it.

## Why the `LANG=` prefix

`locale` returns `LANG=""` in this shell. CocoaPods crashes without a UTF-8 locale. To make it permanent:

```bash
echo 'export LANG=en_US.UTF-8' >> ~/.zshrc
echo 'export LC_ALL=en_US.UTF-8' >> ~/.zshrc
source ~/.zshrc
```

## Updating dependencies

Expo SDK locks native module versions to specific releases. Running `bun update -i` and selecting all updates will break the build.

**Safe approach:**
- Use `npx expo install <package>` for any expo/* or react-native module — it picks the correct version for SDK 56
- `bun update -i` is safe for non-native packages: `lucide-react-native`, `tailwind-merge`, `tailwind-variants`, `uniwind`, `heroui-native`, `eslint`, `tailwindcss`, `react-test-renderer`, `@testing-library/*`, `@types/react`, `typescript`

**Pinned packages (do NOT update via bun — use `npx expo install`):**
- `react`, `react-dom`, `react-native` — locked to RN 0.85.3
- `react-native-reanimated`, `react-native-gesture-handler`, `react-native-safe-area-context`, `react-native-screens`, `react-native-svg`, `react-native-worklets` — locked to SDK 56 compatible versions
- All `expo-*` packages — managed by `npx expo install`
- `jest`, `@types/jest` — locked to SDK 56 compatible versions

# MMKV API gotcha

MMKV v4 uses `createMMKV({ id })` not `new MMKV()`.

```ts
import { createMMKV } from 'react-native-mmkv';
const storage = createMMKV({ id: 'app-data' });
```
