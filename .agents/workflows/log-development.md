# RAME. — Development Progress Log

Dokumen ini melacak status pengerjaan setiap fase pembangunan MVP RAME.

## Status Fase Pengembangan

### Phase 1: Foundation & Database Architecture (Sedang Berjalan)
- [x] Setup proyek React + Vite + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`)
- [x] Setup struktur folder proyek & dokumen konteks `.agents/`
- [ ] Konfigurasi tema warna RAME di `src/index.css` & `vite.config.ts`
- [ ] Migrasi SQL Supabase (`rooms`, `room_players`, `player_secrets`, `night_actions`, `votes`) + RLS Policies
- [ ] Definisi Core TypeScript Types (`src/core/types/`) & Konfigurasi Skenario *Kos-Kosan 404* & *Werewolf* (`src/games/the-impostor/`)

### Phase 2: Multiplayer Room & Lobby System
- [ ] Setup Supabase Client (`src/lib/supabase.ts`) & Hook Manajemen Sesi (`src/hooks/useSession.ts`)
- [ ] Halaman `LandingPage` (Play Now / Join Room / Kategori Game)
- [ ] Halaman `CreateRoomPage` & `JoinRoomPage` (tanpa login)
- [ ] Edge Function `create-room` & `join-room`
- [ ] Halaman `LobbyPage` (Realtime Player List, Room Code, QR Code, Pengaturan Skenario & Persona AI oleh Host)

### Phase 3: Core Game Engine & Gameplay Loop
- [ ] Pure TypeScript Game Engine (`src/core/engine/`: distribusi role, resolver aksi malam, kalkulator voting & tie-break, cek win condition)
- [ ] Edge Function `start-game` (pembagian role rahasia ke `player_secrets`)
- [ ] Komponen `SecretRoleCard` (interaksi *Tap & Hold to Reveal*)
- [ ] Edge Function `submit-action` (validasi aksi malam & voting pemain)
- [ ] Edge Function `resolve-phase` (transisi fase `ROLE_REVEAL` -> `NIGHT` -> `MORNING` -> `DISCUSSION` -> `VOTING` -> `RESOLUTION` -> `RESULT`)
- [ ] Komponen Fase Permainan (`ActionPanel`, `DiscussionTimer`, `VotingBoard`, `ResultScreen`)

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