# PRD — Career Café

Versi: 1.1
Status: aktif

## 1. Ringkasan

Career Café adalah platform pengembangan karier yang menghubungkan mentee dengan mentor profesional. Pengguna dapat mencari mentor, melihat ketersediaan jadwal, memesan sesi mentoring, memberi feedback, menjelajahi lowongan kerja, mengajukan lamaran, serta bergabung dalam komunitas karier.

## 2. Actor

| Actor | Deskripsi |
|-------|-----------|
| Mentee | Pengguna umum yang mencari mentor dan lowongan |
| Mentor | Pengguna profesional yang menyediakan waktu mentoring |
| Admin | Pengelola platform yang memverifikasi pengajuan mentor dan memantau data |
| Guest | Pengunjung yang hanya melihat data publik |

## 3. Kebutuhan fungsional

- Autentikasi: registrasi, login, logout, sesi persisten.
- Profil: biodata, foto profil, foto cover, relocate.
- Mentor: daftar, pencarian, detail profil, rating, feedback.
- Ketersediaan: mentor mengatur slot waktu; mentee melihat slot kosong.
- Sesi mentoring: pemesanan, persetujuan, penolakan, pembatalan, penyelesaian.
- Lowongan: daftar lowongan, detail lowongan, lamaran dengan CV dan cover letter.
- Pengajuan mentor: form pengajuan, unggah dokumen pendukung, review admin.
- Komunitas: posting karier, edit, hapus.
- Admin: manajemen mentee, sesi, laporan, review pengajuan mentor.

## 4. Kebutuhan nonfungsional

- Keamanan: session cookie `Secure`, `HttpOnly`, `SameSite`; rate limit pada endpoint sensitif; proteksi IDOR pada route admin.
- Robustness: validasi input di boundary API; error response konsisten; fallback UI saat API gagal.
- Maintainability: TypeScript strict, lint bersih, layer service terpisah dari controller, DTO + transaksi DB.
- Operasional: container compose sekali jalan, healthcheck, queue worker, cache Redis dengan TTL dan failover.

## 5. Acceptance Criteria

- [x] **AC-01** Pengguna dapat registrasi dengan email unik dan password minimal 8 karakter yang memuat huruf dan angka.
- [x] **AC-02** Pengguna dapat login dan menerima session cookie yang tersimpan aman (`HttpOnly`, `SameSite=lax`).
- [x] **AC-03** Pengguna yang belum login tidak dapat mengakses endpoint terlindungi (`401`).
- [x] **AC-04** Endpoint admin hanya dapat diakses role admin (`403` untuk non-admin).
- [x] **AC-05** Mentee dapat melihat daftar mentor, detail mentor, rating, dan feedback.
- [x] **AC-06** Mentor dapat mengatur ketersediaan mingguan dan slot turunan dapat dilihat mentee.
- [x] **AC-07** Mentee dapat membuat sesi mentoring pada slot yang tersedia.
- [x] **AC-08** Mentor dapat menyetujui atau menolak sesi yang menunggu persetujuan.
- [x] **AC-09** Mentee dapat memberi feedback dan rating setelah sesi selesai.
- [x] **AC-10** Pengguna dapat melihat daftar lowongan dan detail lowongan.
- [x] **AC-11** Pengguna dapat mengajukan lamaran kerja dengan cover letter dan dokumen CV.
- [x] **AC-12** Pengguna dapat mengajukan diri sebagai mentor lengkap dengan dokumen pendukung.
- [x] **AC-13** Admin dapat menyetujui atau menolak pengajuan mentor beserta alasannya.
- [x] **AC-14** Admin dapat melihat daftar mentee, sesi, dan laporan agregat.
- [x] **AC-15** Pengguna dapat membuat, mengubah, dan menghapus post komunitas miliknya sendiri.
- [x] **AC-16** Halaman 404 dan error 500 menampilkan fallback UI yang jelas, bukan white screen.
- [x] **AC-17** Form menampilkan pesan error dari server dan status pengiriman yang jelas.
- [x] **AC-18** Seluruh response API memakai schema error konsisten dengan `errors` object pada 422.
- [x] **AC-19** Rate limit berlaku pada login, registrasi, apply, dan endpoint upload.
- [x] **AC-20** `docker compose up -d --build` menjalankan seluruh service (postgres, redis, backend, worker, scheduler, frontend) dengan healthcheck.
- [x] **AC-21** Health check backend tersedia di `GET /api/v1/up`.
- [x] **AC-22** Header keamanan (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, CSP, HSTS) dikirim pada response.
- [x] **AC-23** File upload memakai nama acak dan tidak menimpa file pengguna lain.
- [x] **AC-24** Semua model Eloquent punya `$casts` lengkap untuk tipe kolom non-string.
- [x] **AC-25** Cache memakai Redis dengan TTL, prefix per environment, dan fallback bila Redis mati.

## 6. Di luar Lingkup

- Pembayaran dan langganan.
- Integrasi kalender pihak ketiga (Google Calendar).
- Chat real-time.
- Notifikasi email produksi (selaras `MAIL_MAILER=log`).
