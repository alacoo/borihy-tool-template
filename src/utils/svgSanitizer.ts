/**
 * Strict SVG markup sanitizer protecting Vue `v-html` viewports and SVG file importers
 * against XSS injection via `<script>`, `<foreignObject>`, `<iframe>`, `<object>`, `<use>`,
 * `<animate>`, `<set>`, inline `on*` event handlers, and obfuscated `javascript:` / `data:text/html` URIs.
 *
 * Uses a two-tier defense:
 * 1. Iterative entity-decoded pattern stripping (works in both Node/SSR and Browser).
 * 2. Strict `DOMParser` + `XMLSerializer` tag & attribute allowlist when running in a browser DOM.
 *
 * CANONICAL SHARED FILE: copied verbatim into every borihy-tool-* repo.
 * Edit here in BagitsoTools- only, then run `npm run sync:shared`.
 */

const ALLOWED_SVG_TAGS = new Set([
  'svg',
  'g',
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'text',
  'tspan',
  'textPath',
  'defs',
  'linearGradient',
  'radialGradient',
  'stop',
  'clipPath',
  'mask',
  'pattern',
  'marker',
  'symbol',
  'title',
  'desc',
  'metadata',
  'image',
  'filter',
  'feGaussianBlur',
  'feOffset',
  'feBlend',
  'feColorMatrix',
  'feMerge',
  'feMergeNode',
  'feDropShadow',
  'feTurbulence',
  'feComposite',
]);

const FORBIDDEN_TAG_BLOCK_PATTERNS: RegExp[] = [
  /<script\b[\s\S]*?<\/script\s*>/gi,
  /<script\b[^>]*\/?>/gi,
  /<style\b[\s\S]*?<\/style\s*>/gi,
  /<style\b[^>]*\/?>/gi,
  /<foreignObject\b[\s\S]*?<\/foreignObject\s*>/gi,
  /<foreignObject\b[^>]*\/?>/gi,
  /<iframe\b[\s\S]*?<\/iframe\s*>/gi,
  /<iframe\b[^>]*\/?>/gi,
  /<object\b[\s\S]*?<\/object\s*>/gi,
  /<object\b[^>]*\/?>/gi,
  /<embed\b[^>]*\/?>/gi,
  /<applet\b[\s\S]*?<\/applet\s*>/gi,
  /<use\b[\s\S]*?<\/use\s*>/gi,
  /<use\b[^>]*\/?>/gi,
  /<feImage\b[^>]*\/?>/gi,
  /<animate\b[^>]*>[\s\S]*?<\/animate\s*>/gi,
  /<animate\b[^>]*\/?>/gi,
  /<animateTransform\b[^>]*>[\s\S]*?<\/animateTransform\s*>/gi,
  /<animateTransform\b[^>]*\/?>/gi,
  /<animateMotion\b[^>]*>[\s\S]*?<\/animateMotion\s*>/gi,
  /<animateMotion\b[^>]*\/?>/gi,
  /<set\b[^>]*>[\s\S]*?<\/set\s*>/gi,
  /<set\b[^>]*\/?>/gi,
  /<meta\b[^>]*\/?>/gi,
  /<link\b[^>]*\/?>/gi,
  /<img\b[^>]*\/?>/gi,
];

// Prefix class includes quotes so attributes glued to a preceding quoted
// value (e.g. width="10"onload=...) are still stripped.
const INLINE_EVENT_ATTR_REGEX =
  /([\s/"'])on[a-z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s/>]+)/gi;

const SAFE_RASTER_DATA_URI_REGEX =
  /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=\s]+$/i;

function decodeCodePointSafe(rawNum: number): string {
  return Number.isFinite(rawNum) && rawNum >= 0 && rawNum <= 0x10ffff
    ? String.fromCodePoint(rawNum)
    : '';
}

function decodeHtmlEntitiesForCheck(val: string): string {
  return val
    .replace(/&colon;/gi, ':')
    .replace(/&tab;/gi, '\t')
    .replace(/&newline;/gi, '\n')
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => decodeCodePointSafe(parseInt(hex, 16)))
    .replace(/&#([0-9]+);?/g, (_, dec) => decodeCodePointSafe(parseInt(dec, 10)))
    .replace(/[\u0000-\u0020]+/g, '')
    .toLowerCase();
}

function isDangerousUriValue(rawAttrValue: string): boolean {
  const normalized = decodeHtmlEntitiesForCheck(rawAttrValue);
  if (!normalized) return false;
  // Allow safe internal fragment references (e.g. textPath href="#top-arc")
  if (normalized.startsWith('#')) {
    return false;
  }
  // Allow only strict base64 raster data URIs (PNG/JPEG/WebP/GIF)
  if (normalized.startsWith('data:')) {
    return !SAFE_RASTER_DATA_URI_REGEX.test(normalized);
  }
  // Reject protocol-relative URLs and any other URI scheme (javascript:, vbscript:, http:, https:, file:, blob:, ftp:, etc.)
  if (normalized.startsWith('//') || normalized.includes(':')) {
    return true;
  }
  return false;
}

function sanitizeStyleValue(styleValue: string): string {
  const decoded = decodeHtmlEntitiesForCheck(styleValue);
  if (
    decoded.includes('javascript:') ||
    decoded.includes('vbscript:') ||
    decoded.includes('data:') ||
    decoded.includes('expression(') ||
    decoded.includes('behavior:') ||
    decoded.includes('@import') ||
    /url\s*\(\s*['"]?(?!#)/i.test(decoded)
  ) {
    return '';
  }
  return styleValue;
}

function stripForbiddenConstructsIteratively(rawSvg: string): string {
  let current = rawSvg;
  for (let pass = 0; pass < 4; pass++) {
    const before = current;
    for (const pattern of FORBIDDEN_TAG_BLOCK_PATTERNS) {
      current = current.replace(pattern, '');
    }
    current = current.replace(INLINE_EVENT_ATTR_REGEX, (_match, prefix: string) =>
      prefix === '"' || prefix === "'" ? `${prefix} ` : ' '
    );
    current = current.replace(
      /([\s/"'])(?:xlink:href|href|src|action|formaction)\s*=\s*("[^"]*"|'[^']*'|[^\s/>]+)/gi,
      (fullMatch, prefix: string, quotedVal: string) => {
        const inner = quotedVal.replace(/^['"]|['"]$/g, '');
        if (!isDangerousUriValue(inner)) return fullMatch;
        return prefix === '"' || prefix === "'" ? `${prefix} ` : ' ';
      }
    );
    current = current.replace(
      /url\s*\(\s*(['"]?)(.*?)\1\s*\)/gi,
      (fullMatch, _quote: string, innerUrl: string) => {
        return isDangerousUriValue(innerUrl) ? 'none' : fullMatch;
      }
    );
    if (current === before) break;
  }
  return current;
}

/**
 * Sanitizes raw or generated SVG markup before rendering with `v-html` or parsing.
 * Fails closed (`''`) in browser DOM mode when XML parsing fails so malformed markup
 * cannot bypass the strict tag/attribute allowlist.
 */
export function sanitizeSvgMarkup(rawSvg: string): string {
  if (!rawSvg || typeof rawSvg !== 'string') {
    return '';
  }

  const preCleaned = stripForbiddenConstructsIteratively(rawSvg);

  if (typeof DOMParser !== 'undefined' && typeof XMLSerializer !== 'undefined') {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(preCleaned, 'image/svg+xml');
      const parserError = doc.querySelector('parsererror');
      const rootSvg = doc.querySelector('svg');
      if (parserError || !rootSvg) {
        return '';
      }

      const allElements = Array.from(rootSvg.querySelectorAll('*'));
      for (const el of allElements) {
        const tagName = el.localName || el.tagName.replace(/^.*:/, '');
        if (!ALLOWED_SVG_TAGS.has(tagName) && !ALLOWED_SVG_TAGS.has(tagName.toLowerCase())) {
          el.remove();
          continue;
        }

        const attrs = Array.from(el.attributes);
        for (const attr of attrs) {
          const nameLower = attr.name.toLowerCase();
          if (nameLower.startsWith('on')) {
            el.removeAttribute(attr.name);
            continue;
          }
          if (
            nameLower === 'href' ||
            nameLower === 'xlink:href' ||
            nameLower === 'src' ||
            nameLower === 'action' ||
            nameLower === 'formaction'
          ) {
            if (isDangerousUriValue(attr.value)) {
              el.removeAttribute(attr.name);
            }
            continue;
          }
          if (nameLower === 'style') {
            const safeStyle = sanitizeStyleValue(attr.value);
            if (!safeStyle) {
              el.removeAttribute(attr.name);
            } else if (safeStyle !== attr.value) {
              el.setAttribute(attr.name, safeStyle);
            }
          }
        }
      }

      // Also sanitize attributes on the root <svg> element itself
      for (const attr of Array.from(rootSvg.attributes)) {
        const nameLower = attr.name.toLowerCase();
        if (nameLower.startsWith('on')) {
          rootSvg.removeAttribute(attr.name);
        } else if (
          (nameLower === 'href' || nameLower === 'xlink:href') &&
          isDangerousUriValue(attr.value)
        ) {
          rootSvg.removeAttribute(attr.name);
        } else if (nameLower === 'style') {
          const safeStyle = sanitizeStyleValue(attr.value);
          if (!safeStyle) {
            rootSvg.removeAttribute(attr.name);
          }
        }
      }

      return new XMLSerializer().serializeToString(rootSvg);
    } catch {
      return '';
    }
  }

  return /^\s*(?:<\?xml[^>]*\?>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg\b/i.test(preCleaned)
    ? preCleaned
    : '';
}

/**
 * Checks whether an SVG string contained potentially unsafe executable constructs.
 */
export function containsUnsafeSvgConstructs(rawSvg: string): boolean {
  if (!rawSvg || typeof rawSvg !== 'string') {
    return false;
  }
  const preCleaned = stripForbiddenConstructsIteratively(rawSvg);
  return preCleaned !== rawSvg;
}
