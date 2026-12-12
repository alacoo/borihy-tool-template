import { getCurrentInstance } from 'vue';
import type {
  BaseToolDimensionalMetrics,
  BorihyToolsOutputEnvelope,
  BorihyWorkshopArtifactPayload,
  Locale,
  StudioOperationMode,
} from '../types/studio';
// Self-contained download helpers (identical logic to cadAndDomPrimitives in
// the host). This file is copied verbatim into every borihy-tool-* repo, so it
// must not import from host-only modules. See tools-sync.config.json.
function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 250);
}

function downloadTextFile(
  content: string,
  filename: string,
  mimeType = 'text/plain;charset=utf-8'
): void {
  downloadBlob(new Blob([content], { type: mimeType }), filename);
}

export type BagistoFlashType = 'success' | 'warning' | 'error' | 'info';

export interface BagistoFlashPayload {
  type: BagistoFlashType;
  message: string;
}

export interface BagistoEmitter {
  emit: (event: 'add-flash' | string, payload: unknown) => void;
  on?: (
    event: 'add-flash' | string,
    handler: (payload: unknown) => void
  ) => void;
}

function cloneStateSnapshot(rawState: Record<string, unknown>): Record<string, unknown> {
  if (!rawState || typeof rawState !== 'object' || Array.isArray(rawState)) {
    return {};
  }
  const serialized = JSON.stringify(rawState);
  if (!serialized) return {};
  const clone = JSON.parse(serialized) as Record<string, unknown>;
  if ('history' in clone) delete clone.history;
  if ('workshopPreviewDataUrl' in clone) delete clone.workshopPreviewDataUrl;
  return clone;
}

/**
 * Builds the standardized `BorihyToolsOutputEnvelope` consumed by Bagisto 2.5
 * customizer inputs and `BorihyToolsPayloadSanitizer`.
 */
export function buildToolsOutputEnvelope<
  TState extends Record<string, unknown>,
  TMetrics extends BaseToolDimensionalMetrics,
>(
  toolId: string,
  mode: StudioOperationMode,
  metrics: TMetrics,
  state: TState,
  workshopArtifact: BorihyWorkshopArtifactPayload
): BorihyToolsOutputEnvelope<TMetrics> {
  return {
    package: 'borihy/tools',
    version: '2.5.0',
    tool: toolId,
    mode,
    dispatchedAt: new Date().toISOString(),
    metrics,
    stateSnapshot: cloneStateSnapshot(state),
    workshopArtifact,
  };
}

/**
 * Vue 3 composable providing integration with Bagisto 2.x's global `$emitter`
 * flash notification bus, hidden form input sync, `borihy_tools:output-ready` dispatch,
 * and memory-safe Blob/ObjectURL lifecycle management.
 */
export function useBagistoBridge() {
  const instance = getCurrentInstance();

  function resolveEmitter(): BagistoEmitter | undefined {
    const globalProps = instance?.appContext.config.globalProperties as
      | Record<string, unknown>
      | undefined;
    const windowAppProps =
      typeof window !== 'undefined'
        ? ((window as { app?: { config?: { globalProperties?: Record<string, unknown> } } }).app
            ?.config?.globalProperties ?? undefined)
        : undefined;

    return (globalProps?.$emitter ?? windowAppProps?.$emitter) as
      | BagistoEmitter
      | undefined;
  }

  /**
   * Emits a native Bagisto 2.x storefront flash notification if `$emitter` is mounted
   * on `app.config.globalProperties.$emitter` or on Bagisto's global `window.app`.
   */
  function notifyBagisto(type: BagistoFlashType, message: string): void {
    const emitter = resolveEmitter();
    if (emitter && typeof emitter.emit === 'function') {
      emitter.emit('add-flash', { type, message });
    }
  }

  /**
   * Synchronizes hidden Bagisto product customizer form inputs with the serialized envelope.
   */
  function syncHiddenFormInputs(
    envelope: BorihyToolsOutputEnvelope,
    inputName = 'borihy_tools_manifest',
    scopeRoot?: ParentNode | null
  ): number {
    if (typeof document === 'undefined') return 0;
    const queryRoot: ParentNode = scopeRoot ?? document;
    const serialized = JSON.stringify(envelope);
    const toolSelectors = [
      `input[data-borihy-tools-input="${envelope.tool}"]`,
      ...(envelope.tool === 'borihy-vector' ? ['input[data-borihy-tools-input="vector"]'] : []),
      'input[data-borihy-tools-input="all"]',
      `input[name="${inputName}"]`,
    ];
    const inputs = queryRoot.querySelectorAll<HTMLInputElement>(toolSelectors.join(', '));
    inputs.forEach((inputEl) => {
      inputEl.value = serialized;
      inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      inputEl.dispatchEvent(new Event('change', { bubbles: true }));
    });
    return inputs.length;
  }

  /**
   * Dispatches `borihy_tools:output-ready` across `window`, Bagisto's `$emitter`,
   * and any bound hidden form inputs, then emits a localized flash toast.
   */
  function dispatchOutputEnvelope<
    TState extends Record<string, unknown>,
    TMetrics extends BaseToolDimensionalMetrics,
  >(
    envelope: BorihyToolsOutputEnvelope<TMetrics>,
    locale: Locale,
    options?: {
      inputName?: string;
      scopeRoot?: ParentNode | null;
    }
  ): BorihyToolsOutputEnvelope<TMetrics> {
    syncHiddenFormInputs(envelope, options?.inputName, options?.scopeRoot);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('borihy_tools:output-ready', {
          detail: envelope,
        })
      );
    }
    const emitter = resolveEmitter();
    if (emitter && typeof emitter.emit === 'function') {
      emitter.emit('borihy_tools:output-ready', envelope);
    }
    notifyBagisto(
      'success',
      locale === 'ar'
        ? `تم تجهيز ملف الإنتاج (${envelope.workshopArtifact.fileName})`
        : `Workshop artifact ready (${envelope.workshopArtifact.fileName})`
    );
    return envelope;
  }

  /**
   * Triggers a memory-safe Blob download and notifies Bagisto's flash bus.
   */
  function downloadBlobWithCleanup(
    blob: Blob,
    filename: string,
    flashMessage?: string
  ): void {
    downloadBlob(blob, filename);
    if (flashMessage) {
      notifyBagisto('success', flashMessage);
    }
  }

  /**
   * Convenience wrapper to download string content as a typed Blob with automatic cleanup.
   */
  function downloadTextWithCleanup(
    content: string,
    filename: string,
    mimeType: string,
    flashMessage?: string
  ): void {
    downloadTextFile(content, filename, mimeType);
    if (flashMessage) {
      notifyBagisto('success', flashMessage);
    }
  }

  return {
    notifyBagisto,
    syncHiddenFormInputs,
    dispatchOutputEnvelope,
    downloadBlobWithCleanup,
    downloadTextWithCleanup,
  };
}
