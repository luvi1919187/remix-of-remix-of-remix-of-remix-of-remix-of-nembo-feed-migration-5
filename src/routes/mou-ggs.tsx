import { createFileRoute } from '@tanstack/react-router';
import { Download } from 'lucide-react';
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
  return (
    <main className="min-h-screen bg-background px-3 py-5 text-foreground sm:px-6" aria-label="Dokumen MOU GGS">
      <header className="mx-auto mb-5 flex max-w-3xl flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div><h1 className="font-serif text-2xl font-bold">MOU GGS Beauty</h1><p className="mt-1 text-sm text-muted-foreground">Perjanjian kerja · A4 · 4 halaman</p></div>
        <Button asChild><a href="/downloads/mou-ggs-a4.pdf?v=10" download="MOU-GGS-A4.pdf"><Download className="size-4" />Unduh PDF A4</a></Button>
      </header>
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        {[1, 2, 3, 4].map(page => (
          <figure key={page} className="m-0">
            <figcaption className="mb-2 text-sm text-muted-foreground">Halaman {page} dari 4</figcaption>
            <img src={`/mou-ggs/page-${page}.png?v=10`} alt={`MOU GGS halaman ${page}`} width="1985" height="2807" className="block h-auto w-full border border-border" />
          </figure>
        ))}
      </div>
    </main>
  );
}