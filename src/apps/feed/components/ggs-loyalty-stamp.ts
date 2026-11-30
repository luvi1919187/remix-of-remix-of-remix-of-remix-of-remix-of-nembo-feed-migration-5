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

export const STAMP_STRIP = {
  count: 10,
  diameterMm: 45,
  gapMm: 3,
  marginMm: 5,
  bandMm: 25,
  exportDpi: 300,
} as const;

/** 5 + 10×45 + 9×3 + 5 = 487 mm */
export const STRIP_LENGTH_MM =
  STAMP_STRIP.marginMm * 2 +
  STAMP_STRIP.count * STAMP_STRIP.diameterMm +
  (STAMP_STRIP.count - 1) * STAMP_STRIP.gapMm;

/** 5 + 45 + 5 = 55 mm */
export const STRIP_HEIGHT_PLAIN_MM = STAMP_STRIP.diameterMm + STAMP_STRIP.marginMm * 2;

/** 25 + 5 + 45 + 5 = 80 mm */
export const STRIP_HEIGHT_BANDED_MM = STRIP_HEIGHT_PLAIN_MM + STAMP_STRIP.bandMm;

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

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Builds a print-ready vector SVG of the long strip of paper carrying ten Ø 45 mm
 * round stamps in one row. 1 SVG unit = 1 mm, so width/height carry real millimetres.
 */
export function buildStampStripSvg(inkHex: string, variant: StampStripVariant = 'plain'): string {
  const { widthMm, heightMm } = STAMP_STRIP_SIZES[variant];
  const cy = stripStampCenterY(variant);
  const rightEdge = widthMm - STAMP_STRIP.marginMm;

  const cutMarks = STAMP_STRIP_CELLS.slice(0, -1)
    .map((cell) => {
      const x = cell.offsetX + STAMP_STRIP.diameterMm / 2 + STAMP_STRIP.gapMm / 2;
      return `<line x1="${x}" y1="2" x2="${x}" y2="${heightMm - 2}" stroke="${inkHex}" stroke-width="0.25" stroke-opacity="0.4" stroke-dasharray="1.6 1.6"/>`;
    })
    .join('\n  ');

  const cells = STAMP_STRIP_CELLS.map((cell) => {
    const id = `ggss${cell.number}`;
    const bottomText = cell.isReward
      ? 'GRATIS CREAMBATH • CUKUR'
      : 'KUNJUNGAN';
    return `<g transform="translate(${cell.offsetX} ${cy})">
    <circle cx="0" cy="0" r="21.4" fill="none" stroke="${inkHex}" stroke-width="${cell.isReward ? 2.6 : 0.9}"/>
    <circle cx="0" cy="0" r="19.4" fill="none" stroke="${inkHex}" stroke-width="0.3" stroke-dasharray="1.1 1.1"/>
    <path id="${id}-top" d="M -16.6,0 A 16.6,16.6 0 1,1 16.6,0" fill="none"/>
    <path id="${id}-bot" d="M -17.4,0 A 17.4,17.4 0 0,0 17.4,0" fill="none"/>
    <text font-family="'DM Sans', Arial, sans-serif" font-size="2.25" font-weight="800" letter-spacing="0.22" fill="${inkHex}">
      <textPath href="#${id}-top" startOffset="50%" text-anchor="middle">★ ${escapeXml(GGS_LOYALTY_STAMP.brand)} ★</textPath>
    </text>
    <text font-family="'DM Sans', Arial, sans-serif" font-size="2" font-weight="700" letter-spacing="0.18" fill="${inkHex}">
      <textPath href="#${id}-bot" startOffset="50%" text-anchor="middle">${escapeXml(bottomText)}</textPath>
    </text>
    <text x="0" y="0.8" text-anchor="middle" dominant-baseline="central" font-family="'DM Sans', Arial, sans-serif" font-size="10" font-weight="800" fill="${inkHex}">${cell.number}</text>
  </g>`;
  }).join('\n  ');

  const band =
    variant === 'banded'
      ? `<text x="${STAMP_STRIP.marginMm}" y="11.5" font-family="'DM Sans', Arial, sans-serif" font-size="6" font-weight="800" letter-spacing="0.45" fill="${inkHex}">${escapeXml(GGS_LOYALTY_STAMP.brand)}</text>
  <text x="${STAMP_STRIP.marginMm}" y="18.5" font-family="'DM Sans', Arial, sans-serif" font-size="3.2" font-weight="700" letter-spacing="0.75" fill="${inkHex}">${escapeXml(GGS_LOYALTY_STAMP.subtitle)}</text>
  <text x="${rightEdge}" y="8.5" text-anchor="end" font-family="'DM Sans', Arial, sans-serif" font-size="3.2" font-weight="800" letter-spacing="0.8" fill="${inkHex}">${escapeXml(GGS_LOYALTY_STAMP.rewardLead)}</text>
  <text x="${rightEdge}" y="14.6" text-anchor="end" font-family="'DM Sans', Arial, sans-serif" font-size="4.6" font-weight="800" letter-spacing="0.15" fill="${inkHex}">${escapeXml(GGS_LOYALTY_STAMP.femaleReward)}</text>
  <text x="${rightEdge}" y="20.7" text-anchor="end" font-family="'DM Sans', Arial, sans-serif" font-size="4.6" font-weight="800" letter-spacing="0.15" fill="${inkHex}">${escapeXml(GGS_LOYALTY_STAMP.maleReward)}</text>
  <line x1="${STAMP_STRIP.marginMm}" y1="27" x2="${rightEdge}" y2="27" stroke="${inkHex}" stroke-width="0.3" stroke-opacity="0.5" stroke-dasharray="2 1.8"/>`
      : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${widthMm}mm" height="${heightMm}mm" viewBox="0 0 ${widthMm} ${heightMm}" role="img" aria-label="Kertas panjang ${widthMm} mm × ${heightMm} mm berisi ${STAMP_STRIP.count} bulatan stempel berdiameter 45 mm GGS Beauty &amp; Grooming">
  <rect x="0" y="0" width="${widthMm}" height="${heightMm}" fill="#ffffff"/>
  ${band}
  ${cutMarks}
  ${cells}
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
