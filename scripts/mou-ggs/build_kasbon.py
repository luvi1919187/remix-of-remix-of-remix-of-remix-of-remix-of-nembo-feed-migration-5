"""Builds the printable GGS employee cash-advance (kasbon) form, A4. Usage: python scripts/mou-ggs/build_kasbon.py <out.pdf>"""
import sys
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from ggs_doc import *  # noqa: F401,F403

ROWS, ROW_H, HEAD_H = 6, 21, 24
COLS = [('No.', 28), ('Tanggal Bayar', 110), ('Jumlah Bayar (Rp)', 124), ('Sisa Pinjaman (Rp)', 124), ('Paraf', 101)]
assert abs(sum(w for _, w in COLS) - CW) < 1

c = canvas.Canvas(sys.argv[1], pagesize=A4)
c.setTitle('GGS — Formulir Kasbon Karyawan'); c.setAuthor('GGS Ganteng Geulis Studio')
furniture(c, 'KASBON KARYAWAN', 'Formulir Peminjaman Uang',
          'Paraf Pemilik: ________     Paraf Karyawan: ________', 'No. Kasbon: ________')
y = title(c, TOP, 'FORMULIR KASBON KARYAWAN', 'PEMINJAMAN UANG  •  GGS GANTENG GEULIS STUDIO') - 24
half = CW / 2 - 12
x2 = M + CW / 2 + 12

y = section(c, y, 'Data Karyawan')
info(c, M, y, 'Nama Karyawan', half); info(c, x2, y, 'Jabatan', half); y -= 24
info(c, M, y, 'Cabang', half); info(c, x2, y, 'Tanggal Pengajuan', half); y -= 30

y = section(c, y, 'Pinjaman')
info(c, M, y, 'Jumlah Pinjaman', CW, prefix='Rp'); y -= 24
info(c, M, y, 'Terbilang', CW); y -= 24
info(c, M, y, 'Keperluan', CW); y -= 30

y = section(c, y, 'Cara Pembayaran')
def box(x, label):
    c.setStrokeColor(PINK); c.setLineWidth(.9); c.rect(x, y - 2, 10, 10, fill=0, stroke=1)
    c.setFillColor(INK); c.setFont('Body', 10); c.drawString(x + 16, y, label)
    return x + 16 + pdfmetrics.stringWidth(label, 'Body', 10) + 26
nx = box(M, 'Potong bagi hasil / gaji')
nx = box(nx, 'Bayar tunai')
y -= 24
third = CW / 3 - 10
info(c, M, y, 'Dicicil', third - 26); c.setFillColor(INK); c.setFont('Body', 10); c.drawString(M + third - 22, y, 'kali')
info(c, M + CW / 3 + 5, y, 'Per cicilan', third, prefix='Rp')
info(c, M + 2 * CW / 3 + 10, y, 'Mulai tanggal', third - 0)
y -= 26

# repayment table
top = y
c.setFillColor(PINK); c.roundRect(M, y - HEAD_H, CW, HEAD_H, 4, fill=1, stroke=0); c.rect(M, y - HEAD_H, CW, 6, fill=1, stroke=0)
x = M; c.setFillColor(WHITE); c.setFont('Bold', 8.8)
for label, w in COLS:
    c.drawCentredString(x + w / 2, y - 15.5, label); x += w
y -= HEAD_H
for r in range(ROWS):
    if r % 2:
        c.setFillColor(PALE); c.rect(M, y - ROW_H, CW, ROW_H, fill=1, stroke=0)
    c.setFillColor(MUTED); c.setFont('Body', 8.5); c.drawCentredString(M + COLS[0][1] / 2, y - ROW_H / 2 - 3, str(r + 1))
    y -= ROW_H
bottom = y
c.setStrokeColor(LINE); c.setLineWidth(.6)
for r in range(1, ROWS):
    c.line(M, top - HEAD_H - r * ROW_H, W - M, top - HEAD_H - r * ROW_H)
x = M
for _, w in COLS[:-1]:
    x += w; c.line(x, top - HEAD_H, x, bottom)
c.setStrokeColor(PINK); c.setLineWidth(.9)
c.line(M, bottom, W - M, bottom); c.line(M, top - HEAD_H, M, bottom); c.line(W - M, top - HEAD_H, W - M, bottom)
y = bottom - 18

c.setFillColor(INK); c.setFont('Body', 9.5)
c.drawString(M, y, 'Saya menyatakan telah menerima pinjaman di atas dan bersedia melunasinya sesuai dengan cara')
c.drawString(M, y - 14, 'pembayaran yang disepakati.')
y -= 14 + 28
end = signatures(c, y, ('Menyetujui', 'PEMILIK USAHA'), ('Peminjam', 'KARYAWAN'))
print('lowest y', round(end), '(footer top 52)')
assert end > 62
c.showPage(); c.save()
