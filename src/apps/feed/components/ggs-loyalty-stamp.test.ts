import { describe, expect, it } from 'vitest';
import {
  GGS_LOYALTY_STAMP,
  GGS_BEAUTY_CARD,
  STAMP_STRIP,
  STAMP_STRIP_CELLS,
  STAMP_STRIP_SIZES,
  STRIP_HEIGHT_BANDED_MM,
  STRIP_HEIGHT_PLAIN_MM,
  STRIP_LENGTH_MM,
  STAMP_SLOTS,
  buildLoyaltyStampSvg,
  buildStampStripSvg,
  stripExportPx,
  stripStampCenterY,
  stripStampLabelY,
} from './ggs-loyalty-stamp';

describe('GGS 10-stamp round loyalty stamp spec', () => {
  it('sets exact physical diameter to 4.5 cm (45 mm) and 600 DPI export size', () => {
    expect(GGS_LOYALTY_STAMP.diameterCm).toBe(4.5);
    expect(GGS_LOYALTY_STAMP.diameterMm).toBe(45);
    expect(GGS_LOYALTY_STAMP.exportDpi).toBe(600);
    expect(GGS_LOYALTY_STAMP.exportPx).toBe(1063);
  });

  it('creates exactly 10 numbered stamp slots with slot 10 marked as the reward', () => {
    expect(STAMP_SLOTS).toHaveLength(10);
    expect(STAMP_SLOTS.map((s) => s.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(STAMP_SLOTS.filter((s) => s.isReward).map((s) => s.number)).toEqual([10]);
  });

  it('includes both women free creambath and men free haircut rewards in the 45 mm SVG', () => {
    const svg = buildLoyaltyStampSvg('#111111');
    expect(svg).toContain('width="45mm"');
    expect(svg).toContain('height="45mm"');
    expect(svg).toContain('CEWEK • GRATIS CREAMBATH');
    expect(svg).toContain('COWOK • GRATIS CUKUR');
    expect(svg).toContain('10 STEMPEL');
    expect(svg).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;|#)/);
  });
});

describe('GGS long strip of paper carrying ten Ø 45 mm round stamps', () => {
  it('makes the plain strip exactly 487 mm long and 55 mm tall', () => {
    expect(STRIP_LENGTH_MM).toBe(487);
    expect(STRIP_HEIGHT_PLAIN_MM).toBe(55);
    expect(STAMP_STRIP_SIZES.plain).toEqual({ widthMm: 487, heightMm: 55 });
  });

  it('makes the titled strip exactly 487 mm long and 87 mm tall', () => {
    expect(STRIP_HEIGHT_BANDED_MM).toBe(87);
    expect(STAMP_STRIP_SIZES.banded).toEqual({ widthMm: 487, heightMm: 87 });
  });

  it('places 10 non-overlapping Ø 45 mm circles inside the paper with a 5 mm margin', () => {
    expect(STAMP_STRIP_CELLS).toHaveLength(10);
    expect(STAMP_STRIP_CELLS.map((c) => c.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(STAMP_STRIP_CELLS[0]?.offsetX).toBe(27.5);
    const last = STAMP_STRIP_CELLS[STAMP_STRIP_CELLS.length - 1];
    if (!last) throw new Error('Missing last stamp circle');
    expect(last.offsetX + STAMP_STRIP.diameterMm / 2).toBe(STRIP_LENGTH_MM - STAMP_STRIP.marginMm);
    const radii = STAMP_STRIP_CELLS.map((c) => c.offsetX + STAMP_STRIP.diameterMm / 2);
    expect(radii[0]).toBeGreaterThanOrEqual(STAMP_STRIP.marginMm);
    STAMP_STRIP_CELLS.slice(1).forEach((cell, i) => {
      const previous = STAMP_STRIP_CELLS[i];
      if (!previous) throw new Error('Missing previous stamp circle');
      const gap = cell.offsetX - previous.offsetX - STAMP_STRIP.diameterMm;
      expect(gap).toBe(STAMP_STRIP.gapMm);
    });
  });

  it('keeps the whole circle inside the paper for both variants', () => {
    (['plain', 'banded'] as const).forEach((variant) => {
      const cy = stripStampCenterY(variant);
      const { heightMm } = STAMP_STRIP_SIZES[variant];
      expect(cy - STAMP_STRIP.diameterMm / 2).toBeGreaterThanOrEqual(STAMP_STRIP.marginMm);
      expect(cy + STAMP_STRIP.diameterMm / 2).toBeLessThanOrEqual(heightMm - STAMP_STRIP.marginMm);
    });
  });

  it('keeps visit labels outside the entire 45 mm stamping area in both models', () => {
    for (const variant of ['plain', 'banded'] as const) {
      const circleTop = stripStampCenterY(variant) - 45 / 2;
      const labelBaseline = stripStampLabelY(variant);
      expect(labelBaseline).toBeLessThan(circleTop);
      expect(circleTop - labelBaseline).toBe(2);
      expect(labelBaseline - 2.5).toBeGreaterThanOrEqual(0);
    }
  });

  it('exports the plain strip as a 487 mm × 55 mm SVG holding all ten numbered circles', () => {
    const svg = buildStampStripSvg('#111111', 'plain');
    expect(svg).toContain('width="487mm"');
    expect(svg).toContain('height="55mm"');
    STAMP_STRIP_CELLS.forEach((cell) => {
      expect(svg).toContain(`>${cell.number}</text>`);
    });
    expect(svg).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;|#)/);
  });

  it('puts the women’s brand and reward in the titled strip without changing its length', () => {
    const svg = buildStampStripSvg('#b81559', 'banded');
    expect(svg).toContain('width="487mm"');
    expect(svg).toContain('height="87mm"');
    expect(svg).toContain('GGS Beauty');
    expect(svg).toContain('GRATIS CREAMBATH');
  });

  it('keeps the keep-the-card message inside its own bottom band, clear of every circle', () => {
    const svg = buildStampStripSvg('#b81559', 'banded');
    const match = svg.match(/<text x="[\d.]+" y="([\d.]+)"[^>]*>Jangan sampai hilang[^<]*<\/text>/);
    if (!match) throw new Error('Reminder line missing from the titled strip');
    const baseline = Number(match[1]);
    const circleBottom = stripStampCenterY('banded') + 23.2;
    expect(baseline).toBeGreaterThan(circleBottom);
    expect(baseline).toBeLessThan(STRIP_HEIGHT_BANDED_MM - 2);
    expect(buildStampStripSvg('#b81559', 'plain')).not.toContain('sayangku');
  });

  it('awards women a free creambath after ten visits', () => {
    expect(GGS_BEAUTY_CARD.visitsRequired).toBe(10);
    expect(GGS_BEAUTY_CARD.reward).toBe('GRATIS CREAMBATH');
  });

  it('renders the strip at 300 DPI print resolution', () => {
    expect(STAMP_STRIP.exportDpi).toBe(300);
    expect(stripExportPx('plain')).toEqual({ width: 5752, height: 650 });
    expect(stripExportPx('banded')).toEqual({ width: 5752, height: 1028 });
  });
});
