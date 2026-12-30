# ULTRON V2 — Neural Interface

A lightweight, responsive PWA with an original generated metallic android face, animated orbital interface, chat, speech input/output, multi-PDF study workflow, local document vault, soundboard and focus timer.

## What is included
- Original generated ULTRON-style face used in the interface, favicon and PWA icon.
- Animated metallic interface with floating face, orbital rings and responsive mobile layout.
- Chat endpoint backed by the OpenAI Chat Completions API. API key stays on the server.
- Browser speech recognition (where supported). Speech output uses the server-side OpenAI TTS voice `onyx` with a deep, masculine-sounding delivery instruction for a consistent voice across devices; if cloud TTS is unavailable, it only falls back to a detected male-associated English device voice.
- Three user-requested soundboard audio links, individual playback, sequence, random and stop.
- Multiple PDF selection / drag-and-drop. PDF text extraction runs locally in the browser; combined analysis uses chunked map/reduce processing on the server.
- Study Lab generates synthesized exam notes, chapter structures, practice questions, flashcards and revision checklists from supplied document text.
- Local document vault, focus timer and installable PWA shell.

## Requirements
- Node.js 20 or newer.
- An OpenAI API key for AI chat and study synthesis.
- Internet connection for the AI API, PDF.js CDN, Google Fonts and externally hosted sound clips.

## Run on Windows 10
1. Install Node.js 20 LTS from https://nodejs.org/.
2. Extract the ZIP.
3. Open the extracted `Ultron-V2` folder. In File Explorer, click the address bar, type `cmd`, and press Enter.
4. Run `npm install`.
5. Copy `.env.example` to a new file named `.env`.
6. Open `.env` in Notepad and add your own API key after `OPENAI_API_KEY=`. Do not share or commit this file.
7. Run `npm start`.
8. Open http://localhost:3000 in Chrome or Edge.

## GitHub
Upload the project folder contents to the root of your existing repository using GitHub Desktop. `.env` and `node_modules` are ignored. GitHub Pages alone cannot run this Node server; deploy the Node app to a server host and configure `OPENAI_API_KEY` as a private environment variable there.

## PDF limitations
- Multiple PDFs can be selected at once and text-based PDFs are extracted page-by-page.
- Large documents are split into sections and analyzed sequentially, so analysis time and API cost grow with document size.
- Scanned/image-only PDFs need OCR before their text can be analyzed. Password-protected or damaged PDFs may fail.
- Browser localStorage has size limits. The app warns if a large extracted library cannot be persisted; the current session can still use it.
- The study route sends extracted text to the configured AI provider for analysis. Do not upload confidential documents unless you are comfortable with that provider processing them.

## Voice limitations
The app first uses server-side OpenAI text-to-speech with the `onyx` voice and masculine-sounding delivery instructions, so the intended voice is consistent across supported phones and laptops when the server and API are configured. If cloud TTS fails, it falls back only to a locally available English voice with male-associated naming; if none exists, it does not silently choose a different voice. Exact voice timbre can still vary by provider model updates.

## Soundboard
The three audio cues stream from the MyInstants URLs supplied by the user. The host may change or block playback; replace these URLs with locally licensed MP3 files in `public/audio/` if needed.
