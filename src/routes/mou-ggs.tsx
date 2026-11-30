import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/mou-ggs')({
  head: () => ({ meta: [
    { title: 'MOU GGS Beauty — Perjanjian Kerja A4' },
    { name: 'description', content: 'Dokumen perjanjian kerja GGS Ganteng Geulis Studio, empat halaman A4 dengan kolom identitas kosong.' },
    { property: 'og:title', content: 'MOU GGS Beauty — Perjanjian Kerja A4' },
    { property: 'og:description', content: 'Pratinjau dan unduh perjanjian kerja GGS Beauty dalam PDF A4.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: MouPage,
});

function MouPage() {
  const [page, setPage] = useState(1);
  return (
    <main className="min-h-screen bg-background px-3 py-5 text-foreground sm:px-6" aria-label="Dokumen MOU GGS">
      <header className="mx-auto mb-5 flex max-w-3xl flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div><h1 className="font-serif text-2xl font-bold">MOU GGS Beauty</h1><p className="mt-1 text-sm text-muted-foreground">Perjanjian kerja · A4 · 4 halaman</p></div>
        <Button asChild><a href="/downloads/mou-ggs-a4.pdf" download="MOU-GGS-A4.pdf"><Download className="size-4" />Unduh PDF A4</a></Button>
      </header>
      <nav className="mx-auto mb-4 flex max-w-3xl items-center justify-center gap-4" aria-label="Pilih halaman MOU">
        <Button size="icon" variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)} aria-label="Halaman sebelumnya" title="Halaman sebelumnya"><ChevronLeft className="size-4" /></Button>
        <span className="min-w-28 text-center text-sm" aria-live="polite">Halaman {page} dari 4</span>
        <Button size="icon" variant="outline" disabled={page === 4} onClick={() => setPage(p => p + 1)} aria-label="Halaman berikutnya" title="Halaman berikutnya"><ChevronRight className="size-4" /></Button>
      </nav>
      <img src={`/mou-ggs/page-${page}.png`} alt={`MOU GGS halaman ${page}`} width="707" height="1000" className="mx-auto block h-auto w-full max-w-3xl border border-border" />
    </main>
  );
}