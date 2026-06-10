# Keytone Studio

English | [中文](./README.zh-CN.md)

Keytone Studio is a browser-based typing instrument. It turns keyboard input into musical notes, percussion, visual particles, a virtual keyboard heat map, and recordable event streams.

## Features

- Typing-to-music mapping for letters, digits, space, enter, backspace, and modifier keys.
- Three sound presets: Lo-fi Coding, Rain Room, and Cyber Terminal.
- Pentatonic and minor scale options.
- Web Audio synthesis with volume and quantize controls.
- Live Canvas visualization and virtual keyboard feedback.
- Recording, playback, clear, JSON export, and JSON import.
- English and Chinese UI language switching.

## Requirements

- Node.js 20 or newer is recommended.
- npm, bundled with Node.js.
- A modern browser with Web Audio support.

## Installation

```bash
npm install
```

## Local Development

Start the Vite development server:

```bash
npm run dev
```

Open:

```text
http://127.0.0.1:5173
```

Browser audio playback usually requires a user gesture. Click **Start Audio** before expecting sound.

## Quality Checks

Run the test suite:

```bash
npm test
```

Run TypeScript type checking:

```bash
npm run typecheck
```

Build the production bundle:

```bash
npm run build
```

The build output is written to `dist/`.

## Deployment

Keytone Studio is a static Vite application. It does not require a backend service.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Build the app:

   ```bash
   npm run build
   ```

3. Deploy the contents of `dist/` to any static hosting provider.

Common targets include:

- Vercel: import the repository, use `npm run build`, and set the output directory to `dist`.
- Netlify: use `npm run build` and publish `dist`.
- GitHub Pages: build locally or in CI, then publish the `dist` directory.
- Any static server: serve `dist/index.html` and the generated assets.

If deploying under a subpath, configure Vite's `base` option in `vite.config.ts` before building.

## Project Structure

```text
src/
  app.ts                    Main application shell and UI wiring
  audio/                    Sequencer and Web Audio synth engine
  core/                     Mapping, presets, recording, i18n, typing analysis
  visuals/                  Canvas visualizer and virtual keyboard view
tests/                      Vitest unit and layout contract tests
```

## Notes

- Recordings store key events, timing, velocity, preset, scale, and BPM metadata.
- Full typed text is not stored by default.
- Generated output such as `dist/` and installed dependencies such as `node_modules/` are ignored by Git.
