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
- `src/components/BorihyBrandLoader.vue`, `src/utils/animoraSvgEngine.ts`, & `src/assets/borihyBrandIntro.json` — Lazy-loaded, loop-capable Al-Borihy brand loading overlay for real async/waiting states.
- `src/utils/asyncToolView.ts` — Helper (`createAsyncToolView`) wrapping `defineAsyncComponent` with `BorihyBrandLoader` and retry backoff.
- `DESIGN.md` — Al-Borihy Advertising design system (colors, typography, RTL/M3 rules).
- `AGENTS.md` — Standalone repo guardrails (canonical shared files, dependency parity, host-safe imports).
- `.github/workflows/publish-to-tools.yml` — Ready-to-use CI workflow that verifies the tool and dispatches `<tool-id>-updated` to `BagitsoTools-`.
- `public/logo.svg`, `public/logo.png`, & `public/borihy/tools/borihy-brand-text.png` — Official Al-Borihy emblem and wordmark assets (also required when using `UnifiedStudioHeaderBar.vue` / `UnifiedStudioHelpModal.vue`).

## Shared Files (Canonical in the Host)

`src/types/studio.ts`, `src/composables/useBagistoBridge.ts`, and `src/utils/svgSanitizer.ts` (plus any per-tool `extraSharedFiles` like `UnifiedStudioHeaderBar.vue`, `UnifiedStudioHelpModal.vue`, `useAccessibleModal.ts`, `cadAndDomPrimitives.ts`, `BorihyBrandLoader.vue`, `animoraSvgEngine.ts`, and `borihyBrandIntro.json`) are canonical in the `BagitsoTools-` host repo and copied verbatim into every tool repo. Do not edit them independently here — edit them in the host, then run `npm run sync:shared` in the host (with `BORIHY_TOOL_TEMPLATE_DIR` pointing at this repo). The host sync fails the build if a tool repo's copies drift from the canonical files.

## Loading States (`BorihyBrandLoader`)

Use `BorihyBrandLoader` only for genuine waiting states (async view loading, WASM/PDF/PSD engine initialization, or long file processing). `borihyBrandIntro.json` is lazy-loaded only after `delayMs` (default `150ms`) so instant operations never flicker or bloat the initial bundle:

```vue
<BorihyBrandLoader
  :open="isProcessing"
  variant="contained"
  :locale="locale"
  :progress="progressPct"
  :label="locale === 'ar' ? 'جاري معالجة الملف...' : 'Processing file...'"
/>
```

For lazy-loaded views or sub-panels, wrap them with `createAsyncToolView(() => import('./HeavyStudioPanel.vue'))`.

## Creating Your Tool

1. Rename `src/tools/my-tool/` to `src/tools/<tool-id>/` and update `src/App.vue` to point to your new manifest.
2. Update `id`, `routeSlug`, `category`, titles, and `seo` metadata in `manifest.ts`, and set `TOOL_ID` in `.github/workflows/publish-to-tools.yml`.
3. Define your tool state and metrics in `types.ts`, implement normalization and calculations in `engine.ts`, and build your SVG/artifact output in `exporters.ts`.
4. Build the UI in `*View.vue` following `DESIGN.md` and supporting both `ar` (RTL) / `en` (LTR), `standalone` / `embed` modes, and `360px` mobile viewports (testable in `ToolDevHarness`).
5. Use relative imports (or `@/` pointing to `src/`) and declare any new npm dependency in `BagitsoTools-/package.json` first.
6. Update `src/__tests__/` tests and verify `borihy_tools:output-ready` envelope output in the dev harness.

## Onboarding Checklist in `BagitsoTools-`

1. Add this repository as a git submodule under `vendor-tools/borihy-tool-<tool-id>`.
2. Register the tool in `tools-sync.config.json` (adding `extraSharedFiles` if it uses `UnifiedStudioHeaderBar.vue`, `UnifiedStudioHelpModal.vue`, `useAccessibleModal.ts`, `cadAndDomPrimitives.ts`, or the 3-file `BorihyBrandLoader` kit).
3. Add the generated `src/tools/<tool-id>/` folder and test spec path to `.gitignore`.
4. Confirm `<tool-id>-updated` is listed in `.github/workflows/integrate-tool.yml` (`repository_dispatch.types`) and register the manifest in `src/registry/toolRegistry.ts`.
