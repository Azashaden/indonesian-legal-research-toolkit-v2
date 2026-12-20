# Indonesian Legal Research Toolkit

**Versi 0.2.0 · Browser-based legal research toolkit**

Alat penelitian hukum Indonesia untuk menyusun matriks putusan, membaca teks dokumen PDF, mencari kata kunci, dan membandingkan catatan peneliti pada tingkat pertama, banding, kasasi, atau peninjauan kembali.

Situs: https://azashaden.github.io/indonesian-legal-research-toolkit-v2/

## What's new / Fitur baru

- Ekstraksi teks PDF per halaman menggunakan PDF.js 5.6.205 yang disertakan dalam repositori, termasuk sumber daya CMap dan font.
- Pencarian kata/frasa tanpa membedakan kapitalisasi, jumlah kemunculan per halaman, dan cuplikan hasil.
- Navigasi halaman, pemilihan kutipan, dan penambahan kutipan ke kolom matriks dengan nama berkas serta nomor halaman PDF.
- Ekspor seluruh teks dokumen berformat TXT.
- Progres ekstraksi, pembatalan, dan pesan kesalahan untuk PDF tertutup/kosong/rusak.
- Fitur versi 0.1 tetap tersedia: tambah/edit/hapus putusan, pencarian matriks, CSV, JSON, dan cetak/PDF. Data lama pada origin browser yang sama tetap menggunakan kunci penyimpanan dan format cadangan v1.

## Cara menggunakan

1. Buka aplikasi melalui GitHub Pages atau server lokal HTTP/HTTPS.
2. Di bagian **Baca dokumen PDF**, pilih satu file PDF dan klik **Ekstrak teks**.
3. Baca hasil ekstraksi halaman per halaman atau cari kata/frasa, misalnya "menimbang", "bukti", "kausal", atau "mengadili".
4. Pilih teks pada kotak pembaca (tanpa seleksi, seluruh halaman akan digunakan). Pilih kolom matriks tujuan, lalu klik **Tambahkan kutipan**. Kutipan ditambahkan tanpa menghapus catatan sebelumnya.
5. Masukkan nomor putusan, nama pengadilan, tautan sumber primer, dan analisis kritis sendiri; simpan putusan.
6. Gunakan matriks, ekspor CSV atau buat cadangan JSON. Gunakan **Unduh semua teks (TXT)** jika membutuhkan salinan teks dokumen.
7. Gunakan **Bersihkan dokumen** untuk menghapus teks dari sesi pembaca. Kutipan yang sudah dimasukkan dalam formulir atau disimpan dalam matriks tidak ikut dihapus.

Nomor halaman pada kutipan adalah nomor halaman fisik dalam PDF, yang mungkin berbeda dengan nomor halaman yang tercetak. Verifikasi selalu terhadap dokumen asli sebelum mengutip.

## Update GitHub Pages (tanpa instalasi package)

1. Buka versi 0.1, lalu unduh cadangan JSON sebagai tindakan berjaga-jaga.
2. Ekstrak ZIP versi 0.2 di perangkat Anda.
3. Buka repositori GitHub yang sama, pilih **Add file > Upload files**.
4. Unggah semua file hasil ekstraksi langsung ke root repositori (bukan ZIP dan bukan folder pembungkus). File index.html dan README.md akan diperbarui.
5. Gunakan pesan commit, misalnya `Release v0.2.0: local PDF text extraction and page search`. Commit ke branch yang digunakan GitHub Pages, biasanya main.
6. Biarkan file LICENSE yang telah ada. Jangan mengganti lisensi proyek tanpa keputusan pemilik.
7. Tunggu publikasi selesai, kemudian refresh situs. Bagian "Baca dokumen PDF" dan versi 0.2 akan muncul. Bila versi lama masih tersimpan di cache, muat ulang halaman penuh.

Tidak perlu membuat repositori baru atau mengubah konfigurasi Pages. Seluruh file diproses di browser; tidak ada backend atau kunci API.

## Struktur file

| File | Kegunaan |
|---|---|
| index.html | Tampilan, matriks, dan penyimpanan lokal |
| pdf-reader.mjs | Ekstraksi, pencarian, navigasi, ekspor, dan integrasi kutipan |
| pdf.min.mjs | Pustaka PDF.js |
| pdf.worker.min.mjs | Worker PDF.js |
| pdf-resources.mjs | CMap/font bawaan dalam satu modul agar unggahan GitHub mudah |
| THIRD-PARTY-LICENSES.txt | Lisensi PDF.js dan aset pihak ketiga |
| self-test.mjs | Pengujian ekstraksi PDF sintetis, tanpa instalasi tambahan |
| README.md | Dokumentasi |
| CONTRIBUTING.md | Panduan kontribusi |
| .nojekyll | Menyajikan berkas statis langsung di GitHub Pages (opsional) |

## Pengujian lokal

Agar modul ES dapat dimuat, jangan membuka file HTML dengan URL file://. Untuk pengembangan dengan Python 3:

```sh
python -m http.server 8000
```

Buka http://localhost:8000. Gunakan browser modern.

Jalankan pengujian mesin ekstraksi dengan Node.js 24 atau yang kompatibel:

```sh
node self-test.mjs
```

Pengujian membuat dokumen sintetis tiga halaman dan memeriksa ekstraksi, halaman kosong, progres, pencarian, sumber font/CMap, batas ukuran, serta penolakan PDF tidak valid. Pengujian ini tidak menguji seluruh antarmuka browser atau dokumen pengadilan yang nyata.

## Batasan dan penggunaan bertanggung jawab

- Maksimum per dokumen: 40 MB, 500 halaman, 5 juta karakter teks.
- OCR belum tersedia. PDF hasil scan tanpa lapisan teks dapat menghasilkan halaman kosong. PDF terkunci perlu salinan yang tidak terkunci.
- Ekstraksi teks bukan pembacaan tata letak atau penilaian hukum. Urutan kolom, pemenggalan kata, karakter, tabel, nomor halaman dan isi harus diperiksa ulang. Tidak ada klasifikasi atau kesimpulan hukum otomatis dan tidak ada AI terintegrasi.
- Pilih hanya dokumen yang boleh Anda akses. Hindari data medis personal atau berkas rahasia; jangan memasukkan identitas pasien atau data sensitif ke matriks publik.
- PDF dan teks pembaca disimpan sementara dalam memori tab, bukan database. Putusan yang disimpan ke matriks disimpan di localStorage browser; buat cadangan JSON secara rutin. Menghapus data browser dapat menghilangkan catatan.
- Semua PDF dipilih melalui file input dan dibaca lokal; tidak dikirim ke server aplikasi.
- Repositori ini belum memiliki klaim mengenai jumlah pengguna atau kontribusi. Jangan mencantumkan metrik yang tidak dapat diverifikasi.

## Third-party components

Uses Mozilla PDF.js version 5.6.205 (Apache-2.0), Adobe CMaps, and standard fonts from Foxit and Liberation. The minified modules are redistributed unchanged. Resource bytes are embedded in `pdf-resources.mjs` for simple static hosting. Their license texts are included in `THIRD-PARTY-LICENSES.txt`. Upstream source: https://github.com/mozilla/pdf.js.

Project source licensing is determined by the repository owner's existing LICENSE file; third-party licenses remain applicable independently.

## English summary

An early-stage, browser-based legal research toolkit for Indonesian judicial decisions. Version 0.2 adds local PDF text extraction per physical page, literal keyword search, page references, quote insertion into an editable evidence and judicial-reasoning matrix, and TXT export. No documents are transmitted by the application. Matrix entries require independent verification and critical analysis by the researcher. Scanned PDFs require separate OCR. This tool is not legal advice.
