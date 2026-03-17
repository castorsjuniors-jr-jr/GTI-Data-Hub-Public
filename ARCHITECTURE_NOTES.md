# ARCHITECTURE_NOTES.md

## 1. Purpose of this file

This file gives technical orientation for working safely in the current prototype.

It does not replace code inspection. It helps identify the key files, data paths, and conventions before modifying the repository.

## 2. Core flow

The repository currently follows this practical chain:

process -> save -> read -> display

This is the central logic to preserve.

A change that affects business data should be checked, when relevant, across all four layers:
- processing endpoint;
- save endpoint;
- read endpoint;
- display components.

If the repository relies on local mocks for the same flow, update those too when needed.

## 3. Main file zones

### Processing
Likely includes:
- `src/api/processGte.ts`

This is where raw textual input is converted into a structured business object.

### Persistence
Likely includes:
- `src/api/saveGte.ts`
- `src/api/getGteEntries.ts`

These files define what is actually stored and read back.

### UI
Likely includes:
- `src/components/ProcessTab.tsx`
- `src/components/GteFicheView.tsx`
- `src/components/DatabaseTab.tsx`
- `src/components/SaveDialog.tsx`
- status and quality subcomponents

These files expose the current business model to the user.

### Local mocks
Likely includes:
- `src/mocks/zite-endpoints-sdk.ts`
- `src/mocks/zite-integrations-backend-sdk.ts`

When the repository depends on local mock behavior to stay runnable, business-shape changes may need to be reflected there as well.

## 4. Naming conventions

A key convention already exists in the prototype:

- processing output may use `snake_case`
- persistence and UI may use `camelCase`

Examples:
- `experience_type_code` -> `experienceTypeCode`
- `review_note` -> `reviewNote`
- `internal_structured_summary` -> `internalStructuredSummary`

This is not an error by itself, but it requires careful explicit mapping.

Do not silently assume that field names are already aligned across layers.

## 5. Current business-layer fields

The current baseline includes status and review-oriented fields.

Examples likely present in the V0.2 baseline:
- record status
- review status
- prerequisite status
- publication status
- evidence strength
- review note
- validation rationale
- priority data gaps
- evidence needed
- internal structured summary
- guide card draft

When extending the model, preserve consistency between:
- processing schema,
- save schema,
- read schema,
- display usage,
- and mocks.

## 6. Persistence notes

The prototype uses Google Sheets persistence for the current stage.

That means:
- if a new persisted field is added, the corresponding Sheets column may also need to exist;
- manual migration may still be part of the workflow;
- a change is not complete if the code expects a column that does not exist.

Always surface required Sheets columns explicitly in the final explanation.

## 7. UI philosophy

The UI is not meant to behave like a polished travel sales interface.

Its role is to show:
- structuration,
- statuses,
- review,
- validation preparation,
- quality checks,
- internal summary,
- publication draft,
- and data gaps.

UI changes should favor:
- readability,
- business clarity,
- and credibility of the review workflow.

Avoid adding decorative complexity.

## 8. Risk zones when changing code

Be particularly careful with:
- fields used both in processing and persistence;
- summary fields that may be confused with public content;
- status labels and business labels shown in multiple components;
- type mismatches between processing and persistence;
- null handling and "non renseigné" display logic;
- local mocks that can drift away from the real endpoint contracts.

## 9. Expected behavior before coding

Before making changes, identify:
- the exact file path of the current business flow;
- whether the field already exists in one layer but not the others;
- whether the change is display-only, persistence-only, or full-chain;
- whether a Sheets change is required;
- whether a mock update is required.

## 10. Preferred implementation style

Prefer:
- minimal change sets;
- localized refactors;
- explicit mapping;
- clear typing;
- conservative UI changes;
- testable increments.

Avoid:
- large rewrites;
- renaming many files at once;
- abstracting too early;
- inventing generic frameworks the repository does not need.
