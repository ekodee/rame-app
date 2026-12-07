# MVP Game Specifications: The Impostor

## 1. Alur Fase Permainan (Game State Machine)
1. `LOBBY` — Pemain masuk via kode room / QR, Host mengatur skenario & persona AI.
2. `ROLE_REVEAL` — Pembagian role rahasia; pemain membuka kartu masing-masing sebelum malam pertama dimulai.
3. `NIGHT` — Pemain ber-role khusus melakukan aksi rahasia di HP masing-masing (diskusi dilarang).
4. `MORNING` — Engine memproses aksi malam; AI Game Master membacakan kejadian malam dan korban (jika ada).
5. `DISCUSSION` — Diskusi tatap muka bebas dengan hitung mundur timer.
6. `VOTING` — Pemain memilih 1 tersangka melalui HP (atau memilih *Skip Vote*).
7. `RESOLUTION` — Sistem mengumumkan hasil voting & eliminasi, lalu memeriksa *Win Condition*:
   - Jika belum ada pemenang -> kembali ke fase `NIGHT` (ronde berikutnya).
   - Jika kondisi menang tercapai -> lanjut ke fase `RESULT`.
8. `RESULT` — Pengumuman tim pemenang, pembukaan seluruh identitas role pemain, dan opsi *Play Again*.

---

## 2. Skenario 1 (Flagship): KOS-KOSAN 404
- **Latar:** Kos-kosan modern di Indonesia yang diteror pencurian dan kejadian misterius tiap malam.
- **Jumlah Pemain:** 5–12 pemain (Ideal: 6–10 pemain).
- **Daftar Role & Prioritas Aksi Malam:**
  1. **Satpam** (`RESIDENT`) — *Prioritas 1 (Perlindungan):* Memilih 1 penghuni setiap malam untuk dijaga. Target yang dijaga tidak bisa dibobol/dieliminasi oleh Maling malam itu.
  2. **Maling** (`CRIMINAL`) — *Prioritas 2 (Serangan):* Memilih 1 penghuni setiap malam untuk ditargetkan/dieliminasi dari permainan.
  3. **Ketua Kos** (`RESIDENT`) — *Prioritas 3 (Investigasi):* Memilih 1 penghuni setiap malam untuk mengecek catatan penghuni dan mengetahui apakah target tergolong `RESIDENT` atau `CRIMINAL`.
  4. **Kaki Tangan** (`CRIMINAL`) — *Pasif Malam:* Mengetahui identitas Maling sejak awal permainan. Bertugas membantu mengalihkan kecurigaan saat diskusi siang.
  5. **Penghuni Kos** (`RESIDENT`) — *Pasif Malam:* Tidak memiliki aksi malam; mengandalkan analisis, alibi, dan voting saat siang.

- **Komposisi Role Default (Berdasarkan Jumlah Pemain):**
  - **5 Pemain:** 1 Maling, 1 Ketua Kos, 1 Satpam, 2 Penghuni Kos.
  - **6–7 Pemain:** 1 Maling, 1 Kaki Tangan, 1 Ketua Kos, 1 Satpam, 2–3 Penghuni Kos.
  - **8–10 Pemain:** 2 Maling, 1 Kaki Tangan, 1 Ketua Kos, 1 Satpam, 3–5 Penghuni Kos.
  - **11–12 Pemain:** 2 Maling, 1 Kaki Tangan, 1 Ketua Kos, 2 Satpam, 5–6 Penghuni Kos.

---

## 3. Skenario 2: WEREWOLF (Klasik)
Menggunakan mesin dan mekanik yang sama dengan *Kos-Kosan 404*, dengan pemetaan tema berikut:
- `Maling` -> **Werewolf** (`CRIMINAL`)
- `Kaki Tangan` -> **Minion** (`CRIMINAL`)
- `Ketua Kos` -> **Seer** (`RESIDENT`)
- `Satpam` -> **Bodyguard** (`RESIDENT`)
- `Penghuni Kos` -> **Villager** (`RESIDENT`)

---

## 4. Kondisi Kemenangan (Win Conditions)
- **Tim Resident Menang:** Seluruh pemain dengan role `Maling` (`Werewolf`) berhasil dieliminasi. *(Catatan: Kaki Tangan/Minion tidak wajib dieliminasi jika Maling utama sudah habis, atau dapat disesuaikan di konfigurasi room).*
- **Tim Criminal Menang:** Jumlah anggota tim `CRIMINAL` yang masih hidup sama dengan atau lebih banyak daripada jumlah anggota tim `RESIDENT` yang masih hidup.

---

## 5. Persona AI Game Master
- **`THE_HOST`:** Serius, misterius, dramatis, membangun ketegangan seperti pembawa acara thriller.
- **`SI_PALING_TAHU`:** Sarkastik, humoris, suka menyindir alibi pemain secara jenaka.
- **`DETEKTIF`:** Analitis, tenang, objektif, fokus pada kronologi dan bukti.
- **`CHAOS`:** Absurd, enerjik, penuh kejutan dengan gaya bahasa tongkrongan yang heboh.