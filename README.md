# Indonesian Legal Research Toolkit

Alat berbasis web untuk membuat dan membandingkan matriks putusan pengadilan Indonesia. Proyek awal ini terinspirasi oleh kebutuhan penelitian hukum, terutama pembuktian perdata, penalaran hakim, hubungan kausal, dan sengketa medis.

## Fitur (v0.1)

- Mencatat identitas putusan, sumber dan halaman, isu hukum, bukti, hubungan kausal, pertimbangan hakim, amar, serta analisis kritis peneliti.
- Membandingkan catatan beberapa putusan dalam tabel.
- Menambah, mengedit, menghapus, dan mencari catatan.
- Ekspor hasil pencarian ke CSV; cadangan lengkap dan impor melalui JSON.
- Cetak atau simpan PDF melalui dialog cetak browser.
- Penyimpanan lokal pada browser; tidak membutuhkan akun, layanan server, atau API.
- Dua contoh sintetis untuk mencoba aplikasi. Contoh tersebut bukan putusan pengadilan nyata.

## Menjalankan aplikasi

Buka `index.html` pada browser modern, atau jalankan pada GitHub Pages. Tidak dibutuhkan instalasi paket.

## Publikasi melalui GitHub Pages

1. Buat repositori GitHub baru bernama `indonesian-legal-research-toolkit`. Pilih Public.
2. Jika setuju menerbitkan kode dengan lisensi MIT, pilih MIT License saat membuat repositori. Gunakan identitas pemilik yang sesuai.
3. Unggah `index.html` dan `README.md` dari paket ini ke root repositori melalui Add file > Upload files. Jika README sudah ada, ganti atau edit file yang sudah ada.
4. Commit perubahan.
5. Buka Settings > Pages, pilih Deploy from a branch, branch main, folder /(root), lalu Save.
6. Tunggu URL situs muncul. Publikasi dapat membutuhkan waktu; halaman Settings > Pages akan memperlihatkan statusnya.

Dokumentasi: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## English summary

An early-stage, browser-based legal research matrix for Indonesian court decisions. Researchers manually organize legal issues, evidence and burden of proof, causation, judicial reasoning, outcomes, source references, and independent critical analysis. Includes search, comparison, CSV export, JSON backup/restore, and printing. It does not automatically analyze decisions or determine legal outcomes.

## Limitations and responsible use / Batasan

- Entry is manual: no PDF extraction, OCR, AI analysis, or statutory database is included.
- Browser storage can be lost, for example when clearing site data; make JSON backups.
- This project does not include anyone's thesis or real court decision files. Do not upload confidential documents or personal medical information.
- Verify all legal sources yourself. Not legal advice.
- This is a starter project, not evidence of established adoption. Do not claim user or contributor metrics unless independently verified.
- The repository owner should review the code, document changes, and select a license before making it public.

## Kontribusi

Usulan yang paling berguna: peningkatan aksesibilitas, validasi referensi sumber, ekstraksi PDF lokal, dan format ekspor lain. Laporkan masalah dengan data contoh sintetis, bukan dokumen sensitif.
