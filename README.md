# NIXHUB

**Beyond the screen.** A cinematic, blue-cyber streaming discovery frontend.

## Current build

The first frontend milestone is live in `index.html` and includes:

- Responsive dark navy, electric-blue and cyan interface
- Discover, Movies, TV Shows and Anime catalogue filters
- Search by title, genre or year
- Title detail popups with synopsis and metadata
- Browser-local watchlist using `localStorage`
- Mobile bottom navigation, hover motion, loading-friendly poster cards
- 18+ confirmation gate placeholder for a future lawful adult catalogue
- Reduced-motion accessibility support

## Run locally

No build tools or package installation are required. Open `index.html` in a modern browser, or serve this folder with any static web server.

## Deploy with GitHub Pages / Cloudflare Pages

This is currently a static frontend. Set the project root to the repository root and use no build command. The output directory is `/` (repository root).

## Important: playback status

This repository currently contains a **frontend prototype**, not a source of movies or episodes. The sample catalogue uses TMDB image URLs and demo metadata. The detail view clearly identifies that playback is not connected yet.

TMDB metadata and artwork do not grant streaming rights. Future playback integrations must use sources that are authorized to distribute the content. NIXHUB will not bypass subscriptions, DRM, access controls, or copyright restrictions.

The 18+ area is only a confirmation-gate placeholder at this stage. Any future adult catalogue must be lawful, restricted to adults, and involve consenting adults only.

## Next milestones

1. Connect a metadata provider (for example, TMDB) using a properly configured API key.
2. Add structured detail pages for films, series, seasons and episodes.
3. Add a player interface and authorized playback-provider adapters.
4. Improve recommendations, filters and continue-watching history.
5. Complete accessibility, performance and device testing.

## Privacy

The watchlist is stored in the visitor's browser. There is currently no login, registration, server-side profile, or account system.

---

© 2026 NIXHUB
