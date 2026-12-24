import { Product, VisualKind } from '../data/storeData';
import { MediaKind } from './mediaSpecs';

const UNIFIED_BRAND_STYLE =
  'unified minimalist PANATEL 60-30-10 visual system: pure seamless white backdrop (#FFFFFF) blending subtly with warm bone off-white studio falloff (#F7F6F2), refined charcoal ink contrast (#111318), warm oak/caramel (#B07D4F) and champagne sand (#EFE6D5 / #D4B483) harmony where natural, restrained matte flat gold (#EAB308) or controlled cobalt blue (#1D4ED8) ONLY if naturally present on the hardware itself, calm high-craft retail aesthetic with zero neon orange or glossy metallic gold gradients';

const RTL_MINIMAL_STANDARD =
  'designed harmoniously for a clean minimalist RTL (right-to-left) Persian e-commerce interface, balanced uncluttered composition, zero visual noise, photorealistic commercial studio render, true-to-life material textures, no text, no Persian or English typography, no logos, no price tags, no promotional badges, no watermarks, no extra clutter props';

function getProductViewAngle(kind: VisualKind): string {
  switch (kind) {
    case 'iphone':
    case 'android-phone':
      return 'clean paired front and slightly angled rear camera view side-by-side, upright vertical orientation, crisp metallic frame and refined glass reflections';
    case 'feature-phone':
      return 'upright front three-quarter studio view showing keypad and display clearly';
    case 'tablet':
      return 'front screen facing forward with a slight angled rear corner view neatly behind it, sleek ultra-thin profile';
    case 'partybox':
    case 'cylindrical-speaker':
    case 'subwoofer':
    case 'multi-speaker':
      return 'upright front three-quarter studio view highlighting driver grille, top control panel, realistic matte acoustic finish, and subtle controlled cobalt blue LED accent ring (#1D4ED8) ONLY if the speaker model naturally features LED lighting';
    case 'retro-gramophone':
    case 'retro-vehicle':
      return 'three-quarter front studio angle highlighting decorative silhouette and warm oak wood or brushed metallic finish';
    case 'over-ear-headphones':
    case 'gaming-headset':
      return 'upright three-quarter front view displaying earcups, headband curve, and cushion stitching evenly';
    case 'neckband':
      return 'neatly curved front-facing studio view showing both earbuds symmetrically';
    case 'tws-earbuds':
      return 'open charging case upright at a crisp three-quarter angle with both earbuds clearly visible';
    case 'airpods-case':
      return 'upright closed protective case centered at a slight three-quarter angle highlighting matte silicone texture and carabiner';
    case 'wired-earphones':
    case 'cable-otg':
      return 'neatly coiled circular studio arrangement centered cleanly with both connectors oriented symmetrically upward';
    case 'silicone-case':
    case 'magsafe-case':
      return 'upright rear three-quarter view showing camera cutout and smooth matte silicone or clear MagSafe ring clearly without a phone inside';
    case 'lens-protector':
      return 'neatly grouped camera lens protector rings arranged symmetrically at a slight angled front studio view';
    case 'fast-adapter':
    case 'wall-charger':
      return 'upright front three-quarter view displaying compact matte housing and prongs clearly at a clean angle';
    case 'powerbank':
      return 'upright front three-quarter studio view showing clean indicator strip and slim chamfered edges';
    case 'charging-stand':
      return 'upright front three-quarter studio angle displaying charging pads and balanced matte stand';
    case 'smartwatch':
      return 'upright angled front three-quarter view with strap neatly looped showing watch face, bezel, and clean strap texture';
    case 'ring-light':
      return 'straight-on elevated front studio view showing full illuminated soft warm-white LED ring and neatly folded matte black tripod legs centered';
    case 'gimbal-holder':
      return 'upright three-quarter studio view displaying articulated arm, phone clamp, and ergonomic handle cleanly';
    case 'keyboard-mouse':
      return 'clean elevated three-quarter pair layout with compact wireless keyboard and matching mouse aligned symmetrically';
    case 'gamepad-fan':
      return 'straight-on slightly tilted studio view highlighting ergonomic grips, buttons, and sleek matte contours';
    case 'bunny-fan':
      return 'upright straight-on studio view displaying fan grille, ears, and handle symmetrically';
    case 'cordless-vacuum':
      return 'clean horizontal side-three-quarter studio profile centered evenly showing nozzle and matte housing';
    default:
      return 'clean centered front three-quarter studio view showing exact hardware proportions and surface finish';
  }
}

function getCategoryBackdropTone(kind: VisualKind): string {
  switch (kind) {
    case 'iphone':
    case 'tablet':
      return 'soft pure white (#FFFFFF) with an ultra-subtle hint of champagne sand warmth (#EFE6D5) at the horizon floor for flagship Apple elegance';
    case 'partybox':
    case 'cylindrical-speaker':
    case 'subwoofer':
    case 'multi-speaker':
      return 'pure seamless white (#FFFFFF) with clean charcoal slate shadow grounding (#111318 at 12% opacity) and faint cool cobalt edge separation (#1D4ED8) matching the speaker audio section';
    case 'silicone-case':
    case 'magsafe-case':
    case 'airpods-case':
    case 'smartwatch':
      return 'pure seamless white (#FFFFFF) transitioning gently toward warm bone off-white (#F7F6F2) suited to warm oak (#B07D4F) accessories cards';
    case 'ring-light':
    case 'gimbal-holder':
      return 'pure seamless white (#FFFFFF) with subtle soft warm daylight neutral falloff (#F7F6F2) emphasizing crisp matte black creator hardware';
    default:
      return 'pure seamless white (#FFFFFF) with soft warm bone off-white falloff (#F7F6F2)';
  }
}

/**
 * Generates a standardized, RTL-harmonious 1:1 (1000×1000) catalog product prompt
 * matching the exact PANATEL 60-30-10 palette and card UI safe-zone margins so badges,
 * wishlist heart, and action icons never overlap the product.
 */
export function buildProductImagePrompt(
  product: Pick<Product, 'title' | 'englishTitle' | 'brand' | 'visualKind' | 'condition'> & {
    specs?: string[];
  }
): string {
  const subjectName = (product.englishTitle || product.title).trim();
  const brandPrefix =
    product.brand &&
    !subjectName.toLowerCase().includes(product.brand.toLowerCase()) &&
    product.brand !== 'موبایل سارانی (پاناتل)' &&
    product.brand !== 'پاناتل'
      ? `${product.brand} `
      : '';
  const viewAngle = getProductViewAngle(product.visualKind);
  const backdropTone = getCategoryBackdropTone(product.visualKind);
  const conditionNote =
    product.condition === 'used'
      ? 'certified pre-owned unit in pristine like-new condition with clean natural finish'
      : 'brand-new flawless retail unit';

  return [
    `Commercial e-commerce studio product photography of ${brandPrefix}${subjectName} (${conditionNote})`,
    `Camera & View: ${viewAngle}`,
    'Dimensions & Aspect Ratio: exact 1:1 square format (1000×1000 pixels, sRGB)',
    'Scale & Safe-Zone Margins: keep the entire product strictly inside the central safe box filling only 58%–62% of the canvas (max 600×600 px, centered horizontally and shifted slightly down to vertical center ~52%). Reserve pure empty margins around the product: AT LEAST 22% (220 px) empty space at the TOP, 18% (180 px) empty space on the LEFT, 18% (180 px) empty space on the RIGHT, and 16% (160 px) empty space at the BOTTOM — zero cropping. Keep all four corners completely empty pure white (#FFFFFF), especially top-right (280×120 px reserved for discount badge), top-left (160×160 px reserved for wishlist heart icon), and bottom-left (140 px reserved for quick-action buttons) so no UI icon or badge ever overlaps the product',
    `Backdrop & Lighting: ${backdropTone}, crisp diffused overhead softbox lighting, soft subtle contact shadow strictly confined beneath the product inside the central safe box, ${UNIFIED_BRAND_STYLE}`,
    `Layout & Style: ${RTL_MINIMAL_STANDARD}.`,
  ].join('. ');
}

export interface BannerPromptParams {
  key: string;
  title: string;
  specKind: MediaKind;
  englishName?: string;
  slideIndex?: number;
}

/**
 * Generates a standardized banner prompt aligned with the exact role, CTA purpose,
 * RTL right-side text safe area, and PANATEL 60-30-10 color palette of each active slide.
 */
export function buildBannerImagePrompt({
  key,
  title,
  specKind,
  englishName,
  slideIndex,
}: BannerPromptParams): string {
  // Mobile inline action banners (3:1)
  if (key === 'mobile-banner-products') {
    return `Wide minimalist mobile retail banner featuring sleek flagship smartphones positioned cleanly in the LEFT 42% with balanced breathing room. Dimensions & Aspect Ratio: exact 3:1 horizontal format (1024×340 pixels). Scale & RTL Composition: keep the entire RIGHT 56% calm uncluttered deep charcoal-cobalt gradient negative space (#0D0F12 to #1D4ED8) for RTL (right-to-left) Persian text balance. ${RTL_MINIMAL_STANDARD}.`;
  }

  if (key === 'mobile-banner-repair') {
    return `Wide minimalist smartphone repair banner featuring precision repair tools and a clean disassembled device neatly placed in the LEFT 42% with balanced margins. Dimensions & Aspect Ratio: exact 3:1 horizontal format (1024×340 pixels). Scale & RTL Composition: keep the RIGHT 56% smooth uncluttered warm champagne beige (#EFE6D5) negative space harmonized for RTL (right-to-left) Persian text contrast (#111318). ${RTL_MINIMAL_STANDARD}.`;
  }

  if (key === 'mobile-banner-used') {
    return `Wide minimalist certified pre-owned smartphone banner featuring two pristine titanium-frame smartphones angled neatly in the LEFT 42% with balanced margins. Dimensions & Aspect Ratio: exact 3:1 horizontal format (1024×340 pixels). Scale & RTL Composition: keep the RIGHT 56% smooth uncluttered warm charcoal (#0D0F12) negative space with subtle matte oak accent (#B07D4F) for RTL (right-to-left) Persian typography. ${RTL_MINIMAL_STANDARD}.`;
  }

  // Showroom photography (16:9)
  if (key === 'showroom-ground') {
    return `Architectural wide-angle interior photograph of a luxury modern two-story mobile and audio showroom ground floor. Dimensions & Aspect Ratio: exact 16:9 wide format (1600×900 pixels, sRGB). Subject & Palette: warm oak wood paneling (#B07D4F), polished bone-white travertine marble floor (#F7F6F2), illuminated glass display cabinets showcasing speakers and colorful silicone phone cases, subtle warm cove lighting and matte gold wall trim (#EAB308). Scale & RTL Composition: airy wide eye-level perspective flowing naturally from right to left for an RTL Persian store page. Lighting: diffused natural daylight blended with warm architectural LED glow. ${RTL_MINIMAL_STANDARD}, no people.`;
  }

  if (key === 'showroom-floor2') {
    return `Architectural wide-angle interior photograph of a spotless modern second-floor mobile repair studio and waiting lounge. Dimensions & Aspect Ratio: exact 16:9 wide format (1600×900 pixels, sRGB). Subject & Palette: glass-partitioned precision repair workbench, warm oak cabinetry (#B07D4F), comfortable charcoal seating (#15181F), champagne beige accent wall (#EFE6D5), and clean glass railing overlooking the showroom floor below. Scale & RTL Composition: balanced wide eye-level framing suited for an RTL Persian store page. Lighting: calm neutral natural daylight with warm architectural fill. ${RTL_MINIMAL_STANDARD}, no people.`;
  }

  if (specKind === 'mobileBanner') {
    const label = englishName || title;
    return `Wide minimalist mobile store banner featuring ${label}. Dimensions & Aspect Ratio: exact 3:1 horizontal format (1024×340 pixels). Scale & RTL Composition: subject cleanly framed inside the LEFT 42% with equal top/bottom padding; keep the RIGHT 56% uncluttered negative space aligned with RTL (right-to-left) Persian reading flow. Palette: #0D0F12 charcoal, #B07D4F warm oak, #EAB308 flat brand gold, #F7F6F2 bone white. ${RTL_MINIMAL_STANDARD}.`;
  }

  // 5 Active Panoramic Hero Slider Banners (2.99:1 / 2170×725 px) — clean full-bleed photography with no text overlay
  // Slide 1 — Identity & Trust (Main Showroom & Flagship Wall)
  if (key.includes('slide-banner-1') || slideIndex === 0) {
    return [
      'Hero Slider 1 — Panoramic Identity & Trust Banner: Ultra-wide architectural editorial photograph of a luxury real two-story mobile showroom main hall and flagship display wall',
      'Dimensions & Aspect Ratio: exact panoramic 2.99:1 ultra-wide format (2170×725 pixels, sRGB)',
      'Composition: edge-to-edge full-bleed panoramic storefront view with NO blank half and NO reserved text box; warm oak wood wall panels (#B07D4F), polished bone-white travertine floor (#F7F6F2), illuminated glass cabinets displaying speakers and colorful phone cases spanning gracefully across the horizontal frame',
      'Palette & Lighting: calm bone white, warm oak, subtle champagne cove lighting (#D4B483 / #EAB308), diffused daylight balanced with warm interior glow, no people',
      `Camera & Style: Leica 18mm rectilinear architectural panorama, crisp straight verticals, ${RTL_MINIMAL_STANDARD}.`,
    ].join('. ');
  }

  // Slide 2 — High-Margin Engine (Glass Speaker Cabinet, Partybox & FEIYIPU Trolley)
  if (key.includes('slide-banner-2') || slideIndex === 1) {
    return [
      'Hero Slider 2 — Panoramic Audio & Speakers Banner: Ultra-wide commercial interior photograph of an expansive illuminated glass display wall showcasing Bluetooth partybox speakers, rolling trolley karaoke speakers (FEIYIPU style), and portable matte black wireless speakers',
      'Dimensions & Aspect Ratio: exact panoramic 2.99:1 ultra-wide format (2170×725 pixels, sRGB)',
      'Composition: edge-to-edge full-bleed panoramic row of speakers filling the entire horizontal frame evenly with clean architectural symmetry and NO blank side box',
      'Palette & Lighting: warm oak shelf trims (#B07D4F), matte charcoal speaker cabinets (#0D0F12 / #15181F), and controlled electric cobalt blue LED woofer rings (#1D4ED8) glowing crisply without neon haze, no people',
      `Camera & Style: dramatic clean commercial wide panorama, sharp metallic and acoustic mesh detail, ${RTL_MINIMAL_STANDARD}.`,
    ].join('. ');
  }

  // Slide 3 — Daily Repeat Orders (Colorful Silicone Cases, MagSafe, Fast Chargers & Glass)
  if (key.includes('slide-banner-3') || slideIndex === 2) {
    return [
      'Hero Slider 3 — Panoramic Everyday Accessories Banner: Ultra-wide minimalist commercial photograph of a long warm oak wood display counter neatly arrayed edge-to-edge with rows of matte silicone smartphone cases (sage jade, navy, sand, mustard, burgundy), clear MagSafe cases, braided USB-C fast charging cables, compact GaN wall chargers, and tempered glass protectors',
      'Dimensions & Aspect Ratio: exact panoramic 2.99:1 ultra-wide format (2170×725 pixels, sRGB)',
      'Composition: seamless full-bleed panoramic horizontal counter spanning smoothly from left edge to right edge with ZERO vertical seam and NO empty slab',
      'Palette & Lighting: warm oak wood (#B07D4F), champagne beige ambient wall (#EFE6D5), bone white daylight falloff (#F7F6F2), crisp soft grounding shadows, no people',
      `Camera & Style: crisp commercial editorial daylight panorama, tactile silicone and braided fabric detail, ${RTL_MINIMAL_STANDARD}.`,
    ].join('. ');
  }

  // Slide 4 — Storefront Signature Differentiator (Ring-Lights, Tripods, Holders & Vlogging)
  if (key.includes('slide-banner-4') || slideIndex === 3) {
    return [
      'Hero Slider 4 — Panoramic Vlogging & Content Creator Banner: Ultra-wide editorial commercial photograph of a full-width studio showcase featuring illuminated circular LED ring lights on sleek matte black tripods, smartphone clamp holders, compact wireless lavalier microphones, and handheld gimbals neatly spaced across warm travertine pedestals',
      'Dimensions & Aspect Ratio: exact panoramic 2.99:1 ultra-wide format (2170×725 pixels, sRGB)',
      'Composition: balanced full-bleed panoramic horizontal layout spanning gracefully across the entire ultra-wide frame with generous breathing room and NO empty half',
      'Palette & Lighting: deep matte charcoal backdrop (#0D0F12), warm-white LED ring glow, soft golden-beige ambient accent (#D4B483), crisp matte black creator hardware, no people',
      `Camera & Style: clean commercial studio editorial panorama, sharp optical clarity, ${RTL_MINIMAL_STANDARD}.`,
    ].join('. ');
  }

  // Slide 5 — Service Authority on Dark Canvas (Glowing Yellow Stairs & Specialized Repair Lab)
  if (key.includes('slide-banner-5') || slideIndex === 4) {
    return [
      'Hero Slider 5 — Panoramic Specialized Mobile Repair Banner (Dark Theme): Ultra-wide architectural photograph of a luxury dark charcoal black marble staircase accented with crisp glowing flat mustard-yellow LED strip lights (#EAB308) under each step riser, brushed matte brass handrails, and a panoramic glass-walled high-tech smartphone repair lab visible on the upper floor',
      'Dimensions & Aspect Ratio: exact panoramic 2.99:1 ultra-wide format (2170×725 pixels, sRGB)',
      'Composition: edge-to-edge full-bleed architectural panorama showing both the illuminated staircase and the spotless glass repair benches cleanly across the wide frame with zero signage or wall lettering',
      'Palette & Lighting: obsidian charcoal marble (#0D0F12 / #15181F), warm flat yellow LED risers (#EAB308), subtle champagne lab glow (#EFE6D5), crisp architectural reflections, no people',
      `Camera & Style: dramatic rectilinear ultra-wide architectural panorama, zero signage or lettering, ${RTL_MINIMAL_STANDARD}.`,
    ].join('. ');
  }

  const cleanTheme =
    englishName && !englishName.startsWith('PANATEL')
      ? englishName
      : 'modern minimalist mobile, audio & repair showroom atmosphere';

  return [
    `Panoramic Full-Width Hero Slider Banner featuring ${cleanTheme}`,
    'Dimensions & Aspect Ratio: exact panoramic 2.99:1 ultra-wide format (2170×725 pixels, sRGB)',
    'Composition: clean edge-to-edge full-bleed panoramic layout spanning evenly across the entire horizontal frame with zero reserved text box, zero text overlays, and zero clutter',
    'Palette & Mood: PANATEL 60-30-10 palette — charcoal (#0D0F12), warm bone (#F7F6F2), oak wood (#B07D4F), flat gold (#EAB308), restrained cobalt blue (#1D4ED8), zero neon orange',
    `${RTL_MINIMAL_STANDARD}.`,
  ].join('. ');
}

/**
 * Generates a standardized 1:1 transparent vector icon/logo prompt matching the PANATEL 60-30-10 UI palette.
 */
export function buildIconImagePrompt({
  label,
  specKind,
}: {
  label: string;
  specKind: 'icon' | 'logo';
}): string {
  if (specKind === 'logo') {
    return 'Minimalist modern geometric brand monogram logo mark for PANATEL mobile and audio store. Dimensions & Aspect Ratio: exact 1:1 square format (512×512 pixels). Scale & Margins: centered occupying 72% of the canvas with equal 14% transparent margins on all four sides. Palette & Style: clean bold rounded flat vector silhouette using flat mustard gold (#EAB308) and charcoal ink (#111318) with subtle warm oak accent (#B07D4F), transparent background, no glossy metallic gradients, harmonized for minimalist RTL Persian UI, no small text, no drop shadows, no mockups, no watermarks.';
  }

  return `Minimalist modern UI line/duotone icon representing "${label}". Dimensions & Aspect Ratio: exact 1:1 square format (256×256 pixels). Scale & Margins: centered occupying 70% of the canvas with uniform 15% empty padding on all four sides. Palette & Style: consistent 2px rounded stroke weight, cohesive charcoal ink (#111318), warm oak (#B07D4F), and controlled flat gold (#EAB308) or cobalt (#1D4ED8) accents, clean flat geometric vector design, transparent background, harmonious with minimalist RTL Persian UI, no text, no frame box, no 3D clutter, no watermarks.`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below when Clipboard API is restricted in iframe
    }
  }

  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      textarea.style.pointerEvents = 'none';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }

  return false;
}
