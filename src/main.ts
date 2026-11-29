import { createApp } from 'vue';
import App from './App.vue';
import type { BagistoFlashPayload } from './composables/useBagistoBridge';
import './index.css';

const app = createApp(App);

if (!app.config.globalProperties.$emitter) {
  const listeners = new Map<string, Set<(payload: BagistoFlashPayload) => void>>();
  app.config.globalProperties.$emitter = {
    emit(event: string, payload: BagistoFlashPayload) {
      listeners.get(event)?.forEach((handler) => handler(payload));
    },
    on(event: string, handler: (payload: BagistoFlashPayload) => void) {
      if (!listeners.has(event)) {
        listeners.set(event, new Set());
      }
      listeners.get(event)!.add(handler);
    },
  };
}

app.config.errorHandler = (err, _vm, info) => {
  if (typeof console !== 'undefined') {
    console.error('[BorihyToolStarter] Uncaught error:', info, err);
  }
};

app.mount('#root');
