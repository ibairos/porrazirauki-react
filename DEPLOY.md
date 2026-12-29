# Deployment runbook

The app is a plain static bundle, built with Vite and served by nginx on the Raspberry Pi.
There is nothing server-rendered — `npm run build` produces a `build/`
directory that can be copied under `/var/www/pz/`.

## Environment variables (build-time)

Vite inlines every `REACT_APP_*` variable at **build time**, so they must be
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
  script-src 'self';
  img-src 'self' https://flagcdn.com https://commons.wikimedia.org https://upload.wikimedia.org data:;
  connect-src 'self' https://porrazirauki.ddns.net:5000 https://*.firebaseio.com https://*.googleapis.com;
  frame-ancestors 'none';
" always;
```

Notes:

- **Not live yet**, except `Strict-Transport-Security`. Try the CSP with a
  real Google sign-in first: Firebase opens a popup and loads scripts from
  `apis.google.com`, which `script-src` below doesn't allow.
- `connect-src`: include every backend the app actually talks to. The
  production domain, Firebase Realtime DB (`*.firebaseio.com`) and Google
  APIs (`*.googleapis.com`, for sign-in).
- `img-src`: the flags, and the photos of the riders (Wikimedia Commons
  redirects to `upload.wikimedia.org`).
- `frame-ancestors 'none'` is a clickjacking defence; strictly we could
  also send `X-Frame-Options: DENY` but CSP supersedes it.

## Deploy

On the Pi:

```sh
git pull
nvm use        # the version in .nvmrc; "nvm install" the first time
./deploy.sh
```

It installs exactly what `package-lock.json` says and builds. If either
fails, the live site is not touched. Then it copies the new files next to
the old ones and replaces `index.html` last, so visitors always get a
complete site. The last two builds are kept in `~/pz-builds`.

If the API changes too, deploy the API first: a new page may ask for
something that the old API doesn't have.

## nginx: cache headers and 404 for missing chunks

Every `npm run build` produces new hashed chunk filenames
(`static/AdminPage-<hash>.js`). If a browser keeps an old `index.html` cached for
more than one deploy, it requests chunk filenames that no longer exist on
disk. Two problems compound that:

1. The default SPA `try_files $uri /index.html;` block returns
   `index.html` for any unknown path — including the missing chunk URL —
   so the browser tries to parse HTML as JS and you get
   **`Uncaught SyntaxError: Unexpected token '<'`**.
2. Without explicit cache headers nginx may also let intermediate caches
   keep the stale `index.html` indefinitely.

The fix is two-fold. The static `<meta http-equiv="Cache-Control">` tags
in `index.html` already cover most browsers, but the authoritative
fix lives at the nginx layer. This is live since December 2026:

```
# The build puts a hash in these names, so a name never changes its content.
# (add_header in a location drops the server's own, hence the repeated HSTS.)
location /static/ {
    root /var/www/pz;
    try_files $uri =404;
    add_header Cache-Control "public, max-age=31536000, immutable";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
}

# The page itself is checked every time, so a deploy is seen at once.
location / {
    root /var/www/pz;
    index index.html index.htm;
    try_files $uri $uri/ /index.html;
    add_header Cache-Control "no-cache";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
}

gzip_types text/css application/javascript application/json application/xml image/svg+xml image/x-icon text/plain;
gzip_comp_level 6;
gzip_min_length 1000;
gzip_vary on;
```

The crucial change vs. the previous setup is the `=404` in
`location /static/` — chunk requests that miss now return a real 404
instead of the HTML shell, which is what produces the
"Unexpected token '<'" error in stale-cache scenarios. The browser will
just re-request `index.html`, get the fresh one, and pick up the new
chunk hashes.

## nginx: Brotli

`deploy.sh` leaves a Brotli copy (`.br`) next to every script and style. On a
first visit that is about 435 kB instead of 560. This nginx has no Brotli
module, so it's told by hand to send those copies to the browsers that accept
them, which over HTTPS are all the current ones. Anyone else, or a build
without copies, gets gzip as before.

```
# At the top of the file, outside server { }.
# ".no" is a name that doesn't exist, so try_files goes on to @static.
map $http_accept_encoding $brotli_copy {
    default ".no";
    "~(^|[ ,])br($|[ ,;])" ".br";
}

# Before location /static/, which still serves fonts and pictures.
location ~ ^/static/.+\.js$ {
    root /var/www/pz;
    try_files $uri$brotli_copy @static;
    gzip off;
    types { }
    default_type application/javascript;
    add_header Content-Encoding br;
    add_header Vary Accept-Encoding;
    add_header Cache-Control "public, max-age=31536000, immutable";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
}

location ~ ^/static/.+\.css$ {
    root /var/www/pz;
    try_files $uri$brotli_copy @static;
    gzip off;
    types { }
    default_type text/css;
    add_header Content-Encoding br;
    add_header Vary Accept-Encoding;
    add_header Cache-Control "public, max-age=31536000, immutable";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
}

location @static {
    root /var/www/pz;
    try_files $uri =404;
    add_header Cache-Control "public, max-age=31536000, immutable";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
}
```

A newer Raspberry Pi OS has the module (`libnginx-mod-http-brotli-static`):
with it, all of this is `brotli_static on;` in `location /static/`.

## Rollback

Back to the build that was live before the last deploy, in seconds:

```sh
./deploy.sh rollback
```

Running it again undoes the rollback. To go further back, rebuild the last
good commit:

```sh
git checkout <last-good-sha>
./deploy.sh
git checkout main
```

Commits up to `16d12ce` were built with Create React App: `nvm use 20` for
those.

## SEO / Google Search discoverability

The app is rendered in the browser. Googlebot *does* execute
JavaScript, but it indexes the static HTML shell much more aggressively,
so the important SEO signals live in `index.html`, `public/robots.txt`
and `public/sitemap.xml`. After every deploy, verify:

- `https://porrazirauki.ddns.net/robots.txt` returns the committed file
  (and points at `/sitemap.xml`).
- `https://porrazirauki.ddns.net/sitemap.xml` is served as `application/xml`.
- `view-source:https://porrazirauki.ddns.net/` shows the `<title>`,
  `<meta name="description">`, canonical link and JSON-LD block from
  `index.html`.

### nginx: make sure crawlers can fetch robots.txt and sitemap.xml

The SPA fallback rewrites everything to `index.html`. Make sure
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
