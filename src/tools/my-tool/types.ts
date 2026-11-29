import type { BaseToolDimensionalMetrics } from '../../types/studio';

export interface MyToolProjectState extends Record<string, unknown> {}

export interface MyToolDimensionalMetrics extends BaseToolDimensionalMetrics {
  tool: 'my-tool';
}
