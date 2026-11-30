import { useState } from 'react';
import { ChevronLeft, ChevronRight, Download, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

const pdfUrl = '/nempo-feed/downloads/mou-ggs-perjanjian-kerja-a4.pdf';

export function GgsMou() {
  const [page, setPage] = useState(1);
  return (
    <section className="w-full max-w-4xl px-3 pb-8 text-foreground" aria-label="MOU GGS">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md bg-background p-4">
        <div>
          <h1 className="text-xl font-bold">MOU GGS</h1>
          <p className="text-sm text-muted-foreground">Perjanjian kerja · A4 · 4 halaman</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild><a href={pdfUrl} download="MOU-GGS-Perjanjian-Kerja-A4.pdf"><Download className="size-4" />Unduh PDF A4</a></Button>
          <Button asChild variant="outline" size="icon"><a href={pdfUrl} target="_blank" rel="noreferrer" aria-label="Buka PDF" title="Buka PDF"><ExternalLink className="size-4" /></a></Button>
        </div>
      </div>
      <div className="mb-3 flex items-center justify-center gap-3 rounded-md bg-background p-2" aria-label="Pilih halaman MOU">
        <Button variant="outline" size="icon" disabled={page === 1} onClick={() => setPage((p) => p - 1)} aria-label="Halaman sebelumnya" title="Halaman sebelumnya"><ChevronLeft className="size-4" /></Button>
        <span className="min-w-28 text-center text-sm font-medium" aria-live="polite">Halaman {page} dari 4</span>
        <Button variant="outline" size="icon" disabled={page === 4} onClick={() => setPage((p) => p + 1)} aria-label="Halaman berikutnya" title="Halaman berikutnya"><ChevronRight className="size-4" /></Button>
      </div>
      <img src={`/nempo-feed/assets/mou/page-${page}.png`} alt={`MOU GGS halaman ${page} dari 4`} width={910} height={1287} className="block h-auto w-full border border-border" />
    </section>
  );
}