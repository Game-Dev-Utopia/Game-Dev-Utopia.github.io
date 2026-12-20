# GameDevUtopia website (Next.js)

The GDU site, ported from the original React + Vite app (`../gdu-website`) to **Next.js 15 (App Router)**.
The design is unchanged: same CSS, same markup, same assets. Screenshots of every page were compared with the
Vite version at desktop and mobile widths and match pixel for pixel.

## Run

```bash
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_BASE_URL (backend URL)
npm run dev                  # http://localhost:3000
npm run build                # static export -> ./out (what the GitHub Pages workflow publishes)
```

`next.config.mjs` uses `output: "export"`, so `npm start` is not used; serve `./out` with any static server.

## Discord login

The login button talks to the club backend (`GDU-Club-Website-BE`, unchanged) via `NEXT_PUBLIC_BASE_URL`
(GitHub secret `BASE_URL` in CI; falls back to https://api.gamedevutopia.in, the AWS deployment that has the auth routes; the Render URL is an older deployment without them):

- **Login / Join GDU** -> `{BASE}/api/auth/login` -> Discord -> backend sets the `uid` cookie and redirects back.
- Signed in: navbar shows avatar + name; **Profile** opens the server-status popup (`/api/auth/discord/getUserData`)
  with a **Join Server** button (`/api/auth/discord/addToGuild`); **Logout** -> `{BASE}/api/auth/logout`.
- "Join GDU" in the "Insert coin" section starts the login, or opens the popup when already signed in.
- Code: `src/utils/auth.js`, `src/components/DiscordAuth.jsx` (+ `.css`), `src/components/LoginButton.jsx`.
- The cookie is only readable on `localhost` or `.gamedevutopia.in`, and the backend's `FRONTEND_URL` /
  `DISCORD_REDIRECT_URI` must point at this site.

## Layout

```
src/app/
  layout.jsx      html shell, fonts, metadata, boot-screen guard script
  AppShell.jsx    BootScreen, Cursor, Navbar, Footer, GameModal, hash links (#play-now, #play-<id>), SFX
  styles.js       ALL CSS imports, in the original bundle order (index.css last - keep it that way)
  page.jsx        /          -> views/Home.jsx
  team/ games/ designs/      -> views/*Page.jsx
  not-found.jsx   unknown URLs render Home (same as the old SPA fallback)
src/components/   UI sections + their .css
src/views/        page-level components (was src/pages; renamed so Next doesn't treat it as the Pages Router)
src/data/         all site copy: site.js, team.js, games.js, designs.js
public/           images, media, design-media, arcade/ (web-converted games), play/ (island game build)
scripts/          web-games (LOVE -> web) and import-designs pipelines, unchanged
```

## Notes on the port

- Components are client components (`"use client"`); they use hooks, `window`, `sessionStorage`, `localStorage`.
- `react-router-dom` was replaced with `next/link` and `usePathname`. The `#play-now` / `#play-<id>` links still work;
  `AppShell` watches `history.pushState` because Next changes hashes without a `hashchange` event.
- Hydration guards: the IST clock and the SFX toggle start with placeholders and fill in after mount; the boot screen
  is hidden before first paint for repeat visits by a tiny inline script in `layout.jsx`.
- `<img>` and the Google Fonts `<link>` tags are kept as-is on purpose (no `next/image` / `next/font`) so rendering
  stays identical.
- CSS order matters: `src/app/styles.js` imports component CSS first and `index.css` last, as the Vite build did.
  Importing CSS elsewhere can change the cascade (for example the hero title's line-height).
- Unknown URLs render Home but now return HTTP 404 (the old SPA returned 200).

## Editing content

Same as before: copy lives in `src/data/*.js`. See the pipelines in `scripts/` for games and designs.
Note: `scripts/import-designs/import.py` writes to `public/design-media/` and `src/data/designs.js`, and
`scripts/web-games/convert.py` writes to `public/arcade/`; both paths exist in this project.

## Known loose ends (carried over from the old site, not changed here)

- "Join GDU" scrolls to the footer; there is no sign-up form yet.
- Footer Instagram still points at the GDU PICT account; verify the IIIT Kottayam address.
- `SHOWCASE.credit` has no creator name; the IIITK council list is empty.
- Clone Escape's description in `games.js` contains garbled emoji characters.
