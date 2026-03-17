# Privacy Policy — OpenMeetScribe

## Data Collection

OpenMeetScribe collects NO data. Zero. None.

## Audio Recording

Audio recordings are stored locally on your device. They are never uploaded to any server.

## Transcription

Transcription is performed entirely on your device using whisper.cpp. No audio data leaves your phone for transcription purposes.

## LLM Protocol Generation

When you generate a meeting protocol, the transcript text is sent to the LLM provider you have configured (e.g., Anthropic, Mistral, etc.) using YOUR API key. OpenMeetScribe has no backend server and does not proxy these requests. The data handling is governed by your chosen provider's privacy policy.

## API Keys

Your API keys are stored in the Android Keystore, which provides hardware-backed encryption on supported devices. Keys never leave your device except as authentication headers in direct API calls to your configured provider.

## Analytics & Telemetry

None. OpenMeetScribe contains no analytics, no telemetry, no crash reporting, no tracking of any kind.

## Network Access

The app uses network access ONLY for:

1. Downloading whisper models (from Hugging Face, on your explicit request)
2. Sending transcripts to your configured LLM provider (on your explicit request)

All other functionality works fully offline.

## Data Storage

All data (meetings, transcripts, protocols, settings) is stored in a local SQLite database on your device. Deleting the app removes all data.

## Contact

For privacy questions, open an issue on GitHub.
