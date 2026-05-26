# CapeWeb-1 Marketing Site

Marketing site for CapeWeb built on React 18 + Create React App, with scroll-driven sections and interactive UI. The homepage uses GSAP/ScrollTrigger, Locomotive Scroll, and custom hooks to orchestrate animation sequences and on-scroll transitions.

## Requirements

- Node.js 18+ recommended (Node 16 supported via `node-fetch` fallback in the API)
- npm 9+

## Project structure

- `src/index.js` - app bootstrap
- `src/pages` - route-level pages (Home, Services, Work, etc.)
- `src/components` - reusable UI and feature components
- `src/styles` - shared stylesheets
- `src/data` - content/data modules used by pages and components
- `src/hooks` - custom hooks (scroll, media queries, motion, etc.)
- `src/assets` - bundled image assets
- `public` - static assets and downloads
- `api` - serverless functions (Deepseek integration)
- `e2e` - Playwright tests

## Install and run (frontend only)

```bash
npm install
npm start
```

`npm start` runs the CRA dev server on `http://localhost:3000`. Serverless functions under `api/` are not available via the CRA dev server.

## Build

```bash
npm run build
```

Build output is written to `build/`.

## API: Deepseek syllabus remix

The CapeWeb Blueprint uses `/api/deepseek/run` to remix the syllabus. The function lives at `api/deepseek/run.js` and accepts a POST body shaped like:

```json
{
  "userBrief": {},
  "adaptivePlan": [],
  "quizStatuses": {},
  "softwareMap": "",
  "signature": null
}
```

If `DEEPSEEK_API_KEY` is missing, the API returns a fallback plan built from `adaptivePlan` and sets `mocked: true` in the response.

### Environment variables

- `DEEPSEEK_API_KEY` (required for live requests)
- `DEEPSEEK_MODEL` (optional, default: `deepseek-chat`)
- `DEEPSEEK_API_URL` (optional, default: `https://api.deepseek.com/v1/chat/completions`)

### Run API locally

Use a serverless dev runtime so the React app and `/api` functions run together, for example:

```bash
vercel dev
```

Any platform that maps `/api/*` to `api/` will work. Without a function runtime, the UI falls back to the client-side adaptive plan.

## Testing

Unit tests (CRA/Jest):

```bash
npm test
```

End-to-end tests (Playwright):

```bash
npx playwright test
```

## Deployment

This app is deployable to any CRA-compatible host. For the Deepseek endpoint, deploy to a platform that supports serverless functions and routes `/api/*` to `api/`.
