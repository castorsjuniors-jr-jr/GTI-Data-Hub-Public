# AGENTS.md

## Repository identity

This repository contains the GTI Data Hub prototype for Good Travel Experiences (GTE).

It is not a generic software exercise. It supports a Master's internship and research project focused on:
- structuring GTE data;
- preserving uncertainty and missing data;
- supporting review, validation, and publication preparation;
- improving comparability of proofs and indicators;
- preparing future interoperability with partners and future data flows.

Current stable baseline: V0.2 on `main`.

## Read these files before making decisions

Read and use, in this order:
1. `AGENTS.md`
2. `PROJECT_CONTEXT.md`
3. `ARCHITECTURE_NOTES.md`
4. `TASKING_CODEX.md`

Do not ignore the domain distinctions and constraints documented there.

## Core non-negotiable rules

- Never invent a datum, proof, KPI, label, certification, partner, or business rule.
- Never turn ambiguous sustainability information into a confirmed fact.
- Preserve uncertainty, missing fields, ambiguity, and review needs explicitly.
- Use a sober, analytical, non-marketing tone in code comments, labels, summaries, and generated text.
- Avoid unnecessary refactors.
- Prefer localized, readable, testable changes.
- Respect the existing architecture unless a change is clearly justified.
- If a field exists in `snake_case` in processing and `camelCase` in persistence or UI, map it carefully and explicitly.
- Any new business layer must be connected, when relevant, to:
  - processing,
  - persistence,
  - read flow,
  - display,
  - and, if needed, local mocks.

## Domain distinctions to preserve

When relevant, keep these distinct:
- GTE
- organization
- destination
- content
- itinerary
- POI
- evidence
- KPI
- publication
- validation status

Also distinguish:
- unitary GTE
- composite object
- stay or package
- territorial brand
- editorial selection

Do not conflate:
- Green Destinations Foundation
- Good Travel Institute
- Good Travel Alliance

## Existing prototype baseline

The current repository already includes:
- a process -> save -> read -> display flow;
- V0.2 business statuses;
- review flow fields;
- lightweight quality checks;
- internal structured summary;
- guide card draft;
- Google Sheets persistence for the current prototype model;
- local mocks used to keep the prototype runnable.

Treat `main` as the stable V0.2 baseline.

## Expected working method

Before coding:
1. inspect the repository structure;
2. summarize the current flow affected by the task;
3. identify the minimal set of files to modify;
4. explain the implementation plan briefly.

When coding:
- make the smallest coherent change set;
- explain assumptions clearly;
- surface any missing Sheets column or migration step explicitly;
- keep current UI behavior unless the task explicitly changes it;
- avoid introducing fake data just to satisfy the UI.

After coding:
1. summarize what changed;
2. list modified files;
3. explain any manual migration or Google Sheets update still required;
4. run the relevant checks if available.

## Branch policy

- Do not work directly on `main` unless explicitly asked.
- Prefer feature branches.
- Use `main` as the stable reference branch.

## Immediate likely next direction

The next likely step is V0.3:
introduce a lightweight Evidence object and an evidence-oriented review flow, without breaking the V0.2 baseline and without unnecessary refactor.
