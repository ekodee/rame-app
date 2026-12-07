# Core Architecture & Security Rules

## 1. Filosofi Utama: Physical Social Interaction First
- **RAME.** adalah platform multiplayer party game tatap muka (*one-room social play*).
- Smartphone hanya digunakan untuk: melihat role rahasia, mengirim aksi malam, memberikan suara (voting), melihat timer fase, dan membaca/mendengarkan narasi AI Game Master.
- **DILARANG** membuat fitur chat teks antar pemain di dalam aplikasi. Diskusi, debat, tuduhan, dan negosiasi wajib terjadi secara langsung di dunia nyata.

## 2. Game Engine vs AI Game Master (Sumber Kebenaran)
- **Game Engine adalah satu-satunya sumber kebenaran (*Single Source of Truth*).** Semua aturan main, pembagian role, prioritas aksi malam, penghitungan suara voting, eliminasi, dan pengecekan kondisi menang (*win condition*) wajib berjalan secara deterministik di TypeScript / Supabase Edge Functions.
- **Batasan Mutlak AI:** AI Game Master (Gemini API) hanya bertugas sebagai narator pembangun suasana. AI **DILARANG** menentukan hasil voting, mengubah role, mengeliminasi pemain secara mandiri, atau mengarang hasil aksi yang tidak sesuai dengan output Game Engine.

## 3. Keamanan Data Rahasia (Zero Secret Leaks)
- Informasi sensitif pemain (`role_id`, `team`, `secret_intel`) **TIDAK BOLEH** disimpan di tabel publik (`room_players`) atau dikirim melalui broadcast Realtime ke seluruh anggota room.
- Pisahkan data publik di tabel `room_players` dan data rahasia di tabel `player_secrets`.
- Terapkan **Row Level Security (RLS)** ketat pada `player_secrets` sehingga pemain hanya bisa membaca baris miliknya sendiri berdasarkan `session_token` yang terverifikasi.
- Validasi seluruh aksi malam, voting, dan perpindahan fase di backend (**Supabase Edge Functions**), bukan di client.

## 4. Autentikasi Sesi Tanpa Login
- Pemain bergabung cukup menggunakan `room_code` (5 karakter alfanumerik kapital) dan `nickname`.
- Saat pemain membuat atau bergabung ke room, sistem menghasilkan `player_id` dan `session_token` acak yang disimpan di `localStorage` browser (`rame_session_<room_code>`).
- Jika pemain me-refresh halaman atau layar HP terkunci, aplikasi otomatis memulihkan sesi tanpa menghilangkan role atau status hidup/mati pemain.

## 5. Sinkronisasi Waktu Berbasis Server
- Jangan mengandalkan timer lokal browser (`setInterval` murni) sebagai penentu habisnya waktu.
- Simpan timestamp target di kolom `rooms.phase_ends_at` (`timestamptz`). Client menghitung mundur selisih waktu sekarang terhadap `phase_ends_at`.