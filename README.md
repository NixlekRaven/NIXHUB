# NIXHUB

**Beyond the Screen**

NIXHUB is a cinematic discovery website for movies, television and anime. Browse the catalogue, search titles, explore details, and keep a personal watchlist without creating an account.

## Features

- Responsive desktop and mobile interface
- Movies, TV shows and anime categories
- Local catalogue search, category filters and genre discovery
- Live movie and TV metadata search powered by TMDB
- Live anime metadata search powered by AniList
- Title details, ratings, synopsis and poster artwork
- TV season and episode browsing inside the title details view
- An in-site player interface that does not redirect visitors to streaming websites
- Watchlist and recently viewed titles saved in the browser
- Keyboard-friendly search and navigation
- 18+ confirmation screen for a future age-restricted catalogue
- Cloudflare Worker API with cached TMDB metadata requests

## Run locally

Install Node.js 20 or later, then run:

  npm install
  npm run dev

Wrangler prints a local address for the site. The bundled catalogue and browser features work without API credentials.

To enable live search locally:

1. Copy .dev.vars.example to .dev.vars.
2. Add your TMDB API Read Access Token to .dev.vars.
3. Restart the local Wrangler server.

Keep .dev.vars private. It is excluded from Git.

## Deploy with Cloudflare Workers

Cloudflare Workers with Static Assets serves the website and API from one project. Connect this repository through Workers Builds for automatic deployments on every push to the production branch.

1. Open the Cloudflare dashboard and go to Workers & Pages.
2. Select Create application, then connect a GitHub repository.
3. Choose NixlekRaven/NIXHUB and the main branch.
4. Set the build command to: npm run build
5. Set the deploy command to: npx wrangler deploy
6. Keep the project root as the repository root.
7. Save and deploy. Cloudflare will provide a workers.dev address.
8. In the Worker settings, add TMDB_READ_TOKEN as a secret to enable live search.
9. Add STREAM_API_KEY as a Worker secret to enable movie and TV playback. The key is used to construct the provider's iframe URL; requires a domain-locked key. The key will be visible to a visitor in the iframe URL, so restrict it to your NIXHUB site domain in the provider's key settings/support before enabling playback.

The Cloudflare Worker name must match the name in wrangler.jsonc (nixhub). Add any custom domain from the Worker settings after the first successful deployment.

## Metadata API

The Worker provides:

- GET /api/health
- GET /api/anime-search?query=...
- GET /api/search?query=...
- GET /api/trending?type=all&window=week
- GET /api/details?type=movie&id=...
- GET /api/season?type=tv&id=...&season=...
- GET /api/player?type=movie&id=... (or type=tv&id=...&season=...&episode=...)

Create a TMDB account and obtain an API Read Access Token from your account settings. Add it as a Cloudflare Worker secret named TMDB_READ_TOKEN. Never put API credentials in browser JavaScript or commit them to this public repository.

TMDB and AniList provide metadata and artwork, not streaming rights. The configured playback service supplies an embeddable player; an API key alone does not establish rights to distribute every title, so use it only for content and territories covered by the provider's permissions and terms. AniList search does not require a private API token.

## Video playback

The NIXHUB player interface is displayed inside the site and does not send visitors to an external streaming website. Movie and TV playback can be embedded through the configured playback service when STREAM_API_KEY is configured. Its API key is included in its iframe URL and is therefore visible to visitors; use a domain-restricted key and do not treat it as a private server-only credential. Anime playback is not connected. NIXHUB does not host video files or provide unlicensed streams. A future player integration must use an authorized provider that permits embedded playback. Do not bypass subscriptions, DRM or access controls.

The bundled titles are discovery entries and do not include full movie or episode streams.

## Privacy and age-restricted content

No account or registration is required. Watchlist and recently viewed items are stored locally in the visitor's browser. NIXHUB does not currently create server-side user profiles.

The 18+ confirmation is a basic front-end gate, not identity or age verification. Any future adult catalogue must comply with applicable law and contain only lawful adult material involving consenting adults.

---

© 2026 NIXHUB
