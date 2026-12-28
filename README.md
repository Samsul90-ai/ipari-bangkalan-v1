# MyIpari (`@iparibangkalan`)

Portal Digital resmi **PD IPARI Kabupaten Bangkalan** (Kementerian Agama Kab. Bangkalan) yang dirancang sebagai aplikasi web & PWA bergaya media sosial — ringan, responsif untuk HP maupun desktop, dan terhubung langsung dengan database Google Sheets.

---

## ✨ Fitur Utama

- **Tampilan Sosial & Mode Gelap/Terang:** Layout 1 kolom yang seragam di ponsel dan desktop dengan dukungan *Light/Dark Mode*.
- **Stories Penyuluh (Auto-Loop):** Bar profil penyuluh di bagian atas dengan animasi geser otomatis, foto lokal `.webp`, dan modal profil ala media sosial.
- **Pemutar Audio Resmi IPARI:** Widget pemutar lagu bergaya Spotify (*Lagu IPARI*, *Mars Kementerian Agama*, *Indonesia Raya*) lengkap dengan fitur unduh MP3.
- **Layanan & Transparansi Real-Time:**
  - **Jadwal Binrohtal** (Rutan & Polres Bangkalan) beserta pencarian petugas/tanggal.
  - **Rekap Iuran 2027** (status centang bulanan Januari–Desember per anggota).
  - **Buku Kas Keuangan** (rekap pemasukan, pengeluaran, dan saldo berjalan otomatis).
- **Agenda Kegiatan:** Kalender mingguan dan daftar jadwal rapat, rakor, serta kegiatan rutin.
- **Al-Qur'an Digital:** Tampilan per Surat & per Juz, mode lengkap/Arab saja, pengaturan ukuran huruf, salin ayat, serta audio murottal (5 Qari) via API eQuran.id.
- **Direktori Penyuluh & Teman Saya:** Pencarian penyuluh dengan filter *Struktur & Bidang*, *Per Kecamatan (KUA)*, *Abjad*, serta fitur simpan *Teman Saya* & *Bookmark*.
- **PWA & Siap Android (TWA):** Dapat langsung di-install ke layar utama Android/iOS melalui browser (`manifest.json` & `sw.js`) maupun dikemas ke APK Android.

---

## 📁 Struktur Proyek

```text
ipari-bangkalan-v1/
├── index.html                  # Kerangka utama aplikasi & navigasi bawah
├── manifest.json               # Konfigurasi PWA (nama: MyIpari, ikon, mode standalone)
├── sw.js                       # Service Worker (cache offline & pembaruan aset)
├── vercel.json                 # Konfigurasi HTTP security headers (CSP, XSS, Frame)
├── My-Ipari.png                # Logo aplikasi & ikon PWA
├── Maskot-Ipari.png            # Maskot pada kartu sambutan beranda
├── alquran.jpg                 # Cover kartu galeri Al-Qur'an
├── kegiatan.jpg                # Cover kartu galeri Agenda Kegiatan
├── kua.jpg                     # Cover kartu galeri Tempat Tugas (KUA)
├── pengurus.jpg                # Cover kartu galeri Pengurus & Bidang
├── surat.jpg                   # Cover kartu galeri Modul Surat
├── unduhan.jpg                 # Cover kartu galeri Pusat Unduhan
├── lagu-ipari.mp3              # Audio Lagu IPARI
├── lagu-kemenag.mp3            # Audio Mars Kementerian Agama
├── indonesia-raya.mp3          # Audio Indonesia Raya
├── css/
│   └── style.css               # Seluruh styling tema, kartu, modal, & animasi
├── js/
│   ├── app.js                  # Logika utama aplikasi, fetch GAS, feed, & modal
│   └── quran.js                # Modul Al-Qur'an Digital & pemutar audio murottal
├── foto/
│   └── {ID_ANGGOTA}.webp       # Foto profil penyuluh berdasarkan ID (mis. IPARI-BKL-001.webp)
└── .well-known/                # (Opsional) assetlinks.json untuk verifikasi APK Android TWA
```

---

## 🗄️ Arsitektur Backend (Google Sheets + Apps Script)

Data aplikasi dikelola melalui **Google Sheets** dan disajikan sebagai JSON API menggunakan **Google Apps Script** (`Config.gs` & `Router.gs`):

- **Tab Database:** `Anggota`, `Pengurus`, `Struktur_Bidang`, `KUA_Kecamatan`, `Jadwal_Kegiatan`, `Profil`, `Unduhan`, `Kas_Keuangan`, `Jadwal_Rutin`, dan `Iuran_Bulanan`.
- **Keamanan Backend:** File `Config.gs` (yang berisi `SHEET_ID` dan `PIN_ADMIN`) serta `Router.gs` disimpan secara privat di editor Google Apps Script dan **tidak** diunggah ke repositori GitHub publik.

---

## 🔄 Alur Pembaruan

- **Update Data (Anggota, Kas, Iuran, Jadwal, Agenda):** cukup edit langsung di Google Sheets, lalu tekan tombol **Refresh** di kanan atas aplikasi.
- **Update Tampilan / Fitur:** edit file terkait di GitHub (`css/style.css`, `js/app.js`, atau `js/quran.js`), naikkan versi `?v=` di `index.html` serta `CACHE_NAME` di `sw.js`, lalu **Vercel** akan men-deploy otomatis.

---

## 👥 Kredit

Dikembangkan oleh **TIM-IT MyIPARI Kemenag Bangkalan**  
**PD IPARI Kabupaten Bangkalan** — Jl. Sukarno Hatta 9-a Mlajah, Bangkalan 69116
