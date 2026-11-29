import type { Locale, StudioOperationMode } from '../../types/studio';
import type { MyToolDimensionalMetrics, MyToolProjectState } from './types';

/**
 * Creates the default initial empty state for the starter tool.
 */
export function createInitialMyToolState(_locale: Locale): MyToolProjectState {
  return {};
}

/**
 * Normalizes tool state safely into a plain object record.
 */
export function normalizeMyToolState(rawState: unknown): MyToolProjectState {
  if (!rawState || typeof rawState !== 'object' || Array.isArray(rawState)) {
    return {};
  }
  return { ...(rawState as Record<string, unknown>) };
}

/**
 * Computes baseline metrics for Bagisto pricing and workshop telemetry.
 */
export function buildMyToolMetrics(
  _rawState: MyToolProjectState,
  mode: StudioOperationMode
): MyToolDimensionalMetrics {
  return {
    tool: 'my-tool',
    mode,
  };
}
