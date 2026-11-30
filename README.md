# Porra Zirauki — web app

Porra Zirauki is a fantasy-cycling prediction league. Before a stage race
starts, each player picks a lineup of 12 riders within a 150-million budget
and answers a few prediction questions. The lineup then earns points from
every stage result, the general classification and the final jerseys, and
players compete in public or password-protected leagues.

This repo is the React frontend. The backend lives in
[API_Porrazirauki](https://github.com/ibairos/API_Porrazirauki).

- **Live:** <https://porrazirauki.ddns.net>
- **Who uses it:** a group of friends and friends of friends. It has run every
  season since 2019, with a few hundred registered players and 50–100 active
  each season. It has never been advertised.
- **Languages:** Spanish, Basque, Catalan and English.

<!-- Screenshots: add images under docs/screenshots/ and uncomment.
![Lineup builder with live budget](docs/screenshots/lineup.png)
![League standings](docs/screenshots/standings.png)
-->

## What it does

| Area | Pages |
|------|-------|
| Playing | Lineup builder with a live budget check, prediction questions, league standings with every player's lineup and answers, palmarès, all-time stats |
| Leagues | Create a league, join one (password for private leagues) |
| Admin console | Create competitions and questions, import riders and their aliases, trigger the points scrape for a stage, apply penalties, recalculate points |
| General | Firebase sign-in (Google and email), dark mode, language picker |

The admin console is how the league is actually run during a race: after
each stage an admin triggers the scrape, and the backend pulls the results
from procyclingstats.com, validates them and awards the points.

## Architecture

```mermaid
flowchart LR
    B[Browser] -->|static bundle| N[nginx on a Raspberry Pi]
    B -->|sign-in| F[Firebase Auth]
    B -->|REST + x-auth-token| A[Flask API]
    A -->|verifies ID token at sign-in| F
    A --> M[(MySQL)]
    A -->|scrapes results| P[procyclingstats.com]
```

- **React 17 + TypeScript**, built with Create React App.
- **UI:** AWS UI components (`@awsui/components-react`, now open-sourced as
  Cloudscape) with a dark-mode wrapper.
- **Data fetching:** React Query over a small Axios client
  (`src/common/fetchApiClient.ts`). Each endpoint has its own module under
  `src/api/`, and errors are mapped to typed classes (`src/api/errors/`).
- **Auth:** Firebase UI on the client. At sign-in the API verifies the
  Firebase ID token and stores it, and later calls send it in an
  `x-auth-token` header that the API checks against that stored session.
  Admin rights are enforced by the backend. `src/common/adminEmails.ts` only decides whether to show the
  admin menu.
- **i18n:** i18next with one JSON namespace per page
  (`src/i18n/resources/<lang>/`).
- **Game rules** shared with the backend (team size, budget) live in
  `src/common/const.ts`.

## Getting started

Requirements:

- Node 18. Newer versions break the PostCSS chain in `react-scripts` 4,
  which is why CI pins Node 18.
- On Node 17+, set `NODE_OPTIONS=--openssl-legacy-provider` for `npm start`
  and `npm run build` (see `.github/workflows/ci.yml`).

```bash
npm ci
cp .env.example .env.local   # optional, see below
NODE_OPTIONS=--openssl-legacy-provider npm start
```

Open <http://localhost:3000>.

Environment variables are optional. Without them, `src/common/const.ts` and
`src/repository/firebaseUtils.ts` fall back to the production API and
Firebase project, so the app runs against the live backend. Set
`REACT_APP_API_URL` in `.env.local` to point it at a local API instead.
[`DEPLOY.md`](DEPLOY.md) has the full list and the reasoning.

| Command | What it does |
|---------|--------------|
| `npm start` | Dev server with hot reload |
| `npm run build` | Production bundle in `build/` |
| `npm test` | Jest runner (CI runs it with `--watchAll=false`) |

## Deployment

The app is a static bundle served by nginx on the same Raspberry Pi as the
API. [`DEPLOY.md`](DEPLOY.md) covers environment variables, nginx headers
(CSP, caching, the stale-chunk fix), rollback and Search Console.

## Related

- [API_Porrazirauki](https://github.com/ibairos/API_Porrazirauki): Flask API,
  scoring and results scraper.
- [WorldCup-Poll](https://github.com/ibairos/WorldCup-Poll): a World Cup
  prediction game built later with Next.js.
