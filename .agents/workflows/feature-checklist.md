# RAME. — Feature Implementation Checklist (Definition of Done)

Setiap kali membangun atau memodifikasi fitur pada RAME., pastikan seluruh poin berikut terpenuhi sebelum melanjutkan ke tahap berikutnya:

> Checklist ini adalah kriteria penyelesaian untuk setiap fitur/perubahan, bukan pelacak progres seluruh MVP. Status implementasi per fase dicatat di `log-development.md`; jangan mencentang kriteria yang belum diverifikasi.

## 1. Bahasa & Konten
- [ ] Seluruh teks antarmuka (UI), label tombol, pesan error, dan template narasi menggunakan **Bahasa Indonesia** yang natural dan sesuai gaya bahasa tongkrongan anak muda (17–30 tahun).
- [ ] Tidak ada fitur chat teks antar pemain di dalam aplikasi (menjaga fokus interaksi tatap muka).

## 2. Keamanan & Arsitektur
- [ ] **Zero Secret Leaks:** Data `role_id`, `team`, dan `secret_intel` tidak pernah dikirim ke tabel publik (`room_players`) atau terekspos di payload Supabase Realtime.
- [ ] **Engine as Source of Truth:** Semua kalkulasi aksi malam, voting, eliminasi, dan kondisi kemenangan dijalankan secara deterministik oleh TypeScript/Edge Functions, bukan oleh AI.
- [ ] **Session Resilience:** `session_token` dan `player_id` tersimpan aman di `localStorage` sehingga refresh browser otomatis memulihkan sesi pemain.
- [ ] **Server-Synced Timer:** Hitung mundur fase mengacu pada timestamp `rooms.phase_ends_at`, bukan timer lokal semata.

## 3. Ketahanan AI Game Master
- [ ] API Key Gemini hanya berada di Supabase Edge Function Secrets (`GEMINI_API_KEY`).
- [ ] Pemanggilan Gemini API memiliki blok `try/catch` dengan **narasi statis cadangan (fallback)** Bahasa Indonesia sehingga game tetap berjalan lancar jika AI error/timeout.

## 4. Antarmuka & Pengalaman Pengguna (UI/UX)
- [ ] Menggunakan palet warna Dark Modern RAME (`bg-rame-bg`, `bg-rame-card`, `text-rame-primary`, dll) sesuai `.agents/rules/02-ui-design-system.md`.
- [ ] Responsif untuk layar smartphone (`360px`–`430px`) dengan area sentuh tombol minimal tinggi `44px`.
- [ ] Kartu role rahasia menggunakan interaksi **Tap & Hold to Reveal** agar tidak mudah diintip teman di sebelahnya.

## 5. Kualitas Kode
- [ ] Strict TypeScript (`no any`) dan lolos pemeriksaan `npx tsc --noEmit` tanpa error.