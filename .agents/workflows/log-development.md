# RAME. — Development Progress Log

Dokumen ini melacak status pengerjaan setiap fase pembangunan MVP RAME.

## Status Fase Pengembangan

### Phase 1: Foundation & Database Architecture (Selesai)
- [x] Setup proyek React + Vite + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`)
- [x] Setup struktur folder proyek & dokumen konteks `.agents/`
- [x] Konfigurasi tema warna RAME di `src/index.css` & integrasi Tailwind di `vite.config.ts`
- [x] Migrasi SQL Supabase (`rooms`, `room_players`, `player_secrets`, `night_actions`, `votes`) + RLS Policies
- [x] Definisi Core TypeScript Types (`src/core/types/`) & Konfigurasi Skenario *Kos-Kosan 404* & *Werewolf* (`src/games/the-impostor/`)

### Phase 2: Multiplayer Room & Lobby System (Fondasi selesai)
- [x] Setup Supabase Client (`src/lib/supabase.ts`) & Hook Manajemen Sesi (`src/hooks/useSession.ts`)
- [x] Halaman `LandingPage` untuk membuat atau bergabung ke room; kategori game belum tersedia
- [x] Halaman `CreateRoomPage` & `JoinRoomPage` (tanpa login)
- [x] Edge Function `create-room` & `join-room`
- [x] Lobby di `RoomPage`: daftar pemain Realtime, kode room, QR Code, serta skenario dan persona terpilih
- [ ] Verifikasi alur room end-to-end dan lengkapi penanganan kegagalan/rejoin sebelum fase ini dianggap tuntas

### Phase 3: Core Game Engine & Gameplay Loop
- [ ] Pure TypeScript Game Engine (`src/core/engine/`: distribusi role, resolver aksi malam, kalkulator voting & tie-break, cek win condition)
- [ ] Edge Function `start-game` (pembagian role rahasia ke `player_secrets`)
- [ ] Komponen `SecretRoleCard` (interaksi *Tap & Hold to Reveal*)
- [ ] Edge Function `submit-action` (validasi aksi malam & voting pemain)
- [ ] Edge Function `resolve-phase` (transisi fase `ROLE_REVEAL` -> `NIGHT` -> `MORNING` -> `DISCUSSION` -> `VOTING` -> `RESOLUTION` -> `RESULT`)
- [ ] Komponen Fase Permainan (`ActionPanel`, `DiscussionTimer`, `VotingBoard`, `ResultScreen`)
- Catatan: Belum ada implementasi gameplay; tombol mulai di lobby masih berupa placeholder.

### Phase 4: AI Game Master & Audio
- [ ] Edge Function `ai-narrator` (integrasi Gemini API dengan 4 persona: *The Host*, *Si Paling Tahu*, *Detektif*, *Chaos*)
- [ ] Template Narasi Statis Fallback Bahasa Indonesia
- [ ] Komponen `NarratorBox` & integrasi TTS (`window.speechSynthesis` khusus perangkat Host)

### Phase 5: Polish, PWA & Playtesting
- [ ] Konfigurasi `vite-plugin-pwa` (`manifest.json` & ikon aplikasi)
- [ ] Pengujian edge cases (reconnect, seri voting, AI timeout, role leak check)
- [ ] Playtesting bersama 6–10 teman

---

## Catatan Log Sesi
- **2026-12-07:** Inisialisasi proyek `rame-app`, instalasi dependensi utama, dan penyusunan lengkap folder konteks `.agents/`.
- **2026-12-07:** Status dokumentasi diselaraskan dengan implementasi: fondasi Phase 1 tersedia; fondasi pembuatan room, join, dan lobby Phase 2 tersedia; engine gameplay, AI narrator, PWA, serta playtesting belum diimplementasikan.
