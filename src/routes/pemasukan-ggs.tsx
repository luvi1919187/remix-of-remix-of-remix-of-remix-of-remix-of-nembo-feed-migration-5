import { createFileRoute } from '@tanstack/react-router';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/pemasukan-ggs')({
  head: () => ({ meta: [
    { title: 'Daftar Pemasukan GGS — A4 siap cetak' },
    { name: 'description', content: 'Daftar pemasukan harian GGS Ganteng Geulis Studio: layanan, kapster, metode bayar dan jumlah, siap cetak A4.' },
    { property: 'og:title', content: 'Daftar Pemasukan GGS — A4 siap cetak' },
    { property: 'og:description', content: 'Pratinjau dan unduh daftar pemasukan GGS dalam PDF A4.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: PemasukanPage,
});

function PemasukanPage() {
  return (
    <main className="min-h-screen bg-background px-3 py-5 text-foreground sm:px-6" aria-label="Daftar pemasukan GGS">
      <header className="mx-auto mb-5 flex max-w-3xl flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div><h1 className="font-serif text-2xl font-bold">Daftar Pemasukan GGS</h1><p className="mt-1 text-sm text-muted-foreground">Pendapatan harian · A4 · 1 halaman</p></div>
        <Button asChild><a href="/downloads/pemasukan-ggs-a4.pdf?v=10" download="Daftar-Pemasukan-GGS-A4.pdf"><Download className="size-4" />Unduh PDF A4</a></Button>
      </header>
      <div className="mx-auto max-w-3xl">
        <img src="/pemasukan-ggs/page-1.png?v=10" alt="Daftar pemasukan GGS" width="1985" height="2807" fetchPriority="high" className="block h-auto w-full border border-border" />
      </div>
    </main>
  );
}
