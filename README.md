# sohan.website

Personal portfolio. Next.js (App Router) + GSAP + Zustand + Tailwind, statically exported and deployed to GitHub Pages via GitHub Actions.

```bash
npm install
npm run dev    # http://localhost:3000
npm run build  # static export in ./out
```

Deploys automatically on push to `main`. Custom domain is set via `public/CNAME`.

## Projector wall

`/projector/edit` and `/projector/display/` are a projection-mapping tool for my room projector. `/projector/demo` is a public, login-free copy of the editor with a sample scene; it saves to the visitor's browser and never calls the wall API (`projector/edit/demo.ts`). The code is in `projector/`, and the API is a separate Cloudflare Worker in `projector/server/`. See [projector/docs/setup.md](projector/docs/setup.md).

## Homepage phone

The hero is a scroll-driven CSS 3D iPhone (`components/phone/PhoneShowcase.tsx`). Its screen lists projects from `components/phone/projects.tsx`; give an entry a `demo` URL and tapping it opens that site.

## Phone Deck

The PC app lives in its own repo: [sohangottipati/phone-deck](https://github.com/sohangottipati/phone-deck). This site has `/deck/download` (download + setup steps), `/deck/demo` (case study and interactive demo) and `/deck/` (`public/deck/index.html`, the launcher the phone opens). The demo shows `public/deck/app.html`, a copy of the repo's `deck_page.html`: copy it again after changing it there.

## Phone Steering Wheel

The PC app lives in its own repo: [sohangottipati/phone-steering-wheel](https://github.com/sohangottipati/phone-steering-wheel). This site has `/wheel/download` (download + setup steps). It links to the repo's latest release asset, `PhoneSteeringWheel-windows.zip`, so it needs no changes when a new version ships.

## All pages

`/pages` lists every page on the site, grouped by project. It finds them at build time (every `app/**/page.tsx` and `public/**/*.html`), so a new page shows up there automatically, under "Other pages" until you give it a title and description in `GROUPS` in `app/pages/page.tsx`. It's marked `noindex`.
