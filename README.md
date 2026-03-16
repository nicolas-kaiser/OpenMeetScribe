# OpenMeetScribe

**Your meetings. Your device. Your keys.**

An open-source, privacy-first Android app for recording physical meetings, transcribing them locally on-device, and generating structured meeting protocols via a BYOK (Bring Your Own Key) multi-LLM approach.

## Features

- **On-device transcription** — Powered by whisper.cpp, all audio processing happens locally. No audio ever leaves your phone.
- **BYOK (Bring Your Own Key)** — Configure your own API keys for any supported LLM provider. The app never ships with any keys.
- **Multi-LLM support** — Anthropic Claude, Mistral, DeepSeek, Qwen, Google Gemini, or any custom OpenAI-compatible endpoint.
- **Structured protocols** — Generate meeting protocols from 4 built-in templates (Standard, Executive Summary, Action Items, Detailed Minutes).
- **Multilingual** — Full UI and transcription support for English, French, and German.
- **Export** — Export protocols as PDF or DOCX documents.
- **Data sovereignty** — All data stored locally in SQLite. No analytics, no telemetry, no tracking.

## Tech Stack

- **Framework:** React Native (New Architecture)
- **Language:** TypeScript (strict mode)
- **UI:** React Native Paper (Material Design 3)
- **Navigation:** React Navigation 7
- **State:** Zustand
- **Database:** SQLite via op-sqlite
- **Audio:** react-native-live-audio-stream (16kHz mono PCM)
- **STT:** whisper.cpp via Android native module (C++ JNI bridge)
- **LLM:** Custom fetch-based abstraction (no SDK dependencies)
- **i18n:** react-i18next

## Getting Started

### Prerequisites

- Node.js >= 22
- Android SDK
- Java 17+

### Installation

```bash
npm install
```

### Running

```bash
npx react-native run-android
```

### Whisper Model

Download a whisper.cpp compatible model (e.g., `ggml-base.bin`) and place it in the app's document directory. The app will detect it automatically.

## Architecture

```
src/
├── components/     # Reusable UI components
├── screens/        # Screen components
├── navigation/     # React Navigation setup
├── stores/         # Zustand state stores
├── lib/
│   ├── llm/        # LLM provider adapters & factory
│   ├── db/         # SQLite database layer
│   ├── audio/      # Audio recording & transcription
│   ├── export/     # PDF & DOCX export
│   ├── i18n/       # Internationalization
│   └── templates/  # Built-in protocol templates
├── native/         # Native module bridges (whisper.cpp)
└── types/          # TypeScript type definitions
```

## License

[AGPL-3.0](LICENSE)
