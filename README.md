# IMAX Discovery — Stremio addon

A catalog-only Stremio addon inspired by [zeetstar/stremio-imax-catalog](https://github.com/zeetstar/stremio-imax-catalog). It does not provide video streams; use your existing Stremio addons to play titles.

## Catalogs

- **IMAX Discovery** — all titles
- **IMAX 1.43:1** — full-frame IMAX titles/sequences
- **IMAX 1.90:1** — expanded IMAX titles/sequences
- **IMAX Enhanced**
- **Open Matte**

Catalog search matches title, ratio, tags, genres and franchise names. Optional genre/tag filtering and sorting by rating, year or title are supported through catalog extras where the Stremio client exposes them.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm start
```

Open `http://localhost:7000/manifest.json` in Stremio, or use **Add addon** and paste that URL. For use on another device, replace `localhost` with the server's LAN IP. For use outside your home network, deploy the addon to a Node hosting service and use its HTTPS manifest URL.

## Keep the database updated

Set `IMAX_DATA_URL` to a public JSON or CSV URL. The addon checks it every 10 minutes (configurable with `REFRESH_MINUTES`) and keeps the last working dataset if a refresh fails.

JSON format:

```json
[
  {
    "imdb": "tt15398776",
    "title": "Oppenheimer",
    "year": 2023,
    "ratio": "1.43:1 sequences",
    "categories": ["imax-143"],
    "tags": ["nolan", "drama"],
    "genres": ["Drama", "History"],
    "franchises": [],
    "rating": 8.3,
    "description": "Optional short description",
    "poster": "https://example.com/poster.jpg",
    "background": "https://example.com/background.jpg"
  }
]
```

CSV is also accepted. Required columns: `imdb,title,year,ratio`. Optional columns: `categories,tags,genres,franchises,rating,description,poster,background`. Separate multi-value fields with semicolons; tags may use commas or semicolons.

### Category inference

If `categories` is omitted, the addon infers categories from `ratio` when it contains `1.43`, `1.90`, `Enhanced`, or `Open Matte`. Explicit category IDs are `imax-143`, `imax-190`, `imax-enhanced`, and `open-matte`.

## Database notes

The bundled dataset is a starter list, not an authoritative or exhaustive IMAX release database. Confirm each title's aspect ratio and availability on the specific disc/streaming edition before adding it. IMDb IDs are used as Stremio metadata IDs so Stremio can resolve posters and metadata through its installed metadata providers.

## Deploy

Deploy this folder as a Node.js service with `npm install` and `npm start`. Set `PORT` if your host requires it. Add `IMAX_DATA_URL` for scheduled database refreshes. Use the deployed HTTPS `/manifest.json` URL in Stremio.

## License

MIT
