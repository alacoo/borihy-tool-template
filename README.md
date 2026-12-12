# Borihy Single-Tool Starter Template (`borihy-tool-template`)

Minimal standalone template for building and testing a Borihy web tool in isolation with the Bagisto output envelope contract (`borihy_tools:output-ready`).

## Commands

```bash
npm install
npm run dev      # Start dev harness at http://localhost:3000
npm run lint     # Run TypeScript check (tsc --noEmit)
npm run test     # Run Vitest unit tests
npm run build    # Build production bundle
```

## Structure

- `src/tools/<tool-slug>/` — All tool code in one self-contained folder (`types.ts`, `engine.ts`, `exporters.ts`, `manifest.ts`, `*View.vue`).
- `src/harness/ToolDevHarness.vue` — Dev simulator for `locale` (`ar`/`en`), `mode` (`standalone`/`embed`), and `borihy_tools:output-ready` envelope inspection.
- `src/composables/useBagistoBridge.ts` — Standardized `BorihyToolsOutputEnvelope` builder and Bagisto event/form dispatcher.
- `src/utils/svgSanitizer.ts` — Shared fail-closed SVG sanitizer helper.

## Shared Files (Canonical in the Host)

`src/types/studio.ts`, `src/composables/useBagistoBridge.ts`, and `src/utils/svgSanitizer.ts` are canonical in the `BagitsoTools-` host repo and copied verbatim into every tool repo. Do not edit them independently here — edit them in the host, then run `npm run sync:shared` in the host (with `BORIHY_TOOL_TEMPLATE_DIR` pointing at this repo). The host sync fails the build if a tool repo's copies drift from the canonical files.

## Creating Your Tool

1. Rename `src/tools/my-tool/` to `src/tools/<tool-slug>/` and update `src/App.vue` to point to your new manifest.
2. Update `id`, `routeSlug`, `category`, titles, and `seo` metadata in `manifest.ts`.
3. Define your tool state and metrics in `types.ts`, implement normalization and calculations in `engine.ts`, and build your SVG/artifact output in `exporters.ts`.
4. Build the UI in `*View.vue` supporting both `ar` (RTL) / `en` (LTR) and `standalone` / `embed` modes.
5. Update `src/__tests__/` tests and verify `borihy_tools:output-ready` envelope output in the dev harness before integrating into the host storefront.
