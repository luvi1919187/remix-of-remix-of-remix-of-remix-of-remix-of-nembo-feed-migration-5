import { describe, expect, it } from 'vitest';
import {
  GGS_LOYALTY_STAMP,
  STAMP_SLOTS,
  buildLoyaltyStampSvg,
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