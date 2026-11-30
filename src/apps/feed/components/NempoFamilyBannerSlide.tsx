import type { RefObject } from 'react';
import bannerWeb from '@/assets/family-gathering-banner-web.jpg.asset.json';
import './NempoFamilyBannerSlide.css';

/**
 * NEMPO Feed slide 67 (3:4): the GGS Hair Studio Family Gathering banner poster —
 * Pangalengan 2026–2027. The artwork is the approved 200×100 cm print design shown
 * inside the usual feed frame so it can be previewed and saved like every other
 * slide; the print-ready file itself is offered next to the slide.
 */
export function NempoFamilyBannerSlide({
  exportRef,
}: {
  exportRef?: RefObject<HTMLElement | null>;
}) {
  return (
    <section
      ref={exportRef as RefObject<HTMLElement>}
      aria-label="Banner Family Gathering GGS Hair Studio Pangalengan 2026–2027, ukuran cetak 200×100 cm"
      className="nfb-root relative flex aspect-[3/4] w-full flex-col overflow-hidden"
      style={{ containerType: 'inline-size' }}
    >
      <header className="nfb-head">
        <span className="nfb-kicker">GGS Hair Studio</span>
        <h2 className="nfb-title">
          <span>Family</span>
          <span>Gathering</span>
        </h2>
        <span className="nfb-place">Pangalengan · 2026 — 2027</span>
      </header>

      <figure className="nfb-figure">
        <img
          src={bannerWeb.url}
          alt="Banner Family Gathering GGS Hair Studio Pangalengan 2026–2027: judul 3D kuning-pink, pita Pangalengan, adegan rafting, jeep, paintball, dan fun games"
          width={2400}
          height={1200}
          draggable={false}
          className="nfb-banner"
        />
        <figcaption className="nfb-caption">Desain siap cetak 200 × 100 cm</figcaption>
      </figure>
    </section>
  );
}
