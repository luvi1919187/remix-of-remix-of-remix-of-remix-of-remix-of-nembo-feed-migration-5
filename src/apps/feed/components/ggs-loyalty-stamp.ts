import hairSilhouette from '@/assets/ggs-beauty-woman-hair-silhouette.png?inline';

export type StampInkId = 'magenta' | 'navy' | 'black';

export type StampInkPreset = {
  id: StampInkId;
  label: string;
  hex: string;
  note: string;
};

export const GGS_LOYALTY_STAMP = {
  brand: 'GGS BEAUTY & GROOMING',
  subtitle: 'KARTU LANGGANAN • 10× KUNJUNGAN',
  innerHeading: '10 STEMPEL',
  diameterCm: 4.5,
  diameterMm: 45,
  stampCount: 10,
  exportDpi: 600,
  exportPx: Math.round((45 / 25.4) * 600),
  rewardLead: 'DATANG 10× GRATIS:',
  femaleReward: 'CEWEK • GRATIS CREAMBATH',
  maleReward: 'COWOK • GRATIS CUKUR',
} as const;

export const STAMP_INK_PRESETS: readonly StampInkPreset[] = [
  { id: 'magenta', label: 'Magenta GGS', hex: '#b81559', note: 'Warna khas GGS' },
  { id: 'navy', label: 'Biru Navy', hex: '#0f2942', note: 'Netral cewek & cowok' },
  { id: 'black', label: 'Hitam Master', hex: '#111111', note: 'Siap cetak tukang stempel' },
] as const;

export const STAMP_SLOTS = Array.from({ length: GGS_LOYALTY_STAMP.stampCount }, (_, i) => {
  const num = i + 1;
  const row = i < 5 ? 0 : 1;
  const col = i % 5;
  return {
    number: num,
    cx: 129 + col * 48,
    cy: row === 0 ? 168 : 218,
    isReward: num === GGS_LOYALTY_STAMP.stampCount,
  };
});

/* ============ Long strip of paper with 10 round stamps ============ */

export type StampStripVariant = 'plain' | 'banded';

export const GGS_BEAUTY_CARD = {
  brand: 'GGS Beauty',
  subtitle: 'KARTU LANGGANAN • KHUSUS CEWEK',
  visitsRequired: 10,
  reward: 'GRATIS CREAMBATH',
  whatsapp: '0823-4277-7723',
  instagram: '@ggsbeauty.hair.co',
  reminder: 'Jangan sampai hilang ya, disimpan yang bagus sayangku.',
} as const;

export const STAMP_STRIP = {
  count: 10,
  diameterMm: 45,
  gapMm: 3,
  marginMm: 5,
  bandMm: 25,
  reminderBandMm: 12,
  exportDpi: 300,
} as const;

/** 5 + 10×45 + 9×3 + 5 = 487 mm */
export const STRIP_LENGTH_MM =
  STAMP_STRIP.marginMm * 2 +
  STAMP_STRIP.count * STAMP_STRIP.diameterMm +
  (STAMP_STRIP.count - 1) * STAMP_STRIP.gapMm;

/** 5 + 45 + 5 = 55 mm */
export const STRIP_HEIGHT_PLAIN_MM = STAMP_STRIP.diameterMm + STAMP_STRIP.marginMm * 2;

/** 25 + 5 + 45 + 12 = 87 mm */
export const STRIP_HEIGHT_BANDED_MM =
  STAMP_STRIP.bandMm +
  STAMP_STRIP.marginMm +
  STAMP_STRIP.diameterMm +
  STAMP_STRIP.reminderBandMm;

export const STAMP_STRIP_SIZES: Record<StampStripVariant, { widthMm: number; heightMm: number }> = {
  plain: { widthMm: STRIP_LENGTH_MM, heightMm: STRIP_HEIGHT_PLAIN_MM },
  banded: { widthMm: STRIP_LENGTH_MM, heightMm: STRIP_HEIGHT_BANDED_MM },
};

export function stripExportPx(variant: StampStripVariant) {
  const { widthMm, heightMm } = STAMP_STRIP_SIZES[variant];
  const toPx = (mm: number) => Math.round((mm / 25.4) * STAMP_STRIP.exportDpi);
  return { width: toPx(widthMm), height: toPx(heightMm) };
}

/** x centre of every round stamp on the strip, measured in mm from the left paper edge. */
export const STAMP_STRIP_CELLS = Array.from({ length: STAMP_STRIP.count }, (_, i) => ({
  number: i + 1,
  offsetX: STAMP_STRIP.marginMm + STAMP_STRIP.diameterMm / 2 + i * (STAMP_STRIP.diameterMm + STAMP_STRIP.gapMm),
  isReward: i + 1 === STAMP_STRIP.count,
}));

/** y centre of the round stamps for a given strip variant, in mm from the top paper edge. */
export function stripStampCenterY(variant: StampStripVariant) {
  return variant === 'banded'
    ? STAMP_STRIP.bandMm + STAMP_STRIP.marginMm + STAMP_STRIP.diameterMm / 2
    : STRIP_HEIGHT_PLAIN_MM / 2;
}

/** Visit labels sit above the full 45 mm stamping area, never inside it. */
export function stripStampLabelY(variant: StampStripVariant) {
  return stripStampCenterY(variant) - STAMP_STRIP.diameterMm / 2 - 2;
}

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Small solid heart used as the reminder line's ornament. */
const heartPath = (cx: number, cy: number, s: number) =>
  `M ${cx} ${cy + s * 0.42} C ${cx - s * 0.62} ${cy - s * 0.1} ${cx - s * 0.5} ${cy - s * 0.68} ${cx} ${cy - s * 0.24} C ${cx + s * 0.5} ${cy - s * 0.68} ${cx + s * 0.62} ${cy - s * 0.1} ${cx} ${cy + s * 0.42} Z`;

/**
 * The owner's keep-the-card message, set as an ornamented footer line inside the
 * bottom margin of the titled strip: it stays clear of every 45 mm stamping area
 * and of the paper's cut edge.
 */
function buildReminderMarkup(inkHex: string, widthMm: number, heightMm: number) {
  const bandTop = heightMm - STAMP_STRIP.reminderBandMm;
  const baseline = bandTop + 8.5;
  const midY = baseline - 1.1;
  const centre = widthMm / 2;
  const textHalf = 42;
  const ruleStart = centre - textHalf - 12;
  const ruleEnd = centre + textHalf + 12;
  return `<g>
    <line x1="${ruleStart}" y1="${midY}" x2="${centre - textHalf - 4}" y2="${midY}" stroke="${inkHex}" stroke-width="0.25" stroke-opacity="0.45"/>
    <line x1="${centre + textHalf + 4}" y1="${midY}" x2="${ruleEnd}" y2="${midY}" stroke="${inkHex}" stroke-width="0.25" stroke-opacity="0.45"/>
    <path d="${heartPath(ruleStart - 2.6, midY, 1.9)}" fill="${inkHex}" fill-opacity="0.8"/>
    <path d="${heartPath(ruleEnd + 2.6, midY, 1.9)}" fill="${inkHex}" fill-opacity="0.8"/>
    <text x="${centre}" y="${baseline}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="3.2" fill="${inkHex}">${escapeXml(GGS_BEAUTY_CARD.reminder)}</text>
  </g>`;
}

/**
 * Builds a print-ready vector SVG of the long strip of paper carrying ten Ø 45 mm
 * round stamps in one row. 1 SVG unit = 1 mm, so width/height carry real millimetres.
 */
export function buildStampStripSvg(inkHex: string, variant: StampStripVariant = 'plain'): string {
  const { widthMm, heightMm } = STAMP_STRIP_SIZES[variant];
  const cy = stripStampCenterY(variant);
  const rightEdge = widthMm - STAMP_STRIP.marginMm;

  const silhouetteImage = (x: number, y: number, size: number) =>
    `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 1024 1024"><use href="#ggs-beauty-hair"/></svg>`;

  const cutMarks = STAMP_STRIP_CELLS.slice(0, -1)
    .map((cell) => {
      const x = cell.offsetX + STAMP_STRIP.diameterMm / 2 + STAMP_STRIP.gapMm / 2;
      return `<line x1="${x}" y1="${variant === 'banded' ? 30 : 2}" x2="${x}" y2="${heightMm - 2}" stroke="${inkHex}" stroke-width="0.25" stroke-opacity="0.25" stroke-dasharray="1 1.6"/>`;
    })
    .join('\n  ');

  const cells = STAMP_STRIP_CELLS.map((cell) => `<g>
    ${variant === 'banded' ? `<circle cx="${cell.offsetX}" cy="${cy}" r="23.2" fill="none" stroke="${inkHex}" stroke-width="0.25" stroke-dasharray="0.4 0.8"/>
    <circle cx="${cell.offsetX}" cy="${cy}" r="22.5" fill="#ffffff"/>
    <rect x="${cell.offsetX - 3.2}" y="${stripStampLabelY(variant) - 2.9}" width="6.4" height="3.4" rx="1.7" fill="${inkHex}"/>` : ''}
    <circle cx="${cell.offsetX}" cy="${cy}" r="22.25" fill="none" stroke="${inkHex}" stroke-width="0.5"/>
    <text x="${cell.offsetX}" y="${stripStampLabelY(variant)}" text-anchor="middle" font-family="'DM Sans', Arial, sans-serif" font-size="2.5" font-weight="800" fill="${variant === 'banded' ? '#ffffff' : inkHex}">${cell.number}</text>
  </g>`).join('\n  ');

  const band =
    variant === 'banded'
      ? `<defs>
    <image id="ggs-beauty-hair" href="${hairSilhouette}" width="1024" height="1024"/>
    <pattern id="ggs-beauty-salon-pattern" width="32" height="16" patternUnits="userSpaceOnUse">
      <path d="M -8 16 Q 0 -4 8 8 T 24 8 T 40 8 M -6 16 Q 2 -2 10 10 T 26 10 T 42 10" fill="none" stroke="${inkHex}" stroke-width="0.2" stroke-opacity="0.1"/>
    </pattern>
    <mask id="ggs-beauty-exterior">
      <rect width="${widthMm}" height="${heightMm}" fill="#ffffff"/>
      ${STAMP_STRIP_CELLS.map((cell) => `<circle cx="${cell.offsetX}" cy="${cy}" r="23.5" fill="#000000"/>`).join('')}
    </mask>
  </defs>
  <rect width="${widthMm}" height="${heightMm}" fill="${inkHex}" fill-opacity="0.09"/>
  <rect width="${widthMm}" height="${heightMm}" fill="url(#ggs-beauty-salon-pattern)"/>
  <g mask="url(#ggs-beauty-exterior)">
    ${[0, 0.7, 1.4].map((dy) => `<path d="M 0 ${heightMm - STAMP_STRIP.reminderBandMm + 4 + dy} Q 60 ${heightMm - STAMP_STRIP.reminderBandMm + 1.8 + dy} 122 ${heightMm - STAMP_STRIP.reminderBandMm + 4 + dy} T 244 ${heightMm - STAMP_STRIP.reminderBandMm + 4 + dy} T 366 ${heightMm - STAMP_STRIP.reminderBandMm + 4 + dy} T 488 ${heightMm - STAMP_STRIP.reminderBandMm + 4 + dy}" fill="none" stroke="${inkHex}" stroke-width="0.6" stroke-opacity="0.25"/>`).join('')}
  </g>
  <rect x="0" y="0" width="${widthMm}" height="24" fill="${inkHex}"/>
  <rect x="2" y="2" width="${widthMm - 4}" height="20" rx="1" fill="none" stroke="#ffffff" stroke-width="0.3" stroke-opacity="0.55"/>
  ${silhouetteImage(4, 0.5, 23)}
  ${silhouetteImage(290, 0.5, 23)}
  <path d="M 153 5 V 19 M 329 5 V 19" stroke="#ffffff" stroke-width="0.3" stroke-opacity="0.4"/>
  <g transform="translate(166 5)" fill="none" stroke="#ffffff" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 1 0 H 2.5 L 3.5 2 L 2.5 3 Q 3.5 5 5 5.5 L 6 4.5 L 8 5.5 V 7 Q 1 8 0 1 Z"/>
  </g>
  <text x="178" y="11" font-family="Arial, sans-serif" font-size="4" font-weight="700" fill="#ffffff">${escapeXml(GGS_BEAUTY_CARD.whatsapp)}</text>
  <g transform="translate(166 14)" fill="none" stroke="#ffffff" stroke-width="0.5">
    <rect width="7" height="7" rx="2"/><circle cx="3.5" cy="3.5" r="1.7"/><circle cx="5.6" cy="1.4" r="0.3"/>
  </g>
  <text x="178" y="20" font-family="Arial, sans-serif" font-size="3.8" font-weight="700" fill="#ffffff">${escapeXml(GGS_BEAUTY_CARD.instagram)}</text>
  <text x="32" y="14.5" font-family="Georgia, serif" font-size="12" font-style="italic" fill="#ffffff">${escapeXml(GGS_BEAUTY_CARD.brand)}</text>
  <text x="32" y="21" font-family="Arial, sans-serif" font-size="3" font-weight="700" fill="#ffffff">${escapeXml(GGS_BEAUTY_CARD.subtitle)}</text>
  <text x="${rightEdge - 18}" y="9" text-anchor="end" font-family="Arial, sans-serif" font-size="3.5" font-weight="700" fill="#ffffff">SETELAH ${GGS_BEAUTY_CARD.visitsRequired}× KUNJUNGAN</text>
  <text x="${rightEdge - 18}" y="18.5" text-anchor="end" font-family="Georgia, serif" font-size="7.5" fill="#ffffff">${escapeXml(GGS_BEAUTY_CARD.reward)}</text>`
      : '';

  const reminder = variant === 'banded' ? buildReminderMarkup(inkHex, widthMm, heightMm) : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${widthMm}mm" height="${heightMm}mm" viewBox="0 0 ${widthMm} ${heightMm}" role="img" aria-label="Kartu GGS Beauty ${widthMm} mm × ${heightMm} mm berisi ${STAMP_STRIP.count} bulatan kosong berdiameter 45 mm">
  <rect x="0" y="0" width="${widthMm}" height="${heightMm}" fill="#ffffff"/>
  ${band}
  ${cutMarks}
  ${cells}
  ${reminder}
</svg>`;
}

/** Builds a print-ready 45 mm × 45 mm vector SVG (1 unit = 0.1 mm) for rubber/flash stamp production. */
export function buildLoyaltyStampSvg(inkHex: string): string {
  const slotsMarkup = STAMP_SLOTS.map(({ number, cx, cy, isReward }) => {
    if (isReward) {
      return [
        `<circle cx="${cx}" cy="${cy}" r="19" fill="${inkHex}" stroke="${inkHex}" stroke-width="2.4"/>`,
        `<circle cx="${cx}" cy="${cy}" r="15" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="2.4 2"/>`,
        `<text x="${cx}" y="${cy + 1}" text-anchor="middle" dominant-baseline="central" font-family="'DM Sans', Arial, sans-serif" font-size="14.5" font-weight="800" fill="#ffffff">${number}</text>`,
      ].join('');
    }
    return [
      `<circle cx="${cx}" cy="${cy}" r="19" fill="none" stroke="${inkHex}" stroke-width="2.4"/>`,
      `<text x="${cx}" y="${cy + 1}" text-anchor="middle" dominant-baseline="central" font-family="'DM Sans', Arial, sans-serif" font-size="14.5" font-weight="700" fill="${inkHex}">${number}</text>`,
    ].join('');
  }).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${GGS_LOYALTY_STAMP.diameterMm}mm" height="${GGS_LOYALTY_STAMP.diameterMm}mm" viewBox="0 0 450 450" role="img" aria-label="Desain stempel bulat 4,5 cm 10 kunjungan GGS Beauty &amp; Grooming">
  <defs>
    <path id="ggst-top-arc" d="M 47,225 A 178,178 0 1,1 403,225" />
    <path id="ggst-bottom-arc" d="M 38,225 A 187,187 0 0,0 412,225" />
  </defs>
  <circle cx="225" cy="225" r="219" fill="none" stroke="${inkHex}" stroke-width="6" />
  <circle cx="225" cy="225" r="208" fill="none" stroke="${inkHex}" stroke-width="2" />
  <circle cx="225" cy="225" r="158" fill="none" stroke="${inkHex}" stroke-width="2" />
  <circle cx="225" cy="225" r="152" fill="none" stroke="${inkHex}" stroke-width="1.2" stroke-dasharray="3 3.5" />

  <text font-family="'DM Sans', Arial, sans-serif" font-size="21.5" font-weight="800" letter-spacing="2.6" fill="${inkHex}">
    <textPath href="#ggst-top-arc" startOffset="50%" text-anchor="middle">★ ${escapeXml(GGS_LOYALTY_STAMP.brand)} ★</textPath>
  </text>
  <text font-family="'DM Sans', Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="1.6" fill="${inkHex}">
    <textPath href="#ggst-bottom-arc" startOffset="50%" text-anchor="middle">${escapeXml(GGS_LOYALTY_STAMP.subtitle)}</textPath>
  </text>

  <text x="225" y="122" text-anchor="middle" font-family="'DM Sans', Arial, sans-serif" font-size="19" font-weight="800" letter-spacing="2" fill="${inkHex}">${escapeXml(GGS_LOYALTY_STAMP.innerHeading)}</text>
  <line x1="154" y1="133" x2="296" y2="133" stroke="${inkHex}" stroke-width="1.6" />

  ${slotsMarkup}

  <line x1="112" y1="252" x2="338" y2="252" stroke="${inkHex}" stroke-width="1.8" />
  <text x="225" y="275" text-anchor="middle" font-family="'DM Sans', Arial, sans-serif" font-size="13.5" font-weight="800" letter-spacing="1.4" fill="${inkHex}">${escapeXml(GGS_LOYALTY_STAMP.rewardLead)}</text>
  <text x="225" y="301" text-anchor="middle" font-family="'DM Sans', Arial, sans-serif" font-size="14.5" font-weight="800" letter-spacing="0.4" fill="${inkHex}">${escapeXml(GGS_LOYALTY_STAMP.femaleReward)}</text>
  <text x="225" y="324" text-anchor="middle" font-family="'DM Sans', Arial, sans-serif" font-size="14.5" font-weight="800" letter-spacing="0.4" fill="${inkHex}">${escapeXml(GGS_LOYALTY_STAMP.maleReward)}</text>
  <text x="225" y="346" text-anchor="middle" font-family="'DM Sans', Arial, sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.4" fill="${inkHex}">★ TERIMA KASIH ★</text>
</svg>`;
}
