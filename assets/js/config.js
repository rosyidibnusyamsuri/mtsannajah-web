/* =========================================================
   PENGATURAN SITUS — ubah di sini, tidak perlu menyentuh kode lain.
   Kolom yang dikosongkan ('') otomatis tidak ditampilkan.
   ========================================================= */
window.PORTAL = {
  nama: 'MTs An-Najah',
  namaLengkap: 'Madrasah Tsanawiyah An-Najah',
  naungan: 'Pesantren Islam Hidayatunnajah',
  lokasi: 'Pebayuran, Kabupaten Bekasi, Jawa Barat',

  // Data kontak (isi yang tersedia)
  alamat: '',          // contoh: 'Jl. ... No. ..., Desa ..., Kec. Pebayuran, Kab. Bekasi'
  telepon: '',         // contoh: '021-xxxxxxx'
  whatsapp: '',        // format internasional tanpa +, contoh: '6281234567890'
  email: '',           // contoh: 'info@mtsannajahpebayuran.my.id'
  instagram: '',       // contoh: 'https://instagram.com/akun'
  youtube: '',         // contoh: 'https://youtube.com/@akun'
  jamLayanan: 'Senin – Sabtu, 07.30 – 15.00 WIB',

  // Teks bagian "Tentang"
  tentang: 'MTs An-Najah adalah jenjang Madrasah Tsanawiyah di bawah naungan Pesantren Islam Hidayatunnajah, Bekasi. ' +
    'Kami mendidik santri dengan memadukan ilmu agama, ilmu umum, dan pembinaan akhlak dalam lingkungan pesantren.',
  ayat: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
  ayatTerjemah: '“Dan katakanlah: Ya Tuhanku, tambahkanlah ilmu kepadaku.” (QS. Thaha: 114)',

  // Alamat API. '/api' = lewat Worker Cloudflare (disarankan).
  api: '/api',

  // Contoh pertanyaan untuk Asisten AI (tombol cepat)
  pertanyaanContoh: [
    'Kapan Ujian Madrasah?',
    'Apa surat edaran terbaru?',
    'Kapan jadwal libur?',
    'Bagaimana jadwal kegiatan bulan ini?'
  ],

  // Daftar kategori (urutan tampil). Harus sama dengan APP.LABELS di Kode.gs.
  labels: ['Surat Edaran', 'Info Kegiatan', 'Pengumuman', 'Prestasi', 'Akademik'],
  labelDeskripsi: {
    'Surat Edaran': 'Edaran resmi madrasah',
    'Info Kegiatan': 'Kegiatan dan dokumentasi',
    'Pengumuman': 'Pemberitahuan penting',
    'Prestasi': 'Capaian santri',
    'Akademik': 'Pembelajaran dan ujian'
  }
};
