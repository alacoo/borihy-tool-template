<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { Locale } from '../types/studio';
import {
  evaluateAnimoraFrame,
  PLANET_ELEMENT_ID,
  REDUCED_MOTION_EMBLEM_TIME_SEC,
  type AnimoraProject,
  type EvaluatedAnimoraNode,
} from '../utils/animoraSvgEngine';

const props = withDefaults(
  defineProps<{
    open: boolean;
    variant?: 'fullscreen' | 'contained';
    locale?: Locale;
    label?: string;
    sublabel?: string;
    progress?: number | null;
    delayMs?: number;
    loop?: boolean;
  }>(),
  {
    variant: 'fullscreen',
    locale: 'ar',
    label: '',
    sublabel: '',
    progress: null,
    delayMs: 150,
    loop: true,
  }
);

let cachedProjectPromise: Promise<AnimoraProject> | null = null;

function loadBrandIntroProject(): Promise<AnimoraProject> {
  if (!cachedProjectPromise) {
    cachedProjectPromise = import('../assets/borihyBrandIntro.json').then(
      (mod) => (mod.default ?? mod) as unknown as AnimoraProject
    );
  }
  return cachedProjectPromise;
}

const EXIT_FADE_MS = 300;
const MAX_FRAME_DELTA_MS = 64;
const planetMaskId = `brh-loader-planet-mask-${Math.random().toString(36).slice(2, 8)}`;

const project = ref<AnimoraProject | null>(null);
const isVisible = ref(false);
const isExiting = ref(false);
const currentTimeSec = ref(0);

const resolvedLabel = computed(() => {
  const custom = props.label?.trim();
  if (custom) return custom;
  return props.locale === 'en' ? 'Loading...' : 'جاري التحميل...';
});

const clampedProgress = computed<number | null>(() => {
  if (props.progress === null || props.progress === undefined || !Number.isFinite(props.progress)) {
    return null;
  }
  return Math.max(0, Math.min(100, Math.round(props.progress)));
});

const evaluatedNodes = computed<EvaluatedAnimoraNode[]>(() =>
  project.value ? evaluateAnimoraFrame(project.value, currentTimeSec.value) : []
);
const planetCutouts = computed<EvaluatedAnimoraNode[]>(() =>
  evaluatedNodes.value.filter((node) => node.isPlanetCutout && node.opacity > 0.001)
);
const renderNodes = computed<EvaluatedAnimoraNode[]>(() =>
  evaluatedNodes.value.filter((node) => !node.isPlanetCutout && node.opacity > 0.001)
);

let rafId: number | null = null;
let delayTimer: number | null = null;
let exitTimer: number | null = null;
let previousOverflow: string | null = null;
let lastTickMs: number | null = null;

function lockBodyScroll(): void {
  if (props.variant !== 'fullscreen' || typeof document === 'undefined' || previousOverflow !== null) {
    return;
  }
  previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
}

function restoreBodyScroll(): void {
  if (typeof document === 'undefined' || previousOverflow === null) return;
  document.body.style.overflow = previousOverflow;
  previousOverflow = null;
}

function stopPlayback(): void {
  if (rafId !== null && typeof window !== 'undefined') {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
  lastTickMs = null;
}

function clearTimers(): void {
  if (delayTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(delayTimer);
    delayTimer = null;
  }
  if (exitTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(exitTimer);
    exitTimer = null;
  }
  stopPlayback();
}

function stepPlayback(nowMs: number): void {
  const activeProject = project.value;
  if (!activeProject || !isVisible.value || isExiting.value || typeof window === 'undefined') {
    stopPlayback();
    return;
  }

  if (lastTickMs === null) lastTickMs = nowMs;
  const deltaMs = Math.min(MAX_FRAME_DELTA_MS, Math.max(0, nowMs - lastTickMs));
  lastTickMs = nowMs;

  const duration = Math.max(0.1, activeProject.duration);
  const nextTime = currentTimeSec.value + deltaMs / 1000;
  if (nextTime >= duration) {
    if (props.loop) {
      currentTimeSec.value = nextTime % duration;
    } else {
      currentTimeSec.value = duration;
      rafId = null;
      return;
    }
  } else {
    currentTimeSec.value = nextTime;
  }

  rafId = window.requestAnimationFrame(stepPlayback);
}

function startAnimation(): void {
  if (!project.value || !isVisible.value || isExiting.value || typeof window === 'undefined') return;
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    currentTimeSec.value = REDUCED_MOTION_EMBLEM_TIME_SEC;
    return;
  }
  stopPlayback();
  currentTimeSec.value = 0;
  rafId = window.requestAnimationFrame(stepPlayback);
}

function revealLoader(): void {
  if (!props.open) return;
  if (exitTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(exitTimer);
    exitTimer = null;
  }
  isVisible.value = true;
  isExiting.value = false;
  lockBodyScroll();

  void loadBrandIntroProject().then((loaded) => {
    project.value = loaded;
    if (props.open && isVisible.value && !isExiting.value) startAnimation();
  });
}

function hideLoader(): void {
  if (delayTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(delayTimer);
    delayTimer = null;
  }
  if (!isVisible.value) return;

  stopPlayback();
  restoreBodyScroll();
  isExiting.value = true;
  if (typeof window === 'undefined') {
    isVisible.value = false;
    isExiting.value = false;
    return;
  }

  exitTimer = window.setTimeout(() => {
    isVisible.value = false;
    isExiting.value = false;
    exitTimer = null;
  }, EXIT_FADE_MS);
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      if (delayTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(delayTimer);
        delayTimer = null;
      }
      const waitMs = Math.max(0, props.delayMs ?? 150);
      if (waitMs === 0 || typeof window === 'undefined') {
        revealLoader();
      } else {
        delayTimer = window.setTimeout(() => {
          delayTimer = null;
          revealLoader();
        }, waitMs);
      }
    } else {
      hideLoader();
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  clearTimers();
  restoreBodyScroll();
});
</script>

<template>
  <div
    v-if="isVisible"
    class="brh-brand-loader"
    :class="{ 'is-contained': variant === 'contained', 'is-exiting': isExiting }"
    role="status"
    aria-live="polite"
    aria-busy="true"
    :dir="locale === 'en' ? 'ltr' : 'rtl'"
    :aria-label="resolvedLabel"
    data-testid="borihy-brand-loader"
  >
    <div class="brh-brand-loader-card">
      <div class="brh-brand-loader-stage">
        <svg
          v-if="project"
          class="brh-brand-loader-svg"
          :viewBox="`0 0 ${project.width} ${project.height}`"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <mask :id="planetMaskId" maskUnits="userSpaceOnUse" x="0" y="0" :width="project.width" :height="project.height">
              <rect x="0" y="0" :width="project.width" :height="project.height" fill="#ffffff" />
              <path
                v-for="cutout in planetCutouts"
                :key="`mask-${cutout.id}`"
                :d="cutout.d"
                fill="none"
                stroke="#000000"
                :stroke-width="cutout.strokeWidth"
                stroke-linecap="round"
                stroke-linejoin="round"
                :stroke-dasharray="cutout.dashArray"
                :stroke-dashoffset="cutout.dashOffset"
                :opacity="cutout.opacity"
                :transform="cutout.transform || undefined"
              />
            </mask>
          </defs>

          <template v-for="node in renderNodes" :key="node.id">
            <rect
              v-if="node.type === 'rect'"
              :x="-node.width / 2"
              :y="-node.height / 2"
              :width="node.width"
              :height="node.height"
              :rx="node.rx"
              :ry="node.rx"
              :fill="node.fill"
              :fill-opacity="node.fillOpacity"
              :stroke="node.strokeWidth > 0 ? node.stroke : 'none'"
              :stroke-width="node.strokeWidth > 0 ? node.strokeWidth : undefined"
              :opacity="node.opacity"
              :transform="node.transform || undefined"
            />
            <g v-else-if="node.type === 'ellipse'" :mask="node.id === PLANET_ELEMENT_ID ? `url(#${planetMaskId})` : undefined">
              <ellipse
                cx="0"
                cy="0"
                :rx="node.width / 2"
                :ry="node.height / 2"
                :fill="node.fill"
                :fill-opacity="node.fillOpacity"
                :opacity="node.opacity"
                :transform="node.transform || undefined"
              />
            </g>
            <path
              v-else-if="node.type === 'path'"
              :d="node.d"
              :fill="node.fill"
              :fill-opacity="node.fillOpacity"
              :stroke="node.strokeWidth > 0 ? node.stroke : 'none'"
              :stroke-width="node.strokeWidth > 0 ? node.strokeWidth : undefined"
              stroke-linecap="round"
              stroke-linejoin="round"
              :stroke-dasharray="node.dashArray"
              :stroke-dashoffset="node.dashOffset"
              :opacity="node.opacity"
              :transform="node.transform || undefined"
            />
            <g v-else-if="node.type === 'group'" :opacity="node.opacity" :transform="node.transform || undefined">
              <path
                v-for="child in node.children"
                :key="child.id"
                :d="child.d"
                :fill="child.fill"
                :fill-opacity="child.fillOpacity"
                :stroke="child.strokeWidth > 0 ? child.stroke : 'none'"
                :stroke-width="child.strokeWidth > 0 ? child.strokeWidth : undefined"
                :opacity="child.opacity"
                :transform="child.transform || undefined"
              />
            </g>
          </template>
        </svg>

        <img v-else src="/logo.svg" alt="" aria-hidden="true" class="brh-brand-loader-fallback" />
      </div>

      <div class="brh-brand-loader-meta">
        <p class="brh-brand-loader-label">{{ resolvedLabel }}</p>
        <p v-if="sublabel" class="brh-brand-loader-sublabel">{{ sublabel }}</p>
        <div v-if="clampedProgress !== null" class="brh-brand-loader-progress-wrap">
          <div class="brh-brand-loader-progress-track">
            <div class="brh-brand-loader-progress-fill" :style="{ width: `${clampedProgress}%` }" />
          </div>
          <span class="brh-brand-loader-progress-pct">{{ clampedProgress }}%</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.brh-brand-loader {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: 24px;
  background: radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.92) 0%, rgba(245, 250, 251, 0.84) 55%, rgba(237, 245, 249, 0.78) 100%);
  -webkit-backdrop-filter: blur(16px) saturate(135%);
  backdrop-filter: blur(16px) saturate(135%);
  opacity: 1;
  transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1), backdrop-filter 0.3s cubic-bezier(0.16, 1, 0.3, 1), -webkit-backdrop-filter 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.brh-brand-loader.is-contained { position: absolute; z-index: 30; }
.brh-brand-loader.is-exiting {
  opacity: 0;
  pointer-events: none;
  -webkit-backdrop-filter: blur(0px) saturate(100%);
  backdrop-filter: blur(0px) saturate(100%);
}
.brh-brand-loader-card { display: flex; flex-direction: column; align-items: center; gap: 14px; max-width: min(360px, 100%); text-align: center; }
.brh-brand-loader-stage {
  width: clamp(180px, 34vmin, 280px);
  height: clamp(180px, 34vmin, 280px);
  display: grid;
  place-items: center;
  will-change: transform, opacity;
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}
.brh-brand-loader.is-contained .brh-brand-loader-stage { width: clamp(140px, 28vmin, 220px); height: clamp(140px, 28vmin, 220px); }
.brh-brand-loader.is-exiting .brh-brand-loader-stage { transform: scale(1.03); opacity: 0; }
.brh-brand-loader-svg { width: 100%; height: 100%; display: block; overflow: visible; filter: drop-shadow(0 12px 28px rgba(51, 103, 143, 0.14)); }
.brh-brand-loader-fallback { width: 72px; height: 72px; border-radius: 9999px; animation: brh-loader-pulse 1.4s ease-in-out infinite; }
@keyframes brh-loader-pulse {
  0%, 100% { opacity: 0.72; transform: scale(0.96); }
  50% { opacity: 1; transform: scale(1.04); }
}
.brh-brand-loader-meta { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 100%; }
.brh-brand-loader-label { margin: 0; font-size: 0.9375rem; font-weight: 700; color: #19384d; line-height: 1.5; }
.brh-brand-loader-sublabel { margin: 0; font-size: 0.8125rem; font-weight: 500; color: #446378; line-height: 1.5; }
.brh-brand-loader-progress-wrap { display: flex; align-items: center; gap: 8px; width: 220px; max-width: 100%; margin-top: 4px; }
.brh-brand-loader-progress-track { flex: 1; height: 6px; border-radius: 9999px; background-color: #d4e3ec; overflow: hidden; }
.brh-brand-loader-progress-fill { height: 100%; border-radius: 9999px; background-color: #33678f; transition: width 0.2s ease; }
.brh-brand-loader-progress-pct { font-family: 'JetBrains Mono', 'Cairo', monospace; font-variant-numeric: tabular-nums; font-size: 0.75rem; font-weight: 600; color: #33678f; min-width: 3ch; }
</style>
