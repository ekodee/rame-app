# RAME. — AI Agent Workspace Guide

Proyek ini adalah **RAME.** ("One Room. Many Games. Unlimited Chaos."), platform multiplayer social party game berbasis web/PWA (React + Vite + Tailwind CSS v4 + Supabase + Gemini API) dengan bahasa utama **Bahasa Indonesia**.

Sebelum menulis atau mengubah kode apa pun, **WAJIB** baca aturan dan konteks di dalam folder `.agents/`:

1. **Aturan Wajib (Rules):**
   - `.agents/rules/01-core-architecture.md` — Arsitektur Game Engine, keamanan `player_secrets` (RLS), sesi tanpa login, dan pembatasan AI Narrator.
   - `.agents/rules/02-ui-design-system.md` — Palet warna Dark Modern (`src/index.css`), aturan mobile-first, dan interaksi kartu rahasia.
   - `.agents/rules/03-coding-standards.md` — Standar TypeScript, modularitas skenario game, dan wajib fallback statis jika Gemini API gagal.

2. **Konteks Produk & Teknis (Context):**
   - `.agents/context/gdd.md` — Game Design Document (GDD) RAME v1.0.
   - `.agents/context/database-schema.md` — Skema tabel PostgreSQL & kebijakan RLS Supabase.
   - `.agents/context/game-scenarios.md` — Spesifikasi role, aksi malam, dan win condition (MVP: *Kos-Kosan 404* & *Werewolf*).

3. **Alur Kerja (Workflows):**
   - `.agents/workflows/feature-checklist.md` — Langkah verifikasi sebelum menyelesaikan setiap task.
   - Wajib menggunakan `import type` saat mengimpor type atau interface (`verbatimModuleSyntax: true`).