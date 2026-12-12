import type { Component } from 'vue';

// Canonical definitions. Locale matches src/types/tools.ts; StudioOperationMode
// matches the wide host union in src/types/studioAccessoryTypes.ts (standalone
// tools only ever pass 'standalone' | 'embed'). This file is copied verbatim
// into every borihy-tool-* repo, so it must not import host-only modules;
// tools-sync.config.json lists it as shared.
export type Locale = 'ar' | 'en';
export type StudioOperationMode = 'standalone' | 'embed' | 'free_hub' | 'product_customizer';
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
  mimeType: 'application/dxf' | 'image/svg+xml' | 'application/pdf';
  content: string;
  encoding: 'utf-8' | 'base64';
  byteLength: number;
}

export interface BorihyToolsOutputEnvelope<
  TMetrics extends BaseToolDimensionalMetrics = BaseToolDimensionalMetrics,
> {
  package: 'borihy/tools';
  version: string;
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
