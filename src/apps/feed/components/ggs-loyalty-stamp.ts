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

/** Builds a print-ready 45 mm × 45 mm vector SVG (1 unit = 0.1 mm) for rubber/flash stamp production. */
export function buildLoyaltyStampSvg(inkHex: string): string {
  const escapeXml = (value: string) =>
    value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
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