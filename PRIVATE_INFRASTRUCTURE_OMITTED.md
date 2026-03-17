# Private Infrastructure Omitted

This public repository intentionally omits private infrastructure files from the connected working version of the prototype.

## Omitted Files

- `zite.config.json`
- `zite.lock`
- `GTE Corse Builder.json`

## Why They Are Omitted

- `zite.config.json` contains private service connection identifiers and internal integration naming.
- `zite.lock` contains real spreadsheet identifiers and generated table/field mappings.
- `GTE Corse Builder.json` duplicates those private details and also contains editor/export metadata specific to the private working environment.

## What Replaces Them

- `zite.config.example.json` is included only as an illustrative placeholder.
- No public `zite.lock` example is provided, because it is generated and environment-specific.
- The public demo runs through local mock aliases configured in `vite.config.ts`.

## If You Need A Private Connected Variant

Create your own local `zite.config.json` and regenerate `zite.lock` in your own environment. Do not commit those files to the public repository.
