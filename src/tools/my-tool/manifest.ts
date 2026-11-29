import type { ToolStarterManifest } from '../../types/studio';
import MyToolView from './MyToolView.vue';
import { buildMyToolMetrics, createInitialMyToolState } from './engine';
import { buildMyToolWorkshopArtifact } from './exporters';
import type { MyToolDimensionalMetrics, MyToolProjectState } from './types';

export const MY_TOOL_MANIFEST: ToolStarterManifest<MyToolProjectState, MyToolDimensionalMetrics> = {
  id: 'my-tool',
  routeSlug: 'my-tool',
  category: 'quick_utilities',
  isCadStudio: false,
  titleAr: 'قالب الأداة النموذجي (/tools/my-tool)',
  titleEn: 'Sample Tool Template (/tools/my-tool)',
  shortDescAr: 'قالب أداة خفيف وفارغ جاهز للتخصيص والتكامل مع متجر البريهي.',
  shortDescEn: 'Lightweight blank tool starter template ready to customize and integrate with Al-Borihy Store.',
  exportFormats: [],
  seo: {
    titleAr: 'قالب الأداة النموذجي | البريهي للإعلان',
    descriptionAr: 'قالب أداة خفيف وفارغ جاهز لبناء أداة جديدة متكاملة مع نظام البريهي.',
    titleEn: 'Sample Tool Template | Al-Borihy',
    descriptionEn: 'Lightweight blank tool boilerplate ready for building a new Al-Borihy tool.',
    schemaCategory: 'UtilitiesApplication',
  },
  createInitialState: createInitialMyToolState,
  buildMetrics: buildMyToolMetrics,
  buildWorkshopArtifact: buildMyToolWorkshopArtifact,
  Component: MyToolView,
};
