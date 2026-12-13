import {
  defineAsyncComponent,
  defineComponent,
  h,
  type AsyncComponentLoader,
  type Component,
} from 'vue';
import BorihyBrandLoader from '../components/BorihyBrandLoader.vue';
import type { Locale } from '../types/studio';

export interface AsyncToolViewOptions {
  delay?: number;
  maxRetries?: number;
  variant?: 'fullscreen' | 'contained';
  locale?: Locale;
  label?: string;
}

/**
 * Wraps Vue's `defineAsyncComponent` with `BorihyBrandLoader` as the loading
 * indicator and automatic exponential-backoff retries for heavy studio views.
 */
export function createAsyncToolView<T extends Component = Component>(
  loader: AsyncComponentLoader<T>,
  options: AsyncToolViewOptions = {}
): T {
  const maxRetries = options.maxRetries ?? 3;
  const LoadingWrapper = defineComponent({
    name: 'BorihyAsyncToolLoadingView',
    setup() {
      return () =>
        h(BorihyBrandLoader, {
          open: true,
          delayMs: 0,
          variant: options.variant ?? 'fullscreen',
          locale: options.locale,
          label: options.label,
        });
    },
  });

  return defineAsyncComponent({
    loader,
    loadingComponent: LoadingWrapper,
    delay: options.delay ?? 150,
    onError(_error, retry, fail, attempts) {
      if (attempts <= maxRetries) {
        setTimeout(() => retry(), attempts * 500);
      } else {
        fail();
      }
    },
  });
}
