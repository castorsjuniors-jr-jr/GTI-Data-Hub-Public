# TASKING_CODEX.md

## How to start any new task in this repository

For every significant task, follow this sequence.

### Step 1
Inspect the current repository structure.

### Step 2
Summarize the current affected data flow in plain language.

### Step 3
List the minimal set of files to modify.

### Step 4
State assumptions, risks, and any required manual migration.

### Step 5
Implement the smallest coherent version of the requested change.

### Step 6
Explain what changed and why.

## Standard response shape expected from Codex

Before coding, provide:
1. a short repository reading;
2. the relevant current flow;
3. the list of files to modify;
4. the implementation plan.

After coding, provide:
1. modified files;
2. summary of changes;
3. migration or Sheets column requirements;
4. checks run, if any;
5. remaining limitations.

## Preferred branch behavior

Do not work directly on `main` unless explicitly requested.

Prefer a feature branch such as:
- `feature/v0-3-evidence`
- `feature/review-flow-extension`
- `feature/sheets-alignment`

## Immediate priority example

A typical next task is:

Introduce a lightweight Evidence object and an evidence-oriented review flow, without unnecessary refactor.

This should usually be done by:
- identifying the smallest valid business shape for Evidence;
- connecting it to the existing review logic;
- deciding whether it needs persistence immediately or only processing/display support first;
- avoiding a full relational redesign at this stage.
