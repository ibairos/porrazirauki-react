# Deployment runbook

The app is a plain CRA static bundle served by nginx on the Raspberry Pi.
There is nothing server-rendered — `npm run build` produces a `build/`
directory that can be copied under `/var/www/pz/`.

## Environment variables (build-time)

CRA inlines every `REACT_APP_*` variable at **build time**, so they must be
set before `npm run build` runs. See `.env.example` for the full list.

Minimal set to set on the build host (or in `.env.production.local`, which
is gitignored):

- `REACT_APP_API_URL` — the backend base URL (e.g. `https://porrazirauki.ddns.net:5000`).
- `REACT_APP_FIREBASE_*` — Firebase web app config. Safe to commit if we
  ever want to; these are project identifiers, not secrets.

If no env file is provided, `src/common/const.ts` and
`src/repository/firebaseUtils.ts` fall back to the current production
values so the build still produces a working bundle.

## Recommended nginx headers

The response headers below should be set at the nginx layer. None of them
are enforced by the client, so missing them only weakens security — they
do not break functionality.

```
add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "
  default-src 'self';
  script-src 'self' 'unsafe-inline';
  img-src 'self' https://flagcdn.com data:;
  connect-src 'self' https://porrazirauki.ddns.net:5000 https://*.firebaseio.com https://*.googleapis.com;
  frame-ancestors 'none';
" always;
```

Notes:

- `script-src 'unsafe-inline'`: CRA 4 inlines the webpack runtime into
  `index.html`. Tightening this requires either migrating to Vite (which
  emits no inline scripts by default) or adding a nonce per build. Leave
  `'unsafe-inline'` until that migration happens.
- `connect-src`: include every backend the app actually talks to. The
  production domain, Firebase Realtime DB (`*.firebaseio.com`) and Google
  APIs (`*.googleapis.com`, for sign-in).
- `frame-ancestors 'none'` is a clickjacking defence; strictly we could
  also send `X-Frame-Options: DENY` but CSP supersedes it.

## Zero-downtime deploy

Use the updated `deploy.sh` (Phase 10). It builds into a staging directory
and atomically swaps it with the live one, keeping the previous build
around for quick rollback.

## Rollback

If a bad build goes out:

```sh
sudo rm -rf /var/www/pz
sudo mv /var/www/pz.old.<timestamp> /var/www/pz
sudo systemctl reload nginx
```

## SEO / Google Search discoverability

The app is a client-side-rendered CRA bundle. Googlebot *does* execute
JavaScript, but it indexes the static HTML shell much more aggressively,
so the important SEO signals live in `public/index.html`, `public/robots.txt`
and `public/sitemap.xml`. After every deploy, verify:

- `https://porrazirauki.ddns.net/robots.txt` returns the committed file
  (and points at `/sitemap.xml`).
- `https://porrazirauki.ddns.net/sitemap.xml` is served as `application/xml`.
- `view-source:https://porrazirauki.ddns.net/` shows the `<title>`,
  `<meta name="description">`, canonical link and JSON-LD block from
  `public/index.html`.

### nginx: make sure crawlers can fetch robots.txt and sitemap.xml

CRA's SPA fallback usually rewrites everything to `index.html`. Make sure
the two crawler files are served as-is (not as HTML). A typical location
block:

```
location = /robots.txt   { try_files $uri =404; add_header Content-Type text/plain; }
location = /sitemap.xml  { try_files $uri =404; add_header Content-Type application/xml; }

location / {
    try_files $uri /index.html;
}
```

### Register the site in Google Search Console

1. Go to https://search.google.com/search-console and add a new property
   of type **URL prefix** with value `https://porrazirauki.ddns.net/`.
2. Pick **HTML file** verification. Google gives you a file like
   `google<hash>.html`. Drop it in `public/` **unchanged** and deploy:
   once `https://porrazirauki.ddns.net/google<hash>.html` serves the
   file, click *Verify*. (Keep the file committed so it survives future
   deploys.)
3. In Search Console → *Sitemaps*, submit `sitemap.xml`. Google will
   schedule a crawl; it may take several days for pages to appear in
   results.
4. Optional but useful: use *URL Inspection* → *Request indexing* on the
   home page and `/about` to speed up the first crawl.

### Update the sitemap when routes change

`public/sitemap.xml` is a static file. If you add or rename a public
(unauthenticated) route in `src/App.tsx`, update `sitemap.xml` in the
same change. Authenticated-only routes should stay out of the sitemap
and are already `Disallow`'d in `robots.txt`.
