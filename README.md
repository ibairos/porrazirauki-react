# Porra Zirauki — web app

Porra Zirauki is a fantasy-cycling prediction league. Before a race starts,
each player picks a lineup within a budget and makes one of the riders
captain. The lineup then earns points from the results of the race. The
captain's points are multiplied, and the cheaper the captain, the more.
Players compete in public or password-protected leagues.

There are three kinds of race, each with its own points:

| Kind | Lineup | Scores | Features |
|------|--------|--------|----------|
| Grand tour | 12 riders, 150 millions | Every stage and the final classifications | Questions, captain, most combative rider, last rider, first Basque and jerseys |
| One-week race | 8 riders, 100 millions | The same, with fewer points | The same |
| One-day race | 8 riders, 100 millions | The result | Captain, first Basque and, if the admin wants them, questions |

The admin can switch any of those features off in a race, and the pages leave
out whatever it doesn't have. Without questions there is no questions page, no
place for them in the menu and no reminder to answer them.

This repo is the React frontend. The backend lives in
[API_Porrazirauki](https://github.com/ibairos/API_Porrazirauki).

- **Live:** <https://porrazirauki.ddns.net>
- **Who uses it:** a group of friends and friends of friends. It has run every
  season since 2019, with a few hundred registered players and 50–100 active
  each season. It has never been advertised.
- **Languages:** Spanish, Basque, Catalan and English.

## What it does

| Area | Pages |
|------|-------|
| Playing | Lineup builder with a live budget check and a captain, prediction questions, a countdown to the start, copying both from another league, league standings with every player's lineup and answers, a chart of the positions stage by stage and the leader, points and mountain jerseys of the league, palmarès by kind of race, all-time stats |
| Leagues | Create a league, join one (password for private leagues) |
| Admin console | Create competitions and choose their features, add questions, set when a competition starts, import riders and their aliases, score a stage, set its most combative rider by hand, apply penalties, recalculate points |
| General | Firebase sign-in (Google and email), dark mode, language picker |

The admin console is how the league is actually run during a race: after
each stage an admin asks for its points, and the backend reads the results
from the race's own site, checks that the stage is over and awards them. The
races it knows how to read are in `src/common/races.ts`.

A competition closes by itself at its start time, which is typed in Spanish
time. The countdowns follow the server's clock, and the server is what refuses
a late lineup.

## Architecture

```mermaid
flowchart LR
    B[Browser] -->|static bundle| N[nginx on a Raspberry Pi]
    B -->|sign-in| F[Firebase Auth]
    B -->|REST + x-auth-token| A[Flask API]
    A -->|verifies ID token at sign-in| F
    A --> M[(MySQL)]
    A -->|reads results| P[Sites of the races, CQ Ranking and Wikipedia]
```

- **React 19 + TypeScript 7**, built with Vite and tested with Vitest.
- **UI:** [Cloudscape](https://cloudscape.design) components
  (`@cloudscape-design/components`), including its own dark mode.
- **Data fetching:** [TanStack Query](https://tanstack.com/query) (React Query)
  over a small Axios client (`src/common/fetchApiClient.ts`). Its settings are
  in `src/common/queryClient.ts`. Each endpoint has its own module under
  `src/api/`, and errors are mapped to typed classes (`src/api/errors/`).
- **Auth:** Firebase holds the accounts, behind our own form
  (`src/pages/auth/`): Google, or an email and a password. At sign-in the API
  verifies the Firebase ID token and stores it, and later calls send it in an
  `x-auth-token` header that the API checks against that stored session.
  Admin rights are enforced by the backend. `src/common/adminEmails.ts` only decides whether to show the
  admin menu.
- **i18n:** i18next with one JSON namespace per page
  (`src/i18n/resources/<lang>/`).
- **Game rules** come from the backend: the size and the budget of a lineup
  and the features (`src/model/Feature.ts`) with each competition, and the
  points from `GET /rules`. Only the captain's
  multipliers are also here, in `src/common/const.ts` (`app/common/captain.py`
  there). Change both together.

## Getting started

Requires Node 24 or newer. CI and the Raspberry Pi use the one in `.nvmrc`.

```bash
nvm use
npm ci
cp .env.example .env.local   # optional, see below
npm start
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
| `npm run build` | Checks the types and leaves the production bundle in `build/` |
| `npm test` | Runs the tests on every change (`npm test -- --run` for once) |
| `npm run lint` | Oxlint, with the rules in `.oxlintrc.json` |

## Deployment

The app is a static bundle served by nginx on the same Raspberry Pi as the
API. [`DEPLOY.md`](DEPLOY.md) covers environment variables, nginx headers
(CSP, caching, the stale-chunk fix), rollback and Search Console.

## Related

- [API_Porrazirauki](https://github.com/ibairos/API_Porrazirauki): Flask API,
  scoring and race results.
- [WorldCup-Poll](https://github.com/ibairos/WorldCup-Poll): a World Cup
  prediction game built later with Next.js.
