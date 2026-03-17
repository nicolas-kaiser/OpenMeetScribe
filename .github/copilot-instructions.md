# OpenMeetScribe – Copilot Instructions

## Project Overview

OpenMeetScribe is a privacy-first Android app (React Native) for recording physical meetings, transcribing them on-device with Whisper, and generating structured meeting protocols via a BYOK (Bring Your Own Key) multi-LLM approach. All processing stays on-device or goes through the user's own API keys — no backend, no telemetry.

---

## Tech Stack

| Concern | Library / Version |
|---|---|
| Framework | React Native 0.84.1, React 19.2.3 |
| Language | TypeScript 5.x (strict mode) |
| Navigation | React Navigation v7 — native stack |
| UI | react-native-paper v5 |
| State | Zustand v5 |
| Database | op-sqlite (SQLite, WAL mode, foreign keys ON) |
| Audio capture | react-native-live-audio-stream |
| Transcription | Whisper (on-device, via native module in `src/native/whisper.ts`) |
| LLM | Multi-provider BYOK: Anthropic, Mistral, DeepSeek, Qwen, Gemini, custom |
| Export | docx (docx library), PDF (react-native-html-to-pdf) |
| i18n | i18next + react-i18next (en / fr / de) |
| Secret storage | react-native-keychain |
| IDs | uuid v13 |
| Testing | Jest 29 |
| Linting | ESLint (@react-native config) + Prettier 2.8.8 |
| Node | >= 22.11.0 |

---

## Repository Structure

```
src/
  types/          # Shared TypeScript interfaces & union types
  lib/
    audio/        # Recorder and transcriber helpers
    db/           # SQLite database setup, schema, repository layer
      repositories/  # One file per entity (meetings, segments, protocols, providers, templates)
    export/       # DOCX and PDF exporters
    i18n/         # i18next init + locale JSON files (en, fr, de)
    llm/          # LLM adapters, provider factory, configs, keystore
    templates/    # Built-in template definitions and seeding
  native/         # Native module wrappers (Whisper)
  navigation/     # Stack navigator and route param types
  screens/        # One file per screen
  components/     # Reusable UI components
  stores/         # Zustand stores (one per domain)
android/          # Native Android project (Kotlin)
```

---

## Code Conventions

### TypeScript
- Always use **strict TypeScript** — no `any`, no non-null assertions unless unavoidable.
- Prefer `type` for union/alias types and `interface` for object shapes.
- Use the `@/*` path alias (maps to `src/*`) for all imports from `src/`.

### Components & Screens
- All components and screens use **named exports** — no default exports.
- Functional components with hooks only — no class components.
- Screen props must be typed with `NativeStackScreenProps<RootStackParamList, 'ScreenName'>`.
- Every user-facing string must go through `useTranslation()` from react-i18next.

### State Management
- All global state lives in **Zustand stores** under `src/stores/`.
- Stores call the DB repository layer synchronously (op-sqlite is synchronous).
- Never call DB functions directly from screens or components — always go through a store.

### Database
- Tables use **snake_case** column names; TypeScript types use **camelCase** properties.
- All entities have a `TEXT PRIMARY KEY` UUID `id` and `created_at TEXT` timestamp.
- Mutations go through the repository pattern (`src/lib/db/repositories/`).
- FK constraints are enforced (`PRAGMA foreign_keys = ON`).
- Do not write raw SQL outside of the `src/lib/db/` layer.

### LLM Providers
- Every provider must implement the `LLMProvider` interface from `src/lib/llm/types.ts`.
- API keys are stored in react-native-keychain, never in state or AsyncStorage.
- Pricing is tracked per model as `[inputPer1M, outputPer1M]` USD tuples.

### i18n
- Add keys to **all three locale files** (en.json, fr.json, de.json) when adding any new string.
- Key names use `screen.camelCaseKey` structure, e.g. `home.noMeetings`.

### Styling
- Use react-native-paper components and theming — avoid custom styled primitives where a Paper component exists.
- Inline `StyleSheet.create` at the bottom of each file. No external style files.
- Primary brand colour: `#6200EE`.

---

## Key Domain Types

```ts
type MeetingStatus = 'recorded' | 'transcribing' | 'transcribed' | 'protocoled';
type ProviderType   = 'anthropic' | 'mistral' | 'deepseek' | 'qwen' | 'gemini' | 'custom';
type AuthType       = 'bearer' | 'x-api-key' | 'query-param' | 'none';
type SupportedLanguage = 'en' | 'fr' | 'de';
```

---

## Navigation

Route names and their param types are declared in `src/navigation/types.ts` as `RootStackParamList`. Always add new routes there before creating a screen.

---

## Security Guidelines

- **Never log or store API keys** in plain text. Use react-native-keychain exclusively.
- **No remote endpoints** except the user-configured LLM provider URLs. Do not introduce analytics, crash reporters, or telemetry.
- Validate all user input at the boundary (forms, imported files) before passing to the DB or LLM layer.
- SQL queries must use parameterised statements — never string-interpolate user input into SQL.

---

## Testing

- Tests live in `__tests__/` and follow the `*.test.tsx` / `*.test.ts` naming convention.
- Run with `yarn test` or `npm test`.
- Type-check with `npm run typecheck` (runs `tsc --noEmit`).
- Lint with `npm run lint`.

---

## What NOT to Do

- Do not add a backend server, authentication service, or remote database.
- Do not store API keys in AsyncStorage, Redux, Zustand, or any plain JS state.
- Do not introduce new third-party analytics or tracking packages.
- Do not use default exports for new modules.
- Do not write SQL outside the `src/lib/db/` layer.
- Do not hardcode user-facing strings — always use i18n keys.
