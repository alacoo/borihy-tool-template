<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { Locale } from '../types/studio';
import {
  resolveReducedMotionEmblemTime,
  type AnimoraProject,
} from '../utils/animoraSvgEngine';
import AnimoraSvgStage from './AnimoraSvgStage.vue';

type BrandLoaderAnimation = 'tool' | 'site';

const props = withDefaults(
  defineProps<{
    open: boolean;
    variant?: 'fullscreen' | 'contained';
    animation?: BrandLoaderAnimation;
    locale?: Locale;
    label?: string;
    sublabel?: string;
    progress?: number | null;
    delayMs?: number;
    loop?: boolean;
  }>(),
  {
    variant: 'fullscreen',
    animation: 'tool',
    locale: 'ar',
    label: '',
    sublabel: '',
    progress: null,
    delayMs: 150,
    loop: true,
  }
);

const cachedProjects: Partial<Record<BrandLoaderAnimation, Promise<AnimoraProject>>> = {};

function loadBrandAnimationProject(kind: BrandLoaderAnimation): Promise<AnimoraProject> {
  if (!cachedProjects[kind]) {
    const loader =
      kind === 'site'
        ? () => import('../assets/borihyBrandIntro.json')
        : () => import('../assets/borihyToolLaunchIntro.json');
    cachedProjects[kind] = loader().then(
      (mod) => (mod.default ?? mod) as unknown as AnimoraProject
    );
  }
  return cachedProjects[kind]!;
}

const EXIT_FADE_MS = 300;
const MAX_FRAME_DELTA_MS = 64;
const OVERLAY_BG =
  'radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.92) 0%, rgba(245, 250, 251, 0.84) 55%, rgba(237, 245, 249, 0.78) 100%)';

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

let rafId: number | null = null;
let delayTimer: number | null = null;
let exitTimer: number | null = null;
let previousOverflow: string | null = null;
let lastTickMs: number | null = null;
let activeLoadToken = 0;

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
    currentTimeSec.value = resolveReducedMotionEmblemTime(props.animation);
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

  if (typeof window === 'undefined') return;

  const token = ++activeLoadToken;
  const requestedAnimation = props.animation;
  void loadBrandAnimationProject(requestedAnimation).then((loaded) => {
    if (token !== activeLoadToken || !props.open || !isVisible.value || isExiting.value) return;
    project.value = loaded;
    startAnimation();
  });
}

function hideLoader(): void {
  activeLoadToken += 1;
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
      if (waitMs === 0) {
        revealLoader();
      } else if (typeof window !== 'undefined') {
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

watch(
  () => props.animation,
  (nextAnimation, prevAnimation) => {
    if (nextAnimation !== prevAnimation && props.open && isVisible.value && !isExiting.value) {
      revealLoader();
    }
  }
);

onBeforeUnmount(() => {
  activeLoadToken += 1;
  clearTimers();
  restoreBodyScroll();
});
</script>

<template>
  <div
    v-if="isVisible"
    class="brh-brand-loader inset-0 grid place-items-center p-6 transition-all duration-300 ease-out"
    :class="[
      variant === 'contained' ? 'is-contained absolute z-30' : 'fixed z-50',
      isExiting
        ? 'is-exiting opacity-0 pointer-events-none backdrop-blur-none'
        : 'opacity-100 backdrop-blur-md backdrop-saturate-[135%]',
    ]"
    :style="{ background: OVERLAY_BG }"
    role="status"
    aria-live="polite"
    aria-busy="true"
    :dir="locale === 'en' ? 'ltr' : 'rtl'"
    :aria-label="resolvedLabel"
    data-testid="borihy-brand-loader"
  >
    <div class="brh-brand-loader-card flex flex-col items-center gap-3.5 max-w-[min(360px,100%)] text-center">
      <div
        class="brh-brand-loader-stage grid place-items-center will-change-[transform,opacity] transition-[transform,opacity] duration-300 ease-out"
        :class="[
          variant === 'contained'
            ? 'w-[clamp(140px,28vmin,220px)] h-[clamp(140px,28vmin,220px)]'
            : 'w-[clamp(180px,34vmin,280px)] h-[clamp(180px,34vmin,280px)]',
          isExiting ? 'scale-[1.03] opacity-0' : '',
        ]"
      >
        <AnimoraSvgStage
          v-if="project"
          :project="project"
          :time-sec="currentTimeSec"
          svg-class="brh-brand-loader-svg w-full h-full block overflow-visible drop-shadow-[0_12px_28px_rgba(51,103,143,0.14)]"
        />

        <svg
          v-else
          viewBox="0 0 64 64"
          class="brh-brand-loader-fallback w-[72px] h-[72px] animate-pulse motion-reduce:animate-none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="32" cy="32" r="27" fill="#edf5f9" stroke="#33678f" stroke-width="2.5" />
          <circle
            cx="32"
            cy="32"
            r="27"
            fill="none"
            stroke="#e8913a"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-dasharray="42 128"
          />
          <rect x="25" y="25" width="14" height="14" rx="2" fill="#19384d" />
        </svg>
      </div>

      <div class="brh-brand-loader-meta flex flex-col items-center gap-1.5 w-full">
        <p class="brh-brand-loader-label m-0 text-[0.9375rem] font-bold text-[#19384d] leading-normal">
          {{ resolvedLabel }}
        </p>
        <p
          v-if="sublabel"
          class="brh-brand-loader-sublabel m-0 text-[0.8125rem] font-medium text-[#446378] leading-normal"
        >
          {{ sublabel }}
        </p>
        <div
          v-if="clampedProgress !== null"
          class="brh-brand-loader-progress-wrap flex items-center gap-2 w-[220px] max-w-full mt-1"
        >
          <div class="brh-brand-loader-progress-track flex-1 h-1.5 rounded-full bg-[#d4e3ec] overflow-hidden">
            <div
              class="brh-brand-loader-progress-fill h-full rounded-full bg-[#33678f] transition-[width] duration-200 ease-out"
              :style="{ width: `${clampedProgress}%` }"
            />
          </div>
          <span class="brh-brand-loader-progress-pct font-mono tabular-nums text-xs font-semibold text-[#33678f] min-w-[3ch]">
            {{ clampedProgress }}%
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
