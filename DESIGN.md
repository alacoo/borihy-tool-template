---
name: Al-Borihy Advertising Design System
description: Material Design 3 RTL-first editorial, industrial-print e-commerce, and interactive tools design system for Al-Borihy Advertising (إب، اليمن)
colors:
  primary: "#33678f"
  primary-accent: "#33728f"
  brand-emblem: "#3666a1"
  on-primary: "#ffffff"
  primary-deep: "#19384d"
  primary-midnight: "#112536"
  primary-surface: "#edf5f9"
  surface-frost: "#f5f9fb"
  outline-oceanic: "#d4e3ec"
  outline-strong: "#b7d2e2"
  muted-steel: "#446378"
  accent: "#e8913a"
  on-accent: "#161d1d"
  whatsapp: "#168d49"
  whatsapp-hover: "#13733b"
  badge-crimson: "#e11d48"
  success: "#2e7d32"
  on-success: "#ffffff"
  error: "#ba1a1a"
  on-error: "#ffffff"
  surface: "#f5fafb"
  surface-container-lowest: "#ffffff"
  on-surface: "#161d1d"
  on-surface-variant: "#3f4948"
  outline: "#6f7978"
  outline-variant: "#bec9c7"
  legacy-teal: "#00687a"
typography:
  display:
    fontFamily: "Cairo, Arial, sans-serif"
    fontSize: "clamp(2rem, 5vw, 3rem)"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Cairo, Arial, sans-serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.4
  title:
    fontFamily: "Cairo, Arial, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "Cairo, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "Cairo, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0.02em"
  studioMono:
    fontFamily: "JetBrains Mono, Cairo, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  hero: "24px"
  sheet: "24px 24px 0 0"
  xl: "28px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "64px"
  container-max: "1280px"
  mobile-header-min: "58px"
  mobile-dock-min: "64px"
zIndex:
  header: 30
  sticky-buy-bar: 34
  header-menu-open: 50
  mobile-dock: 55
  cart-backdrop: 60
  cart-drawer: 70
  image-zoomer: 99999
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    hoverBackgroundColor: "{colors.primary-deep}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.xl}"
    minHeight: "44px"
    padding: "10px 24px"
  button-accent:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.xl}"
    padding: "10px 24px"
  button-secondary:
    backgroundColor: "{colors.surface-frost}"
    borderColor: "{colors.outline-oceanic}"
    textColor: "{colors.primary-deep}"
    rounded: "{rounded.xl}"
    minHeight: "44px"
    padding: "10px 20px"
  card-elevated:
    backgroundColor: "{colors.surface-container-lowest}"
    borderColor: "{colors.outline-oceanic}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: "20px"
  bottom-sheet:
    backgroundColor: "{colors.surface-container-lowest}"
    borderColor: "{colors.outline-oceanic}"
    rounded: "{rounded.sheet}"
    backdrop: "rgba(17, 37, 54, 0.45)"
  input-field:
    backgroundColor: "{colors.surface-container-lowest}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
---

# Design System: Al-Borihy Advertising

**North Star:** *"الفكرة تصبح ملموسة — The Idea Made Tangible"*

This document is the single source of truth for **Al-Borihy Advertising & Printing** (`borihy.com`, Bagisto 2.5.x / Laravel 13 / Tailwind 4 / Vue 3). It bridges visual design guidance (ready for Stitch and UI generation) with exact front-end implementation contracts across storefront (`resources/themes/default/`), custom packages (`packages/Borihy/Core/`), and free 1:1 mm design studios (`/tools/`).

---

## 1. Visual Theme & Atmosphere

The visual personality balances **clean Arabic editorial restraint** with **industrial craft precision** and **Android Material 3 mobile ergonomics**:
- **Airy, Light Editorial Canvas:** Crisp white elevated cards (`#ffffff`) rest over cool alabaster frost (`#f5f9fb`) and pale cyan-tinted backgrounds (`#f5fafb`), giving authentic product photography—acrylic trophies, fiber-laser signage, channel letters, CNC cuts, and UV/thermal prints—maximum breathing room.
- **Tactile & Native-Feeling on Mobile:** On viewports `< 768px`, chrome drops typical "shrunk desktop website" clutter in favor of a symmetric centered emblem header (`58px`), a five-tab Material 3 bottom dock (`64px`), and edge-anchored rounded bottom sheets with blurred backdrop scrims.
- **Dual-Track Conversion Architecture:** Every primary surface serves two customer journeys without visual competition: fast ready-to-buy e-commerce (`YER` zero-decimal pricing) and bespoke fabrication quotes / WhatsApp consultation.
- **Authentic Craft Grounding:** Luxury comes strictly from structured asymmetry, generous whitespace, calm oceanic petrol tones, and the crisp geometry of the `Cairo` typeface—never from artificial gold gradients, cluttered badges, or generic stock photography.

---

## 2. Color Palette & Roles

The brand identity anchors in an **Oceanic Petrol Blue** spectrum derived directly from the Borihy circular emblem (`#3666a1`), paired with a disciplined **Warm Industrial Amber** conversion accent.

### Primary Brand Spectrum (Oceanic Petrol)
- **Oceanic Petrol** (`#33678f`): Primary brand color for filled CTAs, active navigation states, category highlights, spinner indicators, and link accents across header, dock, search, cart, and `/tools/`.
- **Cyan-Petrol Accent** (`#33728f`): Subtle gradient partner in active Material 3 navigation pills, hero backgrounds, and interactive studio highlights.
- **Emblem Cobalt** (`#3666a1`): Exact SVG fill of the Borihy circular mark (`public/logo.svg`), giving crisp authority in compact mobile headers and `/tools/` heroes.
- **Abyssal Navy** (`#19384d`): Hover state for primary actions, deep headings on light frost surfaces, active open toggles, and strong interactive labels.
- **Midnight Slate** (`#112536`): Darkest gradient stop in hero banners, backdrop scrim base (`rgba(17, 37, 54, 0.45–0.48)`), and high-contrast overlay headers.
- **Ice Mist Wash** (`#edf5f9`): Selected state background for dropdown items, active category chips, circular empty-state icon containers, and Material 3 active pills.
- **Frost Surface** (`#f5f9fb`): Soft container tint for compact mobile controls (`AR` globe button, circular close buttons, secondary buttons, category sub-cards).
- **Oceanic Hairline** (`#d4e3ec`) & **Active Border** (`#b7d2e2`): Crisp `1px` structural borders separating cards, bottom sheets, and navigation dividers without heavy drop shadows.
- **Muted Steel** (`#446378`): Inactive dock labels, secondary navigation metadata, and muted captions.

### Energy & Conversion Accent
- **Warm Industrial Amber** (`#e8913a`): High-visibility conversion accent reserved strictly for urgent quote/custom-fabrication CTAs (`اطلب عرض سعر`).
- **Deep Ink On-Accent** (`#161d1d`): Mandatory foreground text color atop Amber buttons to guarantee accessible WCAG contrast (white text on Amber is forbidden).

### Neutrals, Surfaces & Semantic States
- **Canvas White** (`#ffffff`): Elevated cards, bottom sheets, search pills, and form controls.
- **Cool Alabaster** (`#f5fafb`): Global storefront page background.
- **Deep Slate Ink** (`#161d1d`) & **Muted Charcoal** (`#3f4948`): Primary headings/copy and secondary body text (**pure `#000000` is forbidden**).
- **WhatsApp Green** (`#168d49`, hover `#13733b`): Direct fabrication chat, OTP login action, and floating WhatsApp FAB (`+967 770 409 696`).
- **Notification Crimson** (`#e11d48`): High-contrast circular badge count anchored to the cart icon.
- **Success Forest** (`#2e7d32`) & **Error Crimson** (`#ba1a1a`): Validation feedback, order confirmation, and inline form errors.
- **Legacy Migration Note (`#00687a`):** Remaining `--brh-primary` occurrences in untouched legacy storefront sections represent the previous deep-teal token and should migrate to Oceanic Petrol (`#33678f`) whenever touched.

### Color Rules
- **The 10% Amber Rule:** Warm Industrial Amber (`#e8913a`) never exceeds 10% of any viewport.
- **The No Pure Black Rule:** Always use Deep Slate Ink (`#161d1d`) or Abyssal Navy (`#19384d`) instead of `#000000`.
- **The Anti-Faux Luxury Rule:** Never introduce metallic gold, beige gradients, or heavy glassmorphism over readable body content.

---

## 3. Typography Rules

- **Primary Storefront Font:** `Cairo` (`'Cairo', Arial, sans-serif`) enforced uniformly across header, body, forms, modals, and footer (`line-height >= 1.7` for Arabic reading comfort so diacritics and ligatures never collide).
- **Precision Tools Fonts (`/tools/`):** `Cairo` for Arabic UI alongside `JetBrains Mono` / `Rubik` (`studio.blade.php`) for millimeter rulers, coordinates, and CAD-grade numerical readouts.
- **Tabular Numerals:** Apply `font-variant-numeric: tabular-nums` on all prices (`YER`, zero decimals), item counts, and millimeter dimensions.

| Role | Family | Size | Weight | Line Height | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display** | Cairo | `clamp(2rem, 5vw, 3rem)` | `700` | `1.3` | Hero titles (`letter-spacing: -0.01em`) |
| **Headline** | Cairo | `2rem` (`32px`) | `600` | `1.4` | Major landing section headings |
| **Title** | Cairo | `1.375rem` (`22px`) | `600` | `1.4` | Cards, drawer titles, category headers |
| **Body** | Cairo | `1rem` (`16px`) | `400` | `1.7` | Descriptions, service steps, product details |
| **Label / Dock** | Cairo | `0.6875rem–0.875rem` | `500–700` | `1.25–1.3` | Buttons, chips, single-line dock tabs (`white-space: nowrap`) |

**Arabic Readability Rules:** Keep mobile dock labels strictly one word (`الرئيسية`, `الأقسام`, `السلة`, `بحث`, `حسابي` — never two-line labels like `تسجيل الدخول`), prevent orphan words in hero headings, and keep primary promo strings localized cleanly into Arabic (zero raw English template leftovers).

---

## 4. Shapes, Geometry & Elevation Stack

Physical shapes communicate precision manufacturing softened by approachable curvature:
- **Pill-Shaped Action Buttons & Badges (`28px` / `9999px`):** Primary CTAs, Material 3 dock active indicators (`52×28px`), and unit chips (`ريال/م²`).
- **Generously Rounded Bottom Sheets (`24px 24px 0 0`):** Mobile Categories/Menu sheet and Mini-Cart modal sheet anchor flush to the bottom edge, topped with a centered pill drag handle (`38×4px`, `#cbd5e1`).
- **Hero Containers (`24px`):** Full-bleed gradient search/tools hero banners.
- **Balanced Cards & Dialogs (`12px–16px`):** Product cards (`12px`), dropdown popovers (`16px`), and category quick-cards (`12px`).
- **Circular Icon Controls (`40×40px`, `9999px`):** Drawer close buttons (`✕`) wrapped in tinted frost circles (`#f5f9fb`, `1px solid #d4e3ec`).
- **Crisp Input Fields (`8px`–`12px`):** Structured form controls inside a pill or card frame.

### Tonal Depth & Z-Index Layering
Depth relies on crisp `1px` borders (`#d4e3ec`) and tinted surface shifts before shadows:
- **Level 0 (Flat):** Page surfaces (`#f5fafb`) and resting grids.
- **Level 1 (Resting Card):** Subtle lift `0 1px 3px rgba(0,0,0,0.08)`.
- **Level 2 (Interactive Sheet / Popover):** Blurred backdrop scrim (`rgba(17, 37, 54, 0.45–0.48)` + `backdrop-filter: blur(4px)`) and upward sheet shadow `0 -12px 36px rgba(17, 37, 54, 0.18)`.
- **Level 3 (Critical Modal / Zoomer):** Native `<dialog>` confirmation and fullscreen product image zoomer.

| Layer | Selector | Z-Index | Notes |
| :--- | :--- | :--- | :--- |
| Sticky Header (Closed) | `.brh-header` | `30` | Safe-area top padding, `58px` mobile |
| Sticky Product Buy Bar | `[data-component="sticky-buy-bar"]` | `34` | Sits cleanly above `--brh-dock-occupied` |
| Sticky Header (Menu Open) | `.brh-header.is-menu-open` | `50` | Elevates menu sheet above page content |
| Material 3 Bottom Dock | `.brh-mobile-dock` | `55` | Stays interactive above menu backdrop |
| Cart Backdrop / Drawer | `.brh-cart-drawer-backdrop` / `-panel` | `60` / `70` | Covers dock when modal cart sheet opens |
| Image Zoomer Overlay | `.brh-image-zoomer-modal` | `99999` | Suppresses dock & buy bars while open |

---

## 5. Component Stylings

- **Symmetric Mobile Header (`< 768px`):** Three-column CSS Grid (`grid-template-columns: 1fr auto 1fr; min-height: 58px`) centers the circular emblem (`logo.svg`, `38×38px`) regardless of side-button width; desktop swaps smoothly to `borihy-brand-text.png` (`136×48px`). Left/end slot renders a compact globe + locale trigger (`AR`), keeping currency code visually hidden via CSS so currency test hooks still resolve.
- **Android Material 3 Bottom Dock (`.brh-mobile-dock`):**
  - 5 equal grid columns with uniform top-aligned icons (`justify-content: flex-start`), `52×28px` `#33678f`/`#33728f` pill highlight, single-line labels, and cart counter badge (`#e11d48`) hugged tightly onto an inner `24×24px` SVG wrapper.
  - **Single-Active Pill Lock:** `.brh-mobile-dock-grid:has(.is-drawer-open) .brh-dock-item.is-active:not(.is-drawer-open)` temporarily dims the background route tab whenever the Categories or Cart sheet is open so **only one destination illuminates at a time**.
  - **Smart Suppression:** Automatically hides with `hidden` + `inert` during soft-keyboard input focus or fullscreen overlays (`image-zoomer`, `phone-customizer`).
- **Store Categories & Navigation Sheet (`#brh-mobile-menu`):**
  - Anchors directly above `--brh-dock-occupied` as a rounded full-width bottom sheet (`scrollbar-width: none`, dimmed blurred backdrop).
  - Eliminates duplicate mobile search clutter (hidden under `< 768px` via `.brh-mobile-menu .brh-mobile-search-banner { display: none; }`) and merges Store + Categories into one clearly labeled expandable **`أقسام المتجر`** card with icon + chevron expanding a 2-column category pill grid (`تصفح جميع المنتجات` full-width header pill), followed by iconized site navigation links.
- **Mini-Cart Modal Sheet (`#brh-cart-drawer`):**
  - Renders as a `58dvh–88dvh` rounded bottom sheet on `< 768px` with centered drag handle, `40×40px` circular close button, `#33678f` primary checkout/continue CTAs, and **strictly strips Bagisto's untranslated stock `"Get Up To 30% OFF..."` banner**.
  - Empty state features an oceanic circular bag SVG (`#edf5f9` / `#33678f`) with primary `متابعة التسوق` (`#33678f`) and secondary `أدوات مجانية` (`#f5f9fb`) shortcuts.
- **Mobile Search Experience (`/search`):**
  - Compact Oceanic Petrol hero gradient (`#19384d` -> `#33678f` -> `#112536`) hiding secondary trust bullets below `640px` so categories and products appear immediately above the fold.
  - Search bar stacks cleanly on `< 640px` (`flex-col sm:flex-row`) giving `<input id="brh-search-input" enterkeyhint="search">` full width above a full-width `بحث` button.
  - Tapping dock `بحث` navigates to `/search#search-focus` (avoiding `#brh-search-input` fragment jump under the `58px` header), auto-focuses empty input, and uses `scroll-margin-top: 84px` + `visualViewport` resize guards to keep the input visible above the Android soft keyboard.
- **Auth & `/tools/` Surfaces:**
  - Customer sign-in (`/customer/login`) presents a focused card titled **`تسجيل الدخول`** (omitting extraneous `"للعملاء"` suffix and email-only helper text) above WhatsApp OTP, Google, and credential tabs.
  - `/tools/` cards center clean animated studio icons inside Oceanic Petrol heroes without redundant numeric counters or bottom `"Open Tool ->"` link strips (whole-card click navigation).

---

## 6. Layout, RTL & Technical Guardrails

- **Grid & Rhythm:** `12` columns desktop (`>= 1024px`), `8` columns tablet (`768px–1023px`), `4` columns mobile (`< 768px`) inside a `1280px` max container using multiples of `8px`.
- **Strict CSS Logical Properties:** Use `margin-inline-*`, `padding-inline-*`, `inset-inline-*`, and `border-block-*`; avoid physical `left`/`right`/`ml-*`/`pr-*`.
- **Tailwind 4 `@layer utilities` Cascade Trap:** `borihy-shop-utilities.css` puts utilities (`hidden`, `max-md:hidden`, `md:flex`) inside `@layer utilities`. Never attach unlayered `display` rules to `.brh-*` elements paired with Tailwind display utilities—use media-scoped selectors (`@media (max-width: 767px)`) instead.
- **Upstream Immutability (`packages/Webkul/**`):** Never edit Webkul core files for styling; override via `resources/themes/default/` or `.brh-*` hooks in `storefront.css`.

---

## 7. Do's and Don'ts

### Do
- **Do** target `44px–48px` minimum touch dimensions on all mobile buttons, close icons, accordion links, and category cards.
- **Do** format prices cleanly in whole-number `YER` with explicit unit labels (`ريال/م²`, `ريال/م.ط`).
- **Do** verify single active dock state, soft-keyboard input clearance, and `0px` horizontal overflow at `360×740`.
- **Do** preserve required DOM contracts (`.brh-header-search-btn`, `.brh-mobile-search-banner`, `#brh-mobile-categories`, `#brh-cart-drawer`, currency text span in `.brh-locale-trigger`).

### Don't
- **Don't** illuminate two Material 3 bottom dock tabs at the same time.
- **Don't** let desktop scrollbars, floating un-scrimmed popovers, or raw English Bagisto promo strings leak into Arabic mobile views.
- **Don't** place primary submit buttons inline next to narrow mobile search inputs when they truncate typing space.
- **Don't** use `#000000`, artificial gold gradients, or inline comments in Borihy-owned templates/CSS/JS.

---

## 8. Stitch / UI Generation Prompt Reference

> **Prompt Template for New Screens:**  
> *"Design an Arabic RTL mobile-first e-commerce & print-studio screen for Al-Borihy Advertising using Material Design 3 light surfaces (`#f5fafb` background, `#ffffff` elevated cards with `1px #d4e3ec` hairline borders, `12px–16px` rounded corners) and Cairo typography (`line-height: 1.7`). Use Oceanic Petrol (`#33678f` primary pill buttons, `#19384d` headings, `#edf5f9` selected washes), Warm Industrial Amber (`#e8913a` with `#161d1d` ink) for max-10% quote CTAs, and WhatsApp Green (`#168d49`) for direct consultation. Anchor mobile drawers as `24px 24px 0 0` rounded bottom sheets with a `38×4px` drag handle over a `rgba(17,37,54,0.45)` blurred scrim, paired with a symmetric `58px` emblem header and a single-active-pill 5-tab Material 3 bottom navigation bar."*
