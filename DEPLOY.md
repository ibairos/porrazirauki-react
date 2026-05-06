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
