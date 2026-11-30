import { Download, FileCode2, LoaderCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  GGS_LOYALTY_STAMP,
  STAMP_INK_PRESETS,
  STAMP_CARDS,
  STAMP_STRIP,
  STAMP_STRIP_SIZES,
  STAMP_SLOTS,
  buildLoyaltyStampSvg,
  buildStampStripSvg,
  stripExportPx,
  type StampInkId,
  type StampStripVariant,
  type StampCardAudience,
} from './ggs-loyalty-stamp';
import './GgsLoyaltyStamp.css';

const mmToCm = (mm: number) => (mm / 10).toFixed(mm % 10 === 0 ? 0 : 1).replace('.', ',');

const STRIP_VARIANTS: readonly { id: StampStripVariant; label: string; note: string }[] = [
  { id: 'plain', label: 'Polos', note: 'Cuma 10 bulatan' },
  { id: 'banded', label: 'Dengan judul', note: 'Ada nama & hadiah di atas' },
];

export function GgsLoyaltyStamp() {
  const [audience, setAudience] = useState<StampCardAudience>('men');
  const [inkId, setInkId] = useState<StampInkId>('navy');
  const [variant, setVariant] = useState<StampStripVariant>('banded');
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const activeInk =
    STAMP_INK_PRESETS.find((preset) => preset.id === inkId) ?? {
      id: 'magenta', label: 'Magenta GGS', hex: '#b81559', note: 'Warna khas GGS',
    };

  const stripSize = STAMP_STRIP_SIZES[variant];
  const card = STAMP_CARDS[audience];
  const stripPx = useMemo(() => stripExportPx(variant), [variant]);

  const stripMarkup = useMemo(
    () => buildStampStripSvg(activeInk.hex, variant, audience),
    [activeInk.hex, variant, audience],
  );

  const circleMarkup = useMemo(
    () => buildLoyaltyStampSvg(activeInk.hex),
    [activeInk.hex],
  );

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 15_000);
  };

  const handleDownloadStripSvg = () => {
    downloadBlob(
      new Blob([stripMarkup], { type: 'image/svg+xml;charset=utf-8' }),
      `ggs-kartu-stempel-${audience === 'men' ? 'cowok' : 'cewek'}-${stripSize.widthMm}x${stripSize.heightMm}mm-${activeInk.id}.svg`,
    );
  };

  const handleDownloadCircleSvg = () => {
    downloadBlob(
      new Blob([circleMarkup], { type: 'image/svg+xml;charset=utf-8' }),
      `ggs-stempel-10x-45mm-${activeInk.id}.svg`,
    );
  };

  const exportPng = async (markup: string, widthPx: number, heightPx: number, filename: string) => {
    const svgBlob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Gagal merender gambar.'));
        img.src = svgUrl;
      });

      const canvas = document.createElement('canvas');
      canvas.width = widthPx;
      canvas.height = heightPx;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Kanvas ekspor tidak tersedia.');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, widthPx, heightPx);
      ctx.drawImage(img, 0, 0, widthPx, heightPx);

      const pngBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Gagal membuat file PNG.'))),
          'image/png',
        );
      });
      downloadBlob(pngBlob, filename);
    } finally {
      URL.revokeObjectURL(svgUrl);
    }
  };

  const handleDownloadStripPng = async () => {
    if (isExportingPng) return;
    setIsExportingPng(true);
    setExportError(null);
    try {
      await exportPng(
        stripMarkup,
        stripPx.width,
        stripPx.height,
        `ggs-kartu-stempel-${audience === 'men' ? 'cowok' : 'cewek'}-${stripSize.widthMm}x${stripSize.heightMm}mm-${STAMP_STRIP.exportDpi}dpi-${activeInk.id}.png`,
      );
    } catch {
      setExportError('PNG kertas panjang gagal dibuat. Silakan coba lagi.');
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleDownloadCirclePng = async () => {
    if (isExportingPng) return;
    setIsExportingPng(true);
    setExportError(null);
    try {
      await exportPng(
        circleMarkup,
        GGS_LOYALTY_STAMP.exportPx,
        GGS_LOYALTY_STAMP.exportPx,
        `ggs-stempel-10x-45mm-600dpi-${activeInk.id}.png`,
      );
    } catch {
      setExportError('PNG stempel gagal dibuat. Silakan coba lagi.');
    } finally {
      setIsExportingPng(false);
    }
  };

  return (
    <section className="ggst-root" aria-label="Kertas panjang berisi 10 bulatan stempel">
      <header className="ggst-header">
        <p className="ggst-eyebrow">KARTU STEMPEL PELANGGAN · {audience === 'men' ? 'KHUSUS COWOK' : 'KHUSUS CEWEK'}</p>
        <h1 className="ggst-title">
          {card.brand} · 10 Bulatan Stempel Ø 4,5 cm
        </h1>
        <p className="ggst-meta">
          Datang 10× {audience === 'men' ? 'gratis cukur' : 'gratis creambath'}
        </p>
      </header>

      <div className="ggst-inks" role="group" aria-label="Pilih kartu pelanggan">
        {(['women', 'men'] as const).map((option) => (
          <Button key={option} variant="unstyled" size="unstyled" className="ggst-ink-btn"
            aria-pressed={audience === option}
            onClick={() => {
              setAudience(option);
              setInkId(option === 'men' ? 'navy' : 'magenta');
              setExportError(null);
            }}>
            {option === 'men' ? 'Cowok' : 'Cewek'}
          </Button>
        ))}
      </div>

      <div className="ggst-size">
        <div className="ggst-size-box">
          <span className="ggst-size-label">Panjang kertas</span>
          <strong className="ggst-size-value">{mmToCm(stripSize.widthMm)} cm</strong>
          <span className="ggst-size-sub">{stripSize.widthMm} mm</span>
        </div>
        <div className="ggst-size-box">
          <span className="ggst-size-label">Tinggi kertas</span>
          <strong className="ggst-size-value">{mmToCm(stripSize.heightMm)} cm</strong>
          <span className="ggst-size-sub">{stripSize.heightMm} mm</span>
        </div>
      </div>

      <div className="ggst-actions">
        <button
          type="button"
          onClick={handleDownloadStripPng}
          disabled={isExportingPng}
          className="ggst-btn ggst-btn--primary"
        >
          {isExportingPng ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="h-4 w-4" aria-hidden="true" />
          )}
          {isExportingPng
            ? 'Menyiapkan PNG…'
            : `Download PNG · ${stripPx.width}×${stripPx.height} px`}
        </button>
        <button
          type="button"
          onClick={handleDownloadStripSvg}
          className="ggst-btn ggst-btn--secondary"
        >
          <FileCode2 className="h-4 w-4" aria-hidden="true" />
          Download SVG · {stripSize.widthMm}×{stripSize.heightMm} mm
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

      <div className="ggst-inks" role="group" aria-label="Pilih model kertas">
        {STRIP_VARIANTS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={option.id === variant}
            onClick={() => setVariant(option.id)}
            className="ggst-ink-btn"
          >
            <span className="ggst-variant-name">{option.label}</span>
            <span className="ggst-variant-note">{option.note}</span>
          </button>
        ))}
      </div>

      <div className="ggst-stage ggst-stage--strip">
        <div
          className="ggst-strip-scroll"
          role="img"
          aria-label={`Pratinjau kertas panjang ${stripSize.widthMm} kali ${stripSize.heightMm} milimeter berisi 10 bulatan stempel diameter 45 milimeter`}
        >
          <div
            className="ggst-strip-svg"
            // The generated print file is shown as-is so the preview equals the download.
            dangerouslySetInnerHTML={{ __html: stripMarkup }}
          />
        </div>
        <div className="ggst-ruler ggst-ruler--strip" aria-label="Ukuran cetak kertas">
          <span className="ggst-ruler-line" aria-hidden="true" />
          <span>
            {stripSize.widthMm} × {stripSize.heightMm} mm · {STAMP_STRIP.exportDpi} DPI ·{' '}
            {STAMP_STRIP.count} bulatan Ø {STAMP_STRIP.diameterMm} mm
          </span>
          <span className="ggst-ruler-line" aria-hidden="true" />
        </div>
      </div>

      <details className="ggst-circle-details">
        <summary className="ggst-circle-summary">
          Satu bulatan stempel Ø 4,5 cm (untuk tukang stempel)
        </summary>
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
            <span>
              Ø 4,5 cm (45 mm) · {GGS_LOYALTY_STAMP.exportPx}×{GGS_LOYALTY_STAMP.exportPx} px @ 600 DPI
            </span>
            <span className="ggst-ruler-line" aria-hidden="true" />
          </div>
        </div>
        <div className="ggst-actions">
          <button
            type="button"
            onClick={handleDownloadCirclePng}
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
            onClick={handleDownloadCircleSvg}
            className="ggst-btn ggst-btn--secondary"
          >
            <FileCode2 className="h-4 w-4" aria-hidden="true" />
            Download SVG · 45 mm
          </button>
        </div>
      </details>

      <p className="ggst-note">
        Kertas {mmToCm(stripSize.widthMm)} × {mmToCm(stripSize.heightMm)} cm memuat{' '}
        {STAMP_STRIP.count} bulatan Ø 4,5 cm berjajar, masing-masing berjarak{' '}
        {STAMP_STRIP.gapMm} mm sebagai garis potong. Pilih <strong>Hitam Master</strong> lalu unduh{' '}
        <strong>SVG ({stripSize.widthMm}×{stripSize.heightMm} mm)</strong> atau{' '}
        <strong>PNG {STAMP_STRIP.exportDpi} DPI</strong> untuk langsung dicetak.
      </p>
    </section>
  );
}
