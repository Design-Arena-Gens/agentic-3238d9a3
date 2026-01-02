## KamiCut · Anime Loop Generator

KamiCut is a browser-native anime loop generator. Describe a cinematic prompt, pick a palette and motion preset, then render stylized parallax footage directly on the canvas. Each render exports to WebM for quick storyboards, mood reels, or motion references.

### Features

- Prompt-driven anime scene synthesis with parallax layers
- Cel-shaded character rendering with bloom, mood overlays, and kanji accents
- Four visual styles + four motion presets inspired by anime cinematography
- WebM export via `MediaRecorder` running fully client-side
- Built atop Next.js (App Router), TypeScript, Tailwind, and framer-motion

### Local Development

1. Install dependencies with `npm install`
2. Run the dev server with `npm run dev`
3. Visit `http://localhost:3000`

### Production Build

```
npm run build
npm run start
```

Deployments are optimized for Vercel and ship with an Open Graph card in `public/opengraph.png`.
