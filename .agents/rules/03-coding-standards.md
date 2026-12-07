# Coding Standards & Engineering Practices

## 1. Bahasa & Lokalisasi
- Seluruh teks antarmuka (UI), pesan error, label tombol, deskripsi role, dan prompt narasi AI wajib menggunakan **Bahasa Indonesia** yang natural, kasual, dan sesuai gaya bahasa anak muda (17–30 tahun).
- Penamaan variabel, fungsi, tipe, dan file kode tetap menggunakan **Bahasa Inggris** standar.

## 2. TypeScript & Modularitas
- Gunakan TypeScript ketat (`strict: true`). **Dilarang** menggunakan tipe `any`.
- Pisahkan logika inti permainan di `src/core/` (TypeScript murni tanpa import React/DOM) agar mudah diuji dan digunakan ulang.
- Konfigurasi skenario game di `src/games/` harus bersifat *data-driven* (konfigurasi role, jumlah minimal pemain, prioritas aksi, aturan seri/tie-break) sehingga menambah skenario baru tidak perlu mengubah kode mesin utama.

## 3. Ketahanan AI & Fallback (Wajib)
- API key Gemini hanya boleh disimpan di environment secrets Supabase Edge Functions (`GEMINI_API_KEY`), **tidak boleh** ada di kode frontend atau `.env` Vite.
- Setiap pemanggilan Gemini API di `supabase/functions/ai-narrator` wajib dibungkus blok `try/catch` dengan batas waktu (*timeout*) yang wajar.
- Jika API gagal, lambat, atau kuota habis, fungsi wajib mengembalikan **narasi statis cadangan (fallback)** dalam Bahasa Indonesia sesuai fase permainan agar alur game tidak pernah macet.

## 4. Penanganan Edge Cases Multiplayer
Pastikan setiap perubahan state mempertimbangkan kondisi berikut:
- **Seri saat Voting (*Tie Vote*):** Terapkan aturan tie-break sesuai konfigurasi room (default MVP: tidak ada pemain yang tereliminasi pada ronde tersebut, lanjut ke fase berikutnya).
- **Pemain Terputus (*Disconnect*):** Tandai status koneksi pemain, namun jangan langsung menghapus pemain dari sesi permainan yang sedang berjalan agar mereka bisa *rejoin*.
- **Aksi Malam Tidak Lengkap:** Jika timer fase malam habis sebelum pemain ber-role khusus memilih target, sistem otomatis menganggap pemain tersebut melewatkan aksinya (*skip*).