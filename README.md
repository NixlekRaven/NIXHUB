# NIXHUB

**Beyond the Screen**

NIXHUB is a cinematic discovery website for movies, television and anime. Browse the catalogue, search titles, explore details, and keep a personal watchlist without creating an account.

## What is included

- Responsive desktop and mobile layout
- Movies, TV shows and anime categories
- Search, category filters and genre discovery
- Title detail panels with synopsis, rating and artwork
- Watchlist and recently viewed titles saved in the visitor's browser
- Keyboard-friendly search and navigation
- 18+ confirmation gate for a future age-restricted catalogue
- Optional Cloudflare Worker API for TMDB metadata

## Run locally

Install Node.js 20 or later, then run:

    npm install
    npm run dev

Wrangler prints a local address for the site. The current catalogue and browser features work without API credentials.

## Metadata API

The Worker includes these optional endpoints:

- GET /api/health
- GET /api/search?query=...
- GET /api/trending?type=all&window=week
- GET /api/details?type=movie&id=...

To enable them, create a TMDB account and obtain an API Read Access Token from your account settings. For local development, copy .dev.vars.example to .dev.vars and add your token. For production, add TMDB_READ_TOKEN as a Cloudflare Worker secret.

Never place API credentials in browser JavaScript or commit them to this public repository.

TMDB provides metadata and artwork, not streaming rights.

## Video playback

The player supports video URLs supplied by an authorized catalogue provider. NIXHUB does not host video files or provide unlicensed streams. Only add sources that you own or are legally permitted to distribute. Do not bypass subscriptions, DRM or access controls.

The bundled titles are discovery entries; playback is not enabled until an authorized source is configured for a title.

## Deploy

Cloudflare Workers with Static Assets is the recommended hosting option for this project. It can serve the website and API from one deployment and connect directly to this GitHub repository for automatic deployments.

Repository: https://github.com/NixlekRaven/NIXHUB

## Privacy

No account or registration is required. Watchlist and recently viewed items are stored locally in the visitor's browser. NIXHUB does not currently create server-side user profiles.

The 18+ confirmation is a basic front-end gate, not identity or age verification. Any future adult catalogue must comply with applicable law and contain only lawful adult material involving consenting adults.

---

© 2026 NIXHUB
