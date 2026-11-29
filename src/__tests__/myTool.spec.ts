import { describe, expect, it } from 'vitest';
import { buildToolsOutputEnvelope } from '../composables/useBagistoBridge';
import { normalizeMyToolState } from '../tools/my-tool/engine';
import { MY_TOOL_MANIFEST } from '../tools/my-tool/manifest';
import { buildMyToolSvgMarkup } from '../tools/my-tool/exporters';
import { sanitizeSvgMarkup } from '../utils/svgSanitizer';

describe('Borihy Sample Tool Template Contract', () => {
  it('builds valid initial empty state and baseline metrics', () => {
    const state = MY_TOOL_MANIFEST.createInitialState('ar');
    const metrics = MY_TOOL_MANIFEST.buildMetrics(state, 'standalone');

    expect(MY_TOOL_MANIFEST.isCadStudio).toBe(false);
    expect(MY_TOOL_MANIFEST.category).toBe('quick_utilities');
    expect(state).toEqual({});
    expect(metrics.tool).toBe('my-tool');
    expect(metrics.mode).toBe('standalone');
  });

  it('normalizes invalid or non-object state inputs safely', () => {
    expect(normalizeMyToolState(null)).toEqual({});
    expect(normalizeMyToolState(['unexpected'])).toEqual({});
    expect(normalizeMyToolState({ customKey: 42 })).toEqual({ customKey: 42 });
  });

  it('produces a valid BorihyToolsOutputEnvelope for Bagisto integration', () => {
    const state = MY_TOOL_MANIFEST.createInitialState('ar');
    const metrics = MY_TOOL_MANIFEST.buildMetrics(state, 'embed');
    const artifact = MY_TOOL_MANIFEST.buildWorkshopArtifact(metrics, state);
    const envelope = buildToolsOutputEnvelope(
      MY_TOOL_MANIFEST.id,
      'embed',
      metrics,
      state,
      artifact
    );

    expect(envelope.package).toBe('borihy/tools');
    expect(envelope.version).toBe('2.5.0');
    expect(envelope.tool).toBe('my-tool');
    expect(envelope.mode).toBe('embed');
    expect(envelope.workshopArtifact.format).toBe('svg');
    expect(envelope.workshopArtifact.fileName).toBe('my-tool-output.svg');
    expect(envelope.workshopArtifact.content).toContain('<svg');
    expect(envelope.workshopArtifact.byteLength).toBeGreaterThan(0);

    const safeNullEnvelope = buildToolsOutputEnvelope(
      MY_TOOL_MANIFEST.id,
      'standalone',
      metrics,
      null as unknown as Record<string, unknown>,
      artifact
    );
    expect(safeNullEnvelope.stateSnapshot).toEqual({});
  });

  it('returns clean empty SVG stub and strips dangerous SVG constructs', () => {
    const state = MY_TOOL_MANIFEST.createInitialState('en');
    const safeSvg = buildMyToolSvgMarkup(state);
    expect(safeSvg).toContain('<svg');
    expect(safeSvg).toContain('</svg>');

    const malicious =
      '<svg/onload=alert(1)><script>alert(1)</script><animate attributeName="href">x</animate><a/href="javascript&#x3a;alert(1)"><rect width="10"onload="alert(2)"href="javascript:alert(3)" height="10"/></a></svg>';
    const cleaned = sanitizeSvgMarkup(malicious);
    expect(cleaned).not.toContain('<script');
    expect(cleaned).not.toContain('<animate');
    expect(cleaned).not.toContain('</animate>');
    expect(cleaned).not.toContain('onload=');
    expect(cleaned).not.toContain('javascript');
    expect(() => sanitizeSvgMarkup('<svg><a href="&#x99999999;">x</a></svg>')).not.toThrow();
  });
});
