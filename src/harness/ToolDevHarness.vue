<script setup lang="ts">
import { computed, onBeforeUnmount, onErrorCaptured, onMounted, provide, ref, watch } from 'vue';
import type {
  BorihyToolsOutputEnvelope,
  Locale,
  StudioOperationMode,
  ToolStarterManifest,
} from '../types/studio';

const props = defineProps<{
  manifest: ToolStarterManifest<any, any>;
}>();

const locale = ref<Locale>('ar');
const mode = ref<StudioOperationMode>('standalone');
const showEnvelope = ref(false);
const lastEnvelope = ref<BorihyToolsOutputEnvelope | null>(null);
const hiddenInputValue = ref('');
const capturedError = ref<string | null>(null);
const resetGeneration = ref(0);
const state = ref(props.manifest.createInitialState(locale.value));

onErrorCaptured((err) => {
  capturedError.value = err instanceof Error ? err.message : String(err);
  return false;
});

const isEmbedded = computed(() => mode.value !== 'standalone');
provide('borihyStudioIsolated', isEmbedded);
provide('borihyStoreUrl', 'https://borihy.com');
provide('borihyStudioLocale', locale);

watch(locale, (next) => {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
  }
}, { immediate: true });

function toggleLocale(): void {
  locale.value = locale.value === 'ar' ? 'en' : 'ar';
}

function handleOutputReady(envelope: BorihyToolsOutputEnvelope): void {
  lastEnvelope.value = envelope;
  hiddenInputValue.value = JSON.stringify(envelope);
  showEnvelope.value = true;
}

function handleWindowOutputEvent(event: Event): void {
  const custom = event as CustomEvent<BorihyToolsOutputEnvelope>;
  if (custom.detail?.package === 'borihy/tools') {
    lastEnvelope.value = custom.detail;
    hiddenInputValue.value = JSON.stringify(custom.detail);
  }
}

function resetToolState(): void {
  capturedError.value = null;
  resetGeneration.value += 1;
  state.value = props.manifest.createInitialState(locale.value);
  lastEnvelope.value = null;
  hiddenInputValue.value = '';
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('borihy_tools:output-ready', handleWindowOutputEvent);
  }
});

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('borihy_tools:output-ready', handleWindowOutputEvent);
  }
});
</script>

<template>
  <div class="h-dvh w-full flex flex-col overflow-hidden bg-slate-100">
    <div
      dir="ltr"
      class="bg-[#092c2b] text-white px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0 border-b border-[#176b68]"
    >
      <div class="flex items-center gap-2 font-mono">
        <span class="px-1.5 py-0.5 rounded bg-[#e8913a] text-[#161d1d] font-extrabold">
          DEV HARNESS
        </span>
        <span>tool={{ manifest.id }}</span>
        <span>route=/tools/{{ manifest.routeSlug }}</span>
      </div>

      <div class="flex items-center gap-1.5">
        <button
          type="button"
          class="px-2 py-1 rounded bg-white/10 hover:bg-white/20 font-mono cursor-pointer"
          @click="mode = mode === 'standalone' ? 'embed' : 'standalone'"
        >
          mode: {{ mode }}
        </button>

        <button
          type="button"
          class="px-2 py-1 rounded bg-white/10 hover:bg-white/20 font-mono cursor-pointer"
          @click="toggleLocale"
        >
          locale: {{ locale }}
        </button>

        <button
          type="button"
          class="px-2 py-1 rounded bg-white/10 hover:bg-white/20 font-mono cursor-pointer"
          @click="showEnvelope = !showEnvelope"
        >
          {{ showEnvelope ? 'Hide Envelope' : 'Inspect Envelope' }}
        </button>

        <button
          type="button"
          class="px-2 py-1 rounded bg-white/10 hover:bg-white/20 font-mono cursor-pointer"
          @click="resetToolState"
        >
          Reset
        </button>
      </div>
    </div>

    <input
      type="hidden"
      name="borihy_tools_manifest"
      :data-borihy-tools-input="manifest.id"
      :value="hiddenInputValue"
    />

    <div class="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
      <div class="flex-1 min-w-0 min-h-0">
        <div
          v-if="capturedError"
          class="h-full flex items-center justify-center p-6"
        >
          <div class="max-w-md w-full bg-white rounded-2xl border border-rose-200 p-5 space-y-3 text-center">
            <h2 class="text-sm font-extrabold text-rose-700">
              {{ locale === 'ar' ? 'حدث خطأ غير متوقع في الأداة' : 'Unexpected Tool Error' }}
            </h2>
            <p class="text-xs font-mono text-slate-600 break-words">{{ capturedError }}</p>
            <button
              type="button"
              class="px-4 py-2 rounded-xl brh-btn-primary text-xs font-bold cursor-pointer"
              @click="resetToolState"
            >
              {{ locale === 'ar' ? 'إعادة ضبط الأداة' : 'Reset Tool' }}
            </button>
          </div>
        </div>
        <component
          :is="manifest.Component"
          :key="resetGeneration"
          v-else
          v-model:state="state"
          :locale="locale"
          :mode="mode"
          @back="resetToolState"
          @toggle-locale="toggleLocale"
          @output-ready="handleOutputReady"
        />
      </div>

      <aside
        v-if="showEnvelope"
        dir="ltr"
        class="w-full md:w-96 h-60 md:h-auto max-w-full bg-slate-950 text-emerald-300 p-3 overflow-y-auto border-t md:border-t-0 md:border-s border-slate-800 text-[11px] font-mono shrink-0"
      >
        <div class="flex items-center justify-between mb-2 text-white font-bold">
          <span>borihy_tools:output-ready</span>
          <button
            type="button"
            class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 cursor-pointer"
            @click="showEnvelope = false"
          >
            ×
          </button>
        </div>
        <pre v-if="lastEnvelope" class="whitespace-pre-wrap break-all">{{ JSON.stringify(lastEnvelope, null, 2) }}</pre>
        <p v-else class="text-slate-400">
          Emit <code>output-ready</code> from your tool to inspect the Bagisto envelope and workshop artifact.
        </p>
      </aside>
    </div>
  </div>
</template>
