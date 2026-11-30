import { Download, FileCode2, LoaderCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  GGS_LOYALTY_STAMP,
  STAMP_INK_PRESETS,
  STAMP_SLOTS,
  buildLoyaltyStampSvg,
  type StampInkId,
} from './ggs-loyalty-stamp';
import './GgsLoyaltyStamp.css';

export function GgsLoyaltyStamp() {
  const [inkId, setInkId] = useState<StampInkId>('magenta');
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const activeInk =
    STAMP_INK_PRESETS.find((preset) => preset.id === inkId) ?? STAMP_INK_PRESETS[0]!;

  const svgMarkup = useMemo(
    () => buildLoyaltyStampSvg(activeInk.hex),
    [activeInk.hex],
  );

  const handleDownloadSvg = () => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ggs-stempel-10x-45mm-${activeInk.id}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  const handleDownloadPng = async () => {
    if (isExportingPng) return;
    setIsExportingPng(true);
    setExportError(null);
    try {
      const size = GGS_LOYALTY_STAMP.exportPx;
      const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Gagal merender gambar stempel.'));
        img.src = svgUrl;
      });

      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Kanvas ekspor tidak tersedia.');
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      URL.revokeObjectURL(svgUrl);

      const pngBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Gagal membuat file PNG.'))),
          'image/png',
        );
      });
      const pngUrl = URL.createObjectURL(pngBlob);
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `ggs-stempel-10x-45mm-600dpi-${activeInk.id}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(pngUrl), 15_000);
    } catch {
      setExportError('PNG stempel gagal dibuat. Silakan coba lagi.');
    } finally {
      setIsExportingPng(false);
    }
  };

  return (
    <section className="ggst-root" aria-label="Desain stempel bulat 10 kunjungan">
      <header className="ggst-header">
        <p className="ggst-eyebrow">GGS BEAUTY &amp; GROOMING · STEMPEL PELANGGAN</p>
        <h1 className="ggst-title">Bulatan Stempel 10× Kunjungan (Ø 4,5 cm)</h1>
        <p className="ggst-meta">
          Datang 10× gratis creambath (cewek) · gratis cukur (cowok)
        </p>
      </header>

      <div className="ggst-actions">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={isExportingPng}
          className="ggst-btn ggst-btn--primary"
        >
          {isExportingPng ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="h-4 w-4" aria-hidden="true" />
          )}
          {isExportingPng ? 'Menyiapkan PNG…' : 'Download PNG · 600 DPI (4,5 cm)'}
        </button>
        <button
          type="button"
          onClick={handleDownloadSvg}
          className="ggst-btn ggst-btn--secondary"
        >
          <FileCode2 className="h-4 w-4" aria-hidden="true" />
          Download SVG · 45 mm
        </button>
      </div>

      {exportError && (
        <p className="text-xs font-semibold text-destructive" role="alert">
          {exportError}
        </p>
      )}

      <div className="ggst-inks" role="group" aria-label="Pilih warna tinta stempel">
        {STAMP_INK_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            aria-pressed={preset.id === activeInk.id}
            onClick={() => setInkId(preset.id)}
            className="ggst-ink-btn"
          >
            <span
              className="ggst-ink-dot"
              style={{ backgroundColor: preset.hex }}
              aria-hidden="true"
            />
            {preset.label}
          </button>
        ))}
      </div>

      <div className="ggst-stage">
        <div className="ggst-svg-wrap">
          <svg
            viewBox="0 0 450 450"
            role="img"
            aria-label="Pratinjau stempel bulat 4,5 cm dengan 10 slot stempel pelanggan"
          >
            <defs>
              <path id="ggst-preview-top" d="M 47,225 A 178,178 0 1,1 403,225" />
              <path id="ggst-preview-bottom" d="M 38,225 A 187,187 0 0,0 412,225" />
            </defs>
            <circle cx="225" cy="225" r="219" fill="none" stroke={activeInk.hex} strokeWidth="6" />
            <circle cx="225" cy="225" r="208" fill="none" stroke={activeInk.hex} strokeWidth="2" />
            <circle cx="225" cy="225" r="158" fill="none" stroke={activeInk.hex} strokeWidth="2" />
            <circle
              cx="225"
              cy="225"
              r="152"
              fill="none"
              stroke={activeInk.hex}
              strokeWidth="1.2"
              strokeDasharray="3 3.5"
            />

            <text
              fontFamily="'DM Sans', Arial, sans-serif"
              fontSize="21.5"
              fontWeight="800"
              letterSpacing="2.6"
              fill={activeInk.hex}
            >
              <textPath href="#ggst-preview-top" startOffset="50%" textAnchor="middle">
                ★ {GGS_LOYALTY_STAMP.brand} ★
              </textPath>
            </text>
            <text
              fontFamily="'DM Sans', Arial, sans-serif"
              fontSize="16"
              fontWeight="700"
              letterSpacing="1.6"
              fill={activeInk.hex}
            >
              <textPath href="#ggst-preview-bottom" startOffset="50%" textAnchor="middle">
                {GGS_LOYALTY_STAMP.subtitle}
              </textPath>
            </text>

            <text
              x="225"
              y="122"
              textAnchor="middle"
              fontFamily="'DM Sans', Arial, sans-serif"
              fontSize="19"
              fontWeight="800"
              letterSpacing="2"
              fill={activeInk.hex}
            >
              {GGS_LOYALTY_STAMP.innerHeading}
            </text>
            <line x1="154" y1="133" x2="296" y2="133" stroke={activeInk.hex} strokeWidth="1.6" />

            {STAMP_SLOTS.map(({ number, cx, cy, isReward }) => (
              <g key={number}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="19"
                  fill={isReward ? activeInk.hex : 'none'}
                  stroke={activeInk.hex}
                  strokeWidth="2.4"
                />
                {isReward && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="15"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1.4"
                    strokeDasharray="2.4 2"
                  />
                )}
                <text
                  x={cx}
                  y={cy + 1}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily="'DM Sans', Arial, sans-serif"
                  fontSize="14.5"
                  fontWeight={isReward ? '800' : '700'}
                  fill={isReward ? '#ffffff' : activeInk.hex}
                >
                  {number}
                </text>
              </g>
            ))}

            <line x1="112" y1="252" x2="338" y2="252" stroke={activeInk.hex} strokeWidth="1.8" />
            <text
              x="225"
              y="275"
              textAnchor="middle"
              fontFamily="'DM Sans', Arial, sans-serif"
              fontSize="13.5"
              fontWeight="800"
              letterSpacing="1.4"
              fill={activeInk.hex}
            >
              {GGS_LOYALTY_STAMP.rewardLead}
            </text>
            <text
              x="225"
              y="301"
              textAnchor="middle"
              fontFamily="'DM Sans', Arial, sans-serif"
              fontSize="14.5"
              fontWeight="800"
              letterSpacing="0.4"
              fill={activeInk.hex}
            >
              {GGS_LOYALTY_STAMP.femaleReward}
            </text>
            <text
              x="225"
              y="324"
              textAnchor="middle"
              fontFamily="'DM Sans', Arial, sans-serif"
              fontSize="14.5"
              fontWeight="800"
              letterSpacing="0.4"
              fill={activeInk.hex}
            >
              {GGS_LOYALTY_STAMP.maleReward}
            </text>
            <text
              x="225"
              y="346"
              textAnchor="middle"
              fontFamily="'DM Sans', Arial, sans-serif"
              fontSize="10.5"
              fontWeight="700"
              letterSpacing="1.4"
              fill={activeInk.hex}
            >
              ★ TERIMA KASIH ★
            </text>
          </svg>
        </div>
        <div className="ggst-ruler" aria-label="Ukuran cetak diameter 4,5 sentimeter">
          <span className="ggst-ruler-line" aria-hidden="true" />
          <span>Ø 4,5 cm (45 mm) · {GGS_LOYALTY_STAMP.exportPx}×{GGS_LOYALTY_STAMP.exportPx} px @ 600 DPI</span>
          <span className="ggst-ruler-line" aria-hidden="true" />
        </div>
      </div>

      <p className="ggst-note">
        Pilih <strong>Hitam Master</strong> lalu unduh <strong>SVG (45 mm)</strong> atau{' '}
        <strong>PNG 600 DPI</strong> transparan untuk langsung dikirim ke percetakan stempel flash/karet.
      </p>
    </section>
  );
}