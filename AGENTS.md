# Borihy Single-Tool Repo Rules

## 1. Canonical Shared Files (Do Not Edit Here)
- `src/types/studio.ts`, `src/composables/useBagistoBridge.ts`, and `src/utils/svgSanitizer.ts` (plus `templateSharedFiles` and any `extraSharedFiles` configured in `BagitsoTools-/tools-sync.config.json`, such as `AnimoraSvgStage.vue`, `BorihyBrandLoader.vue`, `animoraSvgEngine.ts`, `borihyToolLaunchIntro.json`, `borihyBrandIntro.json`, `UnifiedStudioHeaderBar.vue`, `UnifiedStudioHelpModal.vue`, `useAccessibleModal.ts`, and `cadAndDomPrimitives.ts`) are canonical in `bagisto_tools` (`BagitsoTools-`).
- Never edit those shared files inside a standalone tool repo; `assertNoSharedDrift` fails host CI on any mismatch. Edit them in `bagisto_tools`, run `npm run sync:shared`, and commit the synced files here.

## 2. No Phantom Dependencies
- Never import or add an npm package in `package.json` unless a compatible version is already declared in `bagisto_tools/package.json`. Host sync (`assertToolDepsDeclared`) copies code only and rejects undeclared dependencies.

## 3. Host-Safe Module Layout & Imports
- Keep all tool source files under `src/tools/<tool-id>/` (with `manifest.ts` as entry) and unit tests under `src/__tests__/`.
- Use relative imports inside `src/tools/<tool-id>/` (or `@/` pointing strictly to `src/`, matching the host `studio-src/` alias). Never import host-only modules absent from `sharedFiles`/`extraSharedFiles` (such as `src/types/tools.ts`).

## 4. Design & CI Alignment
- Follow `DESIGN.md` (Oceanic Petrol `#33678f`, Abyssal Navy `#19384d`, Warm Industrial Amber `#e8913a` max 10% with `#161d1d` ink, `Cairo`/`JetBrains Mono`, RTL-first, `44px` minimum mobile touch targets, `0px` horizontal overflow at `360px`).
- Set `TOOL_ID` in `.github/workflows/publish-to-tools.yml` to match `manifest.id` and `tools-sync.config.json`.
