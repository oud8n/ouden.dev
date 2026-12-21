# Ouden · Volume 02

The CRT portfolio is a canvas magazine inside a Macintosh-style computer. Read [In brief](work/index.html) without JavaScript, or open the editorial notes directly.

## Local development

Use Node 24 and the existing Vite scripts.

```sh
npm install --legacy-peer-deps
npm run dev
npm run lint
npm run build
npm run preview
```

Open the printed local URL at `/ouden.dev/`. The production build writes a static site to `dist/`; it does not need the design mockup or a backend.

## Layout

- `src/volume/`: the boot, magazine, screen, terminal, music and audio interactions; Three.js is lazy-loaded on desktop.
- `volume-media/`: selected print assets, project images, fonts, sound effects and their notices.
- `work/` and `notes/`: the HTML brief and note entries. The interactive articles are built from `src/notes/`.
- `cv/cv.html`: the printable CV. The downloadable PDF remains at `/ouden.dev/cv.pdf`.

The default player features Radiohead's *All I Need* through Spotify; no song file is bundled. When a separately authorized local playback service is already listening on port 43214, run `VITE_NOW_PLAYING=1 npm run dev` for current playback. The Vite adapter exposes only `GET /ouden.dev/api/now` on loopback; it does not handle OAuth, copy credentials, or forward browser headers. Without the adapter the featured track still works. Production deployments that want live playback must supply their own same-origin read-only endpoint and opt in at build time.

The project license applies to code. Included third-party licenses and notices remain with the assets; the photos and portfolio content are not a stock asset library.
