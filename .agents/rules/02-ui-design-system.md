# UI & Visual Design System

## 1. Arah Visual & Tema
- **Gaya:** Dark Modern Gaming Interface — misterius, kontras tinggi, elegan, dan nyaman dibaca di ruangan redup (kafe, kosan, ruang kumpul).
- **Konfigurasi Styling:** Menggunakan **Tailwind CSS v4** melalui plugin `@tailwindcss/vite` dengan token warna kustom di `src/index.css` (`@theme`). Jangan membuat file `tailwind.config.js` lama.

## 2. Palet Warna Wajib (Token Tailwind)
Gunakan token warna berikut secara konsisten di seluruh komponen:
- `bg-rame-bg` (`#111018`) — Latar belakang utama halaman.
- `bg-rame-card` (`#1B1925`) — Latar belakang kartu, modal, dan panel kontainer.
- `text-rame-primary` / `bg-rame-primary` (`#8B5CF6`) — Aksen utama (tombol aksi utama, highlight aktif).
- `text-rame-secondary` / `bg-rame-secondary` (`#A78BFA`) — Aksen pendukung, badge, dan glow halus.
- `text-rame-danger` / `bg-rame-danger` (`#EF4444`) — Peringatan, eliminasi, dan indikator tim Criminal/Impostor.
- `text-rame-success` / `bg-rame-success` (`#22C55E`) — Status aman, pemain aktif, dan indikator tim Resident.
- `text-rame-text` (`#F9FAFB`) — Teks utama.
- `text-rame-muted` (`#A1A1AA`) — Teks sekunder, label, dan deskripsi tambahan.

## 3. Prinsip Antarmuka Mobile-First
- Rancang tampilan dengan fokus utama layar smartphone (`360px`–`430px`), namun tetap rapi di tablet dan desktop.
- Ukuran target sentuh (*touch target*) untuk semua tombol interaktif minimal tinggi `44px` (`min-h-[44px]`).
- Gunakan sudut membulat modern (`rounded-2xl` untuk kartu utama, `rounded-xl` untuk tombol/input) dan garis tepi tipis (`border border-white/10`).

## 4. Interaksi Khusus Party Game
- **Kartu Role Rahasia (`SecretRoleCard`):** Informasi peran dan tim wajib tertutup secara default. Pemain harus menekan dan menahan tombol/kartu (*Tap & Hold to Reveal*) untuk melihat identitasnya agar tidak tidak sengaja terlihat oleh teman di sebelahnya.
- **Layar Narator (`NarratorBox`):** Tampilkan narasi AI dengan tipografi yang jelas, efek kemunculan teks yang halus, serta tombol kontrol suara (Play/Mute TTS) yang mudah diakses terutama oleh Host.