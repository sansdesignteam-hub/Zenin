# Zenin

Landing page for the Zenin premium speaker. Vite + GSAP ScrollTrigger + Lenis + SplitType + Swiper.

```bash
npm install
npm run assets   # downloads images into public/assets (skips files that already exist)
npm run dev
npm run build
```

Images live in `public/assets` and are committed to the repo. They were exported from Figma
(file Rukq0pEivq01e49ecGapSU). The "Download design assets" GitHub Action re-runs
`scripts/fetch-assets.mjs` and commits any missing files.

## Performance notes

- `public/assets` holds web-ready files (WebP, compact SVG). The original PNG exports are in git history before this change; do not put them back, one hero avatar alone was 16 MB.
- The build no longer runs `fetch-assets.mjs`: every asset is committed and the Figma links have expired.
- The hero animates with CSS only. `src/main.js` loads `src/motion.js` (GSAP, Lenis, Swiper) after the page has loaded.
