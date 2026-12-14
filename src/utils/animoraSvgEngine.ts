import type { StudioOperationMode } from '../types/studio';

export interface AnimoraKeyframe {
  id?: string;
  time: number;
  value: number | string;
  easing?: string;
}

export interface AnimoraElementProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rx?: number;
  d?: string;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  rotation?: number;
  scaleX?: number;
  scaleY?: number;
  skewX?: number;
  skewY?: number;
  trim?: number;
  dashArray?: string;
  dashOffset?: number;
}

export interface AnimoraElement {
  id: string;
  type: 'rect' | 'ellipse' | 'path' | 'group';
  name: string;
  visible?: boolean;
  locked?: boolean;
  ax?: number;
  ay?: number;
  baseTransform?: string;
  props?: AnimoraElementProps;
  tracks?: Record<string, AnimoraKeyframe[]>;
  children?: AnimoraElement[];
}

export interface AnimoraProject {
  app: string;
  version: number;
  name: string;
  width: number;
  height: number;
  background?: string;
  duration: number;
  elements: AnimoraElement[];
}

export interface EvaluatedAnimoraNode {
  id: string;
  name: string;
  type: AnimoraElement['type'];
  x: number;
  y: number;
  width: number;
  height: number;
  rx: number;
  d: string;
  fill: string;
  fillOpacity: number;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  skewX: number;
  skewY: number;
  dashArray: string | undefined;
  dashOffset: number | undefined;
  transform: string;
  isPlanetCutout: boolean;
  children: EvaluatedAnimoraNode[];
}

export const BORIHY_INTRO_SESSION_KEY = 'borihy_brand_intro_seen_v1';
export const BORIHY_INTRO_READY_KEY = 'borihyBrandIntroReady';
export const PLANET_ELEMENT_ID = '13b4e2c0-7f01-4574-a436-e5ba9679d96f';
export const REDUCED_MOTION_EMBLEM_TIME_SEC = 3.92;
export const TOOL_REDUCED_MOTION_EMBLEM_TIME_SEC = 1.68;

export function resolveReducedMotionEmblemTime(variant: 'tool' | 'site'): number {
  return variant === 'site' ? REDUCED_MOTION_EMBLEM_TIME_SEC : TOOL_REDUCED_MOTION_EMBLEM_TIME_SEC;
}

const PLANET_CUTOUT_IDS = new Set<string>([
  '71559f6d-b544-4044-b110-1f5624e730b3',
  '8c7e9a75-8ae0-478e-9dd7-ce653868a0fe',
  'c39aa102-71cc-42ba-9347-5eeed4d3147e',
]);

const NUMBER_TOKEN_RE = /-?\d*\.?\d+(?:e[+-]?\d+)?/gi;

export function applyAnimoraEasing(easing: string | undefined, progress: number): number {
  const t = Math.max(0, Math.min(1, progress));
  switch (easing) {
    case 'easeInQuad':
      return t * t;
    case 'easeOutQuad':
      return 1 - (1 - t) * (1 - t);
    case 'easeInOutQuad':
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    case 'easeInCubic':
      return t * t * t;
    case 'easeOutCubic':
      return 1 - Math.pow(1 - t, 3);
    case 'easeInOutCubic':
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    case 'easeInSine':
      return 1 - Math.cos((t * Math.PI) / 2);
    case 'easeOutSine':
      return Math.sin((t * Math.PI) / 2);
    case 'easeInOutSine':
      return -(Math.cos(Math.PI * t) - 1) / 2;
    case 'easeOutBack': {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }
    case 'linear':
    default:
      return t;
  }
}

function parseHexColor(hex: string): [number, number, number] | null {
  const clean = hex.trim();
  if (!clean.startsWith('#')) return null;
  if (clean.length === 4) {
    return [
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
      parseInt(clean[3] + clean[3], 16),
    ];
  }
  if (clean.length === 7) {
    return [
      parseInt(clean.slice(1, 3), 16),
      parseInt(clean.slice(3, 5), 16),
      parseInt(clean.slice(5, 7), 16),
    ];
  }
  return null;
}

function interpolateHexColor(from: string, to: string, factor: number): string {
  const c0 = parseHexColor(from);
  const c1 = parseHexColor(to);
  if (!c0 || !c1) return factor < 1 ? from : to;
  const r = Math.round(c0[0] + (c1[0] - c0[0]) * factor);
  const g = Math.round(c0[1] + (c1[1] - c0[1]) * factor);
  const b = Math.round(c0[2] + (c1[2] - c0[2]) * factor);
  const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function interpolateSvgPathData(fromD: string, toD: string, factor: number): string {
  if (fromD === toD || factor <= 0) return fromD;
  if (factor >= 1) return toD;

  const fromNums = fromD.match(NUMBER_TOKEN_RE);
  const toNums = toD.match(NUMBER_TOKEN_RE);
  if (!fromNums || !toNums || fromNums.length !== toNums.length) {
    return factor < 1 ? fromD : toD;
  }

  const fromSkeleton = fromD.replace(NUMBER_TOKEN_RE, '#');
  const toSkeleton = toD.replace(NUMBER_TOKEN_RE, '#');
  if (fromSkeleton !== toSkeleton) {
    return factor < 1 ? fromD : toD;
  }

  let cursor = 0;
  return fromD.replace(NUMBER_TOKEN_RE, () => {
    const a = Number(fromNums[cursor]);
    const b = Number(toNums[cursor]);
    cursor += 1;
    const val = a + (b - a) * factor;
    return Number.isInteger(val) ? String(val) : val.toFixed(2);
  });
}

export function evaluateAnimoraTrack<T extends number | string>(
  keyframes: AnimoraKeyframe[] | undefined,
  timeSec: number,
  fallback: T,
  mode: 'number' | 'color' | 'path' | 'string'
): T {
  if (!keyframes || keyframes.length === 0) return fallback;
  if (keyframes.length === 1 || timeSec <= keyframes[0].time) {
    return keyframes[0].value as T;
  }
  const last = keyframes[keyframes.length - 1];
  if (timeSec >= last.time) {
    return last.value as T;
  }

  for (let i = 0; i < keyframes.length - 1; i += 1) {
    const k0 = keyframes[i];
    const k1 = keyframes[i + 1];
    if (timeSec >= k0.time && timeSec <= k1.time) {
      const span = k1.time - k0.time;
      const raw = span > 0 ? (timeSec - k0.time) / span : 1;
      const factor = applyAnimoraEasing(k0.easing, raw);

      if (mode === 'number') {
        const a = Number(k0.value);
        const b = Number(k1.value);
        return (a + (b - a) * factor) as T;
      }
      if (mode === 'color') {
        return interpolateHexColor(String(k0.value), String(k1.value), factor) as T;
      }
      if (mode === 'path') {
        return interpolateSvgPathData(String(k0.value), String(k1.value), factor) as T;
      }
      return (factor < 1 ? k0.value : k1.value) as T;
    }
  }

  return last.value as T;
}

export function buildAnimoraTransform(params: {
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  skewX: number;
  skewY: number;
  ax: number;
  ay: number;
  baseTransform?: string;
}): string {
  const parts: string[] = [];
  if (params.x !== 0 || params.y !== 0) {
    parts.push(`translate(${params.x.toFixed(3)} ${params.y.toFixed(3)})`);
  }
  if (params.rotation !== 0) {
    parts.push(`rotate(${params.rotation.toFixed(3)})`);
  }
  if (params.scaleX !== 1 || params.scaleY !== 1) {
    parts.push(`scale(${params.scaleX.toFixed(4)} ${params.scaleY.toFixed(4)})`);
  }
  if (params.skewX !== 0) {
    parts.push(`skewX(${params.skewX.toFixed(3)})`);
  }
  if (params.skewY !== 0) {
    parts.push(`skewY(${params.skewY.toFixed(3)})`);
  }
  if (params.ax !== 0 || params.ay !== 0) {
    parts.push(`translate(${(-params.ax).toFixed(3)} ${(-params.ay).toFixed(3)})`);
  }
  if (params.baseTransform) {
    parts.push(params.baseTransform);
  }
  return parts.join(' ');
}

export function evaluateAnimoraElement(
  element: AnimoraElement,
  timeSec: number
): EvaluatedAnimoraNode {
  const props = element.props ?? {};
  const tracks = element.tracks ?? {};

  const x = evaluateAnimoraTrack(tracks.x, timeSec, props.x ?? 0, 'number');
  const y = evaluateAnimoraTrack(tracks.y, timeSec, props.y ?? 0, 'number');
  const width = Math.max(
    0,
    evaluateAnimoraTrack(tracks.width, timeSec, props.width ?? 0, 'number')
  );
  const height = Math.max(
    0,
    evaluateAnimoraTrack(tracks.height, timeSec, props.height ?? 0, 'number')
  );
  const rx = Math.max(0, evaluateAnimoraTrack(tracks.rx, timeSec, props.rx ?? 0, 'number'));
  const d = evaluateAnimoraTrack(tracks.d, timeSec, props.d ?? '', 'path');
  const fill = evaluateAnimoraTrack(tracks.fill, timeSec, props.fill ?? 'none', 'color');
  const fillOpacity = Math.max(
    0,
    Math.min(1, evaluateAnimoraTrack(tracks.fillOpacity, timeSec, props.fillOpacity ?? 1, 'number'))
  );
  const stroke = evaluateAnimoraTrack(tracks.stroke, timeSec, props.stroke ?? 'none', 'color');
  const strokeWidth = Math.max(
    0,
    evaluateAnimoraTrack(tracks.strokeWidth, timeSec, props.strokeWidth ?? 0, 'number')
  );
  const opacity = Math.max(
    0,
    Math.min(1, evaluateAnimoraTrack(tracks.opacity, timeSec, props.opacity ?? 1, 'number'))
  );
  const rotation = evaluateAnimoraTrack(tracks.rotation, timeSec, props.rotation ?? 0, 'number');
  const scaleX = evaluateAnimoraTrack(tracks.scaleX, timeSec, props.scaleX ?? 1, 'number');
  const scaleY = evaluateAnimoraTrack(tracks.scaleY, timeSec, props.scaleY ?? 1, 'number');
  const skewX = evaluateAnimoraTrack(tracks.skewX, timeSec, props.skewX ?? 0, 'number');
  const skewY = evaluateAnimoraTrack(tracks.skewY, timeSec, props.skewY ?? 0, 'number');

  const dashArray = tracks.dashArray
    ? evaluateAnimoraTrack(tracks.dashArray, timeSec, props.dashArray ?? '', 'string')
    : props.dashArray;
  const dashOffset = tracks.dashOffset
    ? evaluateAnimoraTrack(tracks.dashOffset, timeSec, props.dashOffset ?? 0, 'number')
    : props.dashOffset;

  const transform = buildAnimoraTransform({
    x,
    y,
    rotation,
    scaleX,
    scaleY,
    skewX,
    skewY,
    ax: element.ax ?? 0,
    ay: element.ay ?? 0,
    baseTransform: element.baseTransform,
  });

  const children = (element.children ?? [])
    .filter((child) => child.visible !== false)
    .map((child) => evaluateAnimoraElement(child, timeSec));

  return {
    id: element.id,
    name: element.name,
    type: element.type,
    x,
    y,
    width,
    height,
    rx,
    d,
    fill,
    fillOpacity,
    stroke,
    strokeWidth,
    opacity,
    rotation,
    scaleX,
    scaleY,
    skewX,
    skewY,
    dashArray: dashArray || undefined,
    dashOffset,
    transform,
    isPlanetCutout: PLANET_CUTOUT_IDS.has(element.id),
    children,
  };
}

export function evaluateAnimoraFrame(
  project: AnimoraProject,
  timeSec: number
): EvaluatedAnimoraNode[] {
  const clamped = Math.max(0, Math.min(project.duration, timeSec));
  return project.elements
    .filter((el) => el.visible !== false)
    .map((el) => evaluateAnimoraElement(el, clamped));
}

export function hasSeenBrandIntro(storage?: Storage | null): boolean {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.sessionStorage : null);
    if (!store) return false;
    return store.getItem(BORIHY_INTRO_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markBrandIntroSeen(storage?: Storage | null): void {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.sessionStorage : null);
    store?.setItem(BORIHY_INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore restricted storage environments (private browsing / sandboxed iframes).
  }
}

export function shouldPlayBrandIntro(options: {
  mode: StudioOperationMode;
  storage?: Storage | null;
}): boolean {
  if (options.mode !== 'standalone') return false;
  return !hasSeenBrandIntro(options.storage);
}
