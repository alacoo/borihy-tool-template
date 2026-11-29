import type { Component } from 'vue';

export type Locale = 'ar' | 'en';
export type StudioOperationMode = 'standalone' | 'embed';
export type HubCategory = 'print_laser' | 'image_design' | 'quick_utilities';

export interface BaseToolDimensionalMetrics {
  tool: string;
  mode: StudioOperationMode;
  boardWidthMm?: number;
  boardHeightMm?: number;
  boardAreaSqMeters?: number;
}

export interface BorihyWorkshopArtifactPayload {
  format: 'dxf' | 'svg' | 'pdf';
  fileName: string;
  mimeType: string;
  content: string;
  encoding: 'utf-8';
  byteLength: number;
}

export interface BorihyToolsOutputEnvelope<
  TMetrics extends BaseToolDimensionalMetrics = BaseToolDimensionalMetrics,
> {
  package: 'borihy/tools';
  version: '2.5.0';
  tool: string;
  mode: StudioOperationMode;
  dispatchedAt: string;
  metrics: TMetrics;
  stateSnapshot: Record<string, unknown>;
  workshopArtifact: BorihyWorkshopArtifactPayload;
}

export interface ToolSeoMetadata {
  titleAr: string;
  descriptionAr: string;
  titleEn: string;
  descriptionEn: string;
  schemaCategory: 'DesignApplication' | 'MultimediaApplication' | 'UtilitiesApplication';
}

export interface ToolStarterManifest<
  TState extends Record<string, unknown> = Record<string, unknown>,
  TMetrics extends BaseToolDimensionalMetrics = BaseToolDimensionalMetrics,
> {
  id: string;
  routeSlug: string;
  category: HubCategory;
  isCadStudio: boolean;
  titleAr: string;
  titleEn: string;
  shortDescAr: string;
  shortDescEn: string;
  exportFormats: string[];
  seo: ToolSeoMetadata;
  createInitialState: (locale: Locale) => TState;
  buildMetrics: (state: TState, mode: StudioOperationMode) => TMetrics;
  buildWorkshopArtifact: (metrics: TMetrics, state: TState) => BorihyWorkshopArtifactPayload;
  Component: Component;
}
