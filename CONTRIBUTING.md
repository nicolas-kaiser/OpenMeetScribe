# Contributing to OpenMeetScribe

Thank you for considering contributing!

## Development Setup

### Prerequisites

- Node.js >= 22
- Android SDK (API 36)
- Java 17+
- Android NDK 27.1.12297006
- Git (with submodule support)

### Building

```bash
git clone --recurse-submodules https://github.com/YOUR_ORG/OpenMeetScribe.git
cd OpenMeetScribe
npm install
npx react-native run-android
```

If you cloned without `--recurse-submodules`, initialise the whisper.cpp submodule:

```bash
git submodule update --init --recursive
```

## How to Contribute

### Bug Reports

Open a GitHub issue with: steps to reproduce, expected behaviour, actual behaviour, device info, and Android version.

### Feature Requests

Open a GitHub issue with the `enhancement` label. Describe the use case before proposing an implementation.

### Pull Requests

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Write code following the conventions below
4. Commit with clear, imperative messages (`Add model size selector to download screen`)
5. Push to your fork
6. Open a PR against `main`

## Code Conventions

- TypeScript strict mode — no `any`, no non-null assertions
- Functional components with hooks — no class components
- Named exports only — no default exports
- All user-facing strings via i18n (`useTranslation`) — add keys to **all three** locale files (en, fr, de)
- Never call DB functions directly from screens — go through Zustand stores
- Never store API keys in state — use react-native-keychain exclusively
- SQL only inside `src/lib/db/` — parameterised statements only

## License

By contributing, you agree that your contributions will be licensed under the AGPL-3.0 license.
