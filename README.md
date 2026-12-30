<img src="logo.svg" width="60" alt="AMDb">

# AMDb · All Movie Database

[Explore movies](https://ihshamim.github.io/AMDb/) · [Report a problem](https://github.com/ihshamim/AMDb/issues)

Browse today's trending films, switch between five featured titles, or look up a specific movie. Open a poster for the synopsis, cast, director, runtime and a trailer when available.

| Control | What it does |
| --- | --- |
| Search | Type a title or use voice input in supported browsers. Suggestions appear after results arrive. |
| Genre, year and sorting | Narrow or reorder loaded titles. Load more to expand the selection. |
| ♥ and ＋ | Keep favorites and a separate watchlist in this browser. Clearing site storage removes both. |
| Share link | Copy a direct movie link. Escape closes a trailer or details. |

## Screenshots

<a href="desktop.jpg"><img src="desktop.jpg" width="75%" alt="Desktop in light mode"></a> <a href="mobile.jpg"><img src="mobile.jpg" width="21%" alt="Mobile in dark mode"></a>

[Open the 390 px preview](https://ihshamim.github.io/AMDb/preview.html)

## Development

Serve this directory with `python3 -m http.server 8000` and visit http://localhost:8000. No dependencies or bundler are needed. The page markup lives in index.html, layout in style.css and data, routing and rendering in app.js.

For a fork, configure your own authorized TMDB credentials. Static pages expose client keys. For a private credential, route requests through a server with restricted endpoints and rate limits. Never put a private token in the static files.

### Optional private API setup

Deploy worker.mjs separately as a Cloudflare Worker. Set TMDB_TOKEN as a Worker secret with your own TMDB read token. Bind a rate limiter as LIMITER, for example 60 requests per 60 seconds per IP. Only the ihshamim.github.io origin is accepted. Update the origin for forks. After testing, replace the inline demo key declaration in index.html with `const MOVIE_PROXY = "https://your-worker.example/"`. Revoke the old key if it belongs to you. Never put the token in GitHub Pages.

## Deployment and checks

The static Pages workflow publishes main. Test search with punctuation, slow connections, retry, missing posters, saved lists after refresh, deep links, keyboard navigation and both color themes on narrow and wide screens.

## Credits

Created by [IH Shamim](https://github.com/ihshamim). This product uses the TMDB API but is not endorsed or certified by TMDB. Movie artwork and videos belong to their respective owners.

