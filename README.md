# Beresin Creative Studio

Editor konten Instagram untuk tim Beresin. Semua proses desain berjalan di browser dengan HTML, CSS, JavaScript, SVG, dan Canvas. Font, logo, ikon, serta ilustrasi sudah ada di dalam paket. Tidak perlu instalasi, database, API key, atau proses build.

## Coba di laptop

1. Ekstrak seluruh ZIP, lalu buka folder **Beresin Creative Studio**.
2. Klik dua kali **index.html**. Biarkan folder **assets**, **css**, dan **js** berada di sampingnya.
3. Pilih template atau klik logo Beresin di kiri atas untuk mulai dengan halaman kosong.
4. Klik ukuran di atas kanvas. Edit isinya, periksa akun sosial, lalu pilih **Unduh** atau **Salin ke Figma**.

**Unduh sebelum memuat ulang atau menutup tab.** Desain, riwayat perubahan, dan gambar unggahan hanya tersedia selama sesi tab itu. Desain di perangkat lain tidak ikut berubah. Hasil ekspor tidak menyimpan riwayat editor.

## Ganti akun contoh sebelum dibagikan

Akun Instagram dan Threads bawaan adalah contoh. Buka **js/config.js** di editor teks. Ganti nilai `instagram` dan `threads` dengan akun resmi. Setelah diperiksa, ubah `sample: true` menjadi `sample: false` lalu simpan. Isi nilai dengan `''` untuk menyembunyikan satu akun. Perubahan konfigurasi berlaku saat halaman dibuka kembali.

Untuk mengubahnya hanya dalam desain yang sedang dikerjakan, buka **Brand Kit**, isi nama akun, lalu klik **Terapkan ke semua halaman**. Di ponsel, geser bilah alat bagian bawah ke samping untuk menemukan Brand Kit.

## Pasang di GitHub Pages

1. Buat repositori, misalnya **beresin-creative-studio**. Jika menggunakan GitHub Free, pilih repositori publik untuk GitHub Pages.
2. Masuk ke folder hasil ekstraksi. Unggah **isi folder** agar **index.html**, **assets/**, **css/**, **js/**, dan **README.md** langsung terlihat di tingkat teratas repositori. Sertakan **.nojekyll** bila tersedia. Jangan mengunggah berkas ZIP sebagai pengganti isinya.
3. Simpan perubahan di branch **main**. Di repositori, buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**. Pilih **main** dan **/ (root)** lalu klik **Save**. Jika nama branch berbeda, pilih branch yang memuat index.html.
5. Setelah publikasi selesai, buka tautan yang tampil di menu Pages. Uji satu template dan unduh satu JPG sebelum membagikan tautan ke tim.

**Akses situs.** Editor ini tanpa login. Siapa pun yang dapat mengakses situs publik bisa memakai editor dan melihat aset bawaannya. Jangan taruh data pelanggan, kata sandi, token, atau berkas rahasia di repositori. Saat pengguna memilih foto di editor, aplikasi memproses foto tersebut di perangkat dan tidak mengirimkannya ke repositori atau layanan lain.

[Panduan resmi GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Format desain

| Pilihan | Resolusi | Rasio |
| --- | --- | --- |
| Feed Square | 1080 × 1080 px | 1:1 |
| Feed Portrait | 1080 × 1350 px | 4:5 |
| Story / Reels | 1080 × 1920 px | 9:16 |

Story dan Reels menggunakan ukuran yang sama untuk gambar statis, misalnya sampul video. Saat beralih format, periksa lagi posisi foto dan teks yang sudah digeser. Zoom editor hanya mengubah tampilan layar.

## Alur kerja tim

- **Template** memuat 11 desain dan satu kanvas kosong. Memilih template mengganti halaman aktif. Jika ingin menyimpan versi sebelumnya dalam sesi itu, duplikat dulu halamannya.
- **Teks** menyediakan Poppins, DM Sans, dan Nunito. Klik dua kali teks, lalu ubah isinya di panel. Tekan Enter untuk memecah judul panjang menjadi beberapa baris. Di ponsel, ketuk elemen lalu ketuk **Atur**.
- **Elemen** berisi aksen vektor dan ilustrasi. Geser objek di kanvas, tarik titik sudut untuk mengubah ukuran, atau gunakan pegangan putar. Tahan Shift saat memutar untuk kelipatan 15 derajat. Tahan Alt saat menggeser agar objek tidak otomatis menempel ke tengah.
- **Unggah** menerima JPG, PNG, dan WebP hingga 12 MB per file. Pilih maksimal 10 gambar sekaligus. Gambar pertama masuk ke kanvas. Sisanya bisa dipilih lewat panel Unggah. Sisi terpanjang diperkecil hingga 2560 px jika perlu. Gunakan bingkai bulat atau kotak untuk memotong foto.
- **Lapisan** mengatur urutan, visibilitas, dan kunci. Logo dan akun sosial terkunci di awal. Gunakan panel Pengaturan untuk menyembunyikannya atau buka gembok di Lapisan untuk memindahkan posisinya.
- **Latar** menyediakan pola lengkung, titik, gelombang, kotak, dan polos. Atur tingkat opasitas agar teks tetap terbaca.
- **Brand Kit** memuat navy `#0D2742`, kuning `#FFB800`, biru `#0755C6`, dan krem `#FFF2D7`. Putih tersedia sebagai warna netral.
- **Carousel** dapat dibuat lewat tombol nomor halaman di bawah kanvas. Tambahkan atau duplikat halaman hingga 30 halaman per desain. Unduh per halaman. Nama file otomatis diberi nomor jika desain memiliki beberapa halaman.
- **Beranda** menampilkan desain yang masih terbuka pada sesi ini. Gunakan tombol **Panduan** untuk melihat bantuan singkat.

## Unduh dan lanjutkan di Figma

- **JPG** cocok untuk unggahan yang lebih ringan. **PNG** mempertahankan detail gambar tanpa kehilangan kualitas akibat kompresi tambahan.
- Klik **Salin ke Figma**, lalu tempel di kanvas Figma dengan Ctrl+V atau ⌘+V. Jika akses clipboard diblokir atau proses tempel gagal, pilih **Unduh → SVG** dan seret file ke kanvas Figma.
- Huruf Latin diekspor sebagai kurva vektor agar bentuknya tidak bergantung pada font yang terpasang. Selesaikan redaksi di studio terlebih dahulu. Elemen SVG bisa disesuaikan di Figma, sedangkan foto dan ilustrasi 3D tetap berupa gambar raster. Jika gambar tersemat tidak terbaca, masukkan ulang foto sumber atau gunakan PNG untuk mempertahankan tampilan utuh.
- Karakter di luar set font, termasuk beberapa emoji, bisa mengikuti font sistem. Periksa hasil sebelum dipublikasikan.

## Pintasan keyboard

| Tindakan | Windows / Linux | macOS |
| --- | --- | --- |
| Urungkan | Ctrl+Z | ⌘+Z |
| Ulangi | Ctrl+Shift+Z atau Ctrl+Y | ⌘+Shift+Z |
| Duplikat elemen | Ctrl+D | ⌘+D |
| Geser 1 atau 10 px | Panah atau Shift+panah | Panah atau Shift+panah |
| Hapus elemen | Delete atau Backspace | Delete |
| Lepas pilihan | Esc | Esc |

Saat kursor berada di kolom teks, pintasan penyuntingan mengikuti perilaku browser.

## Pemeliharaan

| Lokasi | Fungsi |
| --- | --- |
| index.html, css/studio.css | Halaman utama dan tata letak responsif |
| js/config.js | Konfigurasi akun bawaan |
| js/design.js | Template, palet, ukuran, dan pembuatan SVG |
| js/editor.js | Status sesi, riwayat, manipulasi elemen, dan unggahan |
| js/ui.js, js/app.js | Panel, dialog, dan interaksi |
| js/export.js | Clipboard dan unduhan gambar |
| assets/ | Logo, ilustrasi, ikon, font, dan lisensi |

Ikon antarmuka berasal dari Lucide. Lihat **assets/lucide-LICENSE.txt**. Lisensi font Inter, Poppins, Nunito, dan DM Sans ada di **assets/fonts/**. Pertahankan pemberitahuan lisensi saat mendistribusikan paket.
