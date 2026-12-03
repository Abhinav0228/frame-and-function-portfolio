# Frame & Function — portfolio

The studio site of Abhinav Sharma (Chandigarh): websites, posters, reels and social media for businesses.

Angular 22 (standalone, zoneless) · GSAP + ScrollTrigger · Lenis · Geist and Instrument Serif.

## Sections

Hero with a 3D wall of real work · studio intro with live IST clock and client marquee · scroll-driven
"How a project runs" story · colour-coded service cards · website case studies with auto-scrolling page
previews · Visual Archive poster fly-through · reels carousel · toolkit with official tool logos · the
studio's own brand and feed · contact and footer.

## Run it

```bash
npm install
npm start          # http://localhost:4200
npm run build      # output in dist/abhinav-studio/browser
```

## Change content

Everything lives in `src/app/data/site.ts`: links, clients, services, process steps, posters, reels,
case studies and tools.

| To… | Do this |
| --- | --- |
| Add a poster | Export it at 720 × 900 (webp) into `public/work/posters/`, add a line to `POSTERS` |
| Add a reel | Put a short muted loop (about 8s, 432 × 768 mp4) and a still `.jpg` in `public/work/reels/`, add a line to `REELS` |
| Add a website case study | Full-page capture (1200px wide webp) and first-screen shot in `public/work/web/`, add it to `CASE_STUDIES` |
| Show your photo in the hero | Save a transparent PNG as `public/me/abhinav.png` and set `showPortrait: true` in `site.ts` |

## Deploy

`vercel.json` builds with `npm run build` and serves `dist/abhinav-studio/browser` as a single-page app.
