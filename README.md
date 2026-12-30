<a name="amdb-top"></a>

<div align="center">

<a href="https://ihshamim.github.io/AMDb/"><img src="docs/readme/cinema.svg" width="100%" alt="AMDb • All Movie Database"></a>

**Find a film, watch its trailer and save it for movie night.**

<a href="https://ihshamim.github.io/AMDb/"><img src="docs/readme/explore.svg" width="190" alt="Explore movies"></a>
<a href="https://ihshamim.github.io/AMDb/preview.html"><img src="docs/readme/preview.svg" width="190" alt="Mobile preview"></a>
<a href="https://github.com/ihshamim/AMDb/issues"><img src="docs/readme/issues.svg" width="190" alt="Report an issue"></a>

[Tour](#tour) · [Features](#features) · [Local setup](#local-setup) · [Deployment](#deployment) · [Credits](#credits)

</div>

## Tour

<a href="docs/screenshots/desktop.jpg"><img src="docs/screenshots/desktop.jpg" width="73%" alt="Desktop in light mode"></a> <a href="docs/screenshots/mobile.jpg"><img src="docs/screenshots/mobile.jpg" width="25%" alt="Mobile in dark mode"></a>

Select a screenshot to enlarge it. [Try the responsive preview](https://ihshamim.github.io/AMDb/preview.html) at 320, 390, 768 or 1024 px.

## Features

| Explore | How it works |
| --- | --- |
| Spotlight | Step through featured films or browse Trending, Popular, Now playing and Top rated. |
| Search | Type a title, choose a suggestion or use voice input in supported browsers. |
| Filters | Open Filters on mobile to narrow loaded movies by genre and year. Sort by rating or release date. Load more to expand the results. |
| Movie details | View the synopsis, runtime, director and cast. Play an available YouTube trailer or copy a direct link. |
| Personal lists | Use the heart for favorites and the bookmark for the watchlist. Your lists and theme stay in the current browser. Clearing site storage removes them. |

## Local setup

Run these commands with Git and Python 3 installed.

```sh
git clone https://github.com/ihshamim/AMDb.git
cd AMDb
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). No build step is required. Live results require network access and an authorized TMDB key.

<details>
<summary><strong>Project files</strong></summary>

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Page structure and API configuration |
| [style.css](assets/css/style.css) | Responsive layout, themes and reduced motion |
| [app.js](assets/js/app.js) | Search, caching, saved lists and navigation |
| [preview.html](preview.html) | Responsive layout checks |
| [worker.mjs](worker/worker.mjs) | Optional server-side TMDB gateway |

</details>

## Deployment

The [Pages workflow](.github/workflows/static.yml) publishes the `main` branch. [Check deployment status](https://github.com/ihshamim/AMDb/actions/workflows/static.yml).

<details>
<summary><strong>TMDB configuration for forks</strong></summary>

Configure your own authorized TMDB credentials. Static pages expose client keys. For a private credential, route requests through a server with restricted endpoints and rate limits. Never put a private token in the static files.

### Optional private API setup

Deploy `worker/worker.mjs` separately as a Cloudflare Worker. Set TMDB_TOKEN as a Worker secret with your own TMDB read token. Bind a rate limiter as LIMITER, for example 60 requests per 60 seconds per IP. Only the ihshamim.github.io origin is accepted. Update the origin for forks. After testing, replace the inline demo key declaration in index.html with `const MOVIE_PROXY = "https://your-worker.example/"`. Revoke the old key if it belongs to you. Never put the token in GitHub Pages.

</details>

<details>
<summary><strong>Release checks</strong></summary>

- Check light and dark themes on narrow and wide screens.
- Search with punctuation, switch lists during loading and retry a failed request.
- Test saving and removing a title, refreshing, sharing and browser navigation.
- Check keyboard focus, missing artwork and movies without trailers.

</details>

## Credits

Built by [IH Shamim](https://github.com/ihshamim) · [All rights reserved](LICENSE)

This product uses the [TMDB API](https://www.themoviedb.org/) but is not endorsed or certified by TMDB. Artwork and videos belong to their respective owners.

<p align="center"><a href="#amdb-top">↑ Back to top</a></p>
