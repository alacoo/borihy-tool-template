import type { BorihyWorkshopArtifactPayload } from '../../types/studio';
import { sanitizeSvgMarkup } from '../../utils/svgSanitizer';
import type { MyToolDimensionalMetrics, MyToolProjectState } from './types';

/**
 * Generates an empty sanitized SVG stub ready for custom tool rendering.
 */
export function buildMyToolSvgMarkup(_rawState: MyToolProjectState): string {
  const rawSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"></svg>';
  return sanitizeSvgMarkup(rawSvg);
}

/**
 * Builds the lightweight workshop artifact payload embedded inside `BorihyToolsOutputEnvelope`.
 */
export function buildMyToolWorkshopArtifact(
  _metrics: MyToolDimensionalMetrics,
  rawState: MyToolProjectState
): BorihyWorkshopArtifactPayload {
  const svg = buildMyToolSvgMarkup(rawState);
  return {
    format: 'svg',
    fileName: 'my-tool-output.svg',
    mimeType: 'image/svg+xml',
    content: svg,
    encoding: 'utf-8',
    byteLength: new TextEncoder().encode(svg).byteLength,
  };
}
