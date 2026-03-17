# GTI Data Hub Public Demo

This repository is a public-shareable demo of the GTI Data Hub prototype for Good Travel Experiences (GTE).

It preserves the prototype's business logic and architecture while omitting private Zite infrastructure details. The public variant runs against local mock endpoints and local mock persistence rather than live Google Sheets or private service connections.

## What This Demo Shows

- `process -> save -> read -> display` workflow
- V0.2 statuses, review fields, quality checks, internal structured summary, and guide card draft
- a first lightweight Evidence object with an evidence-oriented review flow
- the current UI and mock-backed data flow used to explore structuration and review logic

## Architecture

- `src/api/`: processing and persistence contracts
- `src/components/`: process tab, fiche view, database tab, save flow, status and quality displays
- `src/mocks/`: public demo runtime used instead of private infrastructure
- `vite.config.ts`: aliases `zite-endpoints-sdk` and `zite-integrations-backend-sdk` to local mocks

## Run Locally

```bash
npm ci
npm run dev
npm run build
```

## Public Repo Scope

This public repository does not include live infrastructure files such as:

- `zite.config.json`
- `zite.lock`
- the private Zite builder export

See `PRIVATE_INFRASTRUCTURE_OMITTED.md` for details.

## Notes

- In this public variant, save/read behavior uses local mock logic and localStorage or in-memory storage.
- The repository is intended to demonstrate prototype architecture, business distinctions, and review-oriented data handling.
- If you need a connected private environment, create your own local infrastructure files outside version control.
