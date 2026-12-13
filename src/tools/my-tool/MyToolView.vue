<script setup lang="ts">
import { computed, inject, ref, unref, type Ref } from 'vue';
import { Globe, RotateCcw, Send } from 'lucide-vue-next';
import { buildToolsOutputEnvelope, useBagistoBridge } from '../../composables/useBagistoBridge';
import type {
  BorihyToolsOutputEnvelope,
  Locale,
  StudioOperationMode,
} from '../../types/studio';
import { buildMyToolMetrics, normalizeMyToolState } from './engine';
import { buildMyToolWorkshopArtifact } from './exporters';
import type { MyToolProjectState } from './types';

const props = withDefaults(
  defineProps<{
    state: MyToolProjectState;
    locale: Locale;
    mode?: StudioOperationMode;
  }>(),
  {
    mode: 'standalone',
  }
);

const emit = defineEmits<{
  (e: 'update:state', next: MyToolProjectState): void;
  (e: 'back'): void;
  (e: 'toggle-locale'): void;
  (e: 'output-ready', envelope: BorihyToolsOutputEnvelope): void;
}>();

const isIsolatedEmbed = inject<boolean | Ref<boolean>>('borihyStudioIsolated', false);
const injectedStoreUrl = inject<string | Ref<string>>('borihyStoreUrl', '');
const { dispatchOutputEnvelope } = useBagistoBridge();

const isAr = computed(() => props.locale === 'ar');
const dir = computed(() => (isAr.value ? 'rtl' : 'ltr'));
const isEmbedded = computed(() => props.mode !== 'standalone' || Boolean(unref(isIsolatedEmbed)));
const storeUrl = computed(() => unref(injectedStoreUrl)?.trim() || '');
const lastDispatchedFile = ref<string | null>(null);

function handleReset(): void {
  lastDispatchedFile.value = null;
  emit('back');
}

function handleDispatchSampleOutput(): void {
  const safeState = normalizeMyToolState(props.state);
  const metrics = buildMyToolMetrics(safeState, props.mode);
  const artifact = buildMyToolWorkshopArtifact(metrics, safeState);
  const envelope = buildToolsOutputEnvelope(
    'my-tool',
    props.mode,
    metrics,
    safeState,
    artifact
  );

  dispatchOutputEnvelope(envelope, props.locale);
  lastDispatchedFile.value = artifact.fileName;
  emit('output-ready', envelope);
}
</script>

<template>
  <div
    :dir="dir"
    class="h-full w-full flex flex-col bg-[#f5fafb] text-[#161d1d] overflow-hidden"
  >
    <header class="min-h-[58px] px-4 sm:px-6 py-2 bg-white border-b border-[#d4e3ec] flex items-center justify-between gap-4 sm:gap-8 shrink-0">
      <div class="flex items-center gap-3 sm:gap-4 min-w-0">
        <img
          src="/logo.svg"
          :alt="isAr ? 'البريهي للإعلان' : 'Al-Borihy'"
          class="w-[38px] h-[38px] rounded-full shrink-0"
        />

        <h1 class="text-sm sm:text-base font-extrabold text-[#19384d] whitespace-nowrap truncate">
          {{ isAr ? 'قالب الأداة النموذجي' : 'Sample Tool Template' }}
        </h1>

        <a
          v-if="!isEmbedded && storeUrl"
          :href="storeUrl"
          class="hidden sm:inline-block text-sm font-semibold text-[#33678f] hover:text-[#19384d] hover:underline transition-colors whitespace-nowrap shrink-0"
        >
          {{ isAr ? 'متجر البريهي' : 'Al-Borihy Store' }}
        </a>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          v-if="!isEmbedded"
          type="button"
          class="min-h-[44px] md:min-h-[40px] px-3.5 py-2 rounded-xl border border-[#d4e3ec] bg-[#f5f9fb] hover:bg-[#edf5f9] text-xs font-bold text-[#19384d] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          @click="handleReset"
        >
          <RotateCcw class="w-3.5 h-3.5 text-[#33678f] shrink-0" />
          <span>{{ isAr ? 'إعادة ضبط' : 'Reset' }}</span>
        </button>

        <button
          type="button"
          :title="dir === 'rtl' ? 'Switch to English' : 'التبديل إلى العربية'"
          class="min-h-[44px] md:min-h-[40px] px-3.5 py-2 rounded-xl border border-[#b7d2e2] bg-[#f5f9fb] hover:bg-[#edf5f9] text-xs font-bold text-[#19384d] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          @click="emit('toggle-locale')"
        >
          <Globe class="w-3.5 h-3.5 text-[#33678f] shrink-0" />
          <span class="font-mono">{{ dir === 'rtl' ? 'EN' : 'عربي' }}</span>
        </button>
      </div>
    </header>

    <main class="flex-1 min-h-0 overflow-y-auto flex items-center justify-center p-4 sm:p-8">
      <section class="w-full max-w-2xl rounded-2xl border border-[#d4e3ec] bg-white p-6 sm:p-8 space-y-6">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-2 text-xs text-[#446378] font-mono tabular-nums">
            <span>my-tool</span>
            <span aria-hidden="true">·</span>
            <span>{{ mode }}</span>
            <span aria-hidden="true">·</span>
            <span>{{ locale }}</span>
          </div>

          <h2 class="text-xl sm:text-2xl font-extrabold text-[#19384d] leading-snug">
            {{ isAr ? 'قالب بداية نظيف لبناء أداة جديدة' : 'Clean Starter Template for a New Tool' }}
          </h2>

          <p class="text-sm text-[#3f4948] leading-relaxed max-w-xl">
            {{
              isAr
                ? 'قالب أداة خفيف وجاهز للتخصيص. أضف عناصر التحكم والمنطق الخاص بأداتك هنا مع بقاء عقد الربط مع متجر البريهي مفعّلاً.'
                : 'Lightweight blank tool template. Add your inputs, logic, and custom interface here with the Borihy manifest and Bagisto bridge already wired.'
            }}
          </p>
        </div>

        <div class="border-t border-[#d4e3ec] pt-6 flex flex-col items-start gap-4">
          <p class="text-xs sm:text-sm text-[#446378] max-w-md leading-relaxed">
            {{
              isAr
                ? 'مساحة عمل فارغة جاهزة للتخصيص. يمكنك اختبار إرسال حزمة المخرجات إلى لوحة الفحص أدناه.'
                : 'Blank workspace area ready for your custom UI. You can test dispatching the Bagisto output envelope below.'
            }}
          </p>

          <button
            type="button"
            class="min-h-[44px] px-5 py-2.5 rounded-xl brh-btn-primary text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            @click="handleDispatchSampleOutput"
          >
            <Send class="w-4 h-4 shrink-0" />
            <span>{{ isAr ? 'اختبار إرسال المخرج' : 'Test Output Dispatch' }}</span>
          </button>

          <p
            v-if="lastDispatchedFile"
            role="status"
            class="text-xs font-medium text-[#33678f]"
          >
            {{
              isAr
                ? `تم إرسال الحزمة بنجاح (${lastDispatchedFile})`
                : `Output envelope dispatched (${lastDispatchedFile})`
            }}
          </p>
        </div>
      </section>
    </main>
  </div>
</template>
