# RAME. — GAME DESIGN DOCUMENT (GDD)

- **Version:** 1.0
- **Product Type:** Multiplayer Social Party Game Platform
- **Platform:** Web Application / Progressive Web App (PWA)
- **Target Device:** Smartphone, Tablet, Desktop
- **Target Audience:** Friends, young adults (17–30), and social groups
- **Primary Language:** Bahasa Indonesia
- **Visual Direction:** Dark, Modern, Mysterious
- **Core Experience:** Physical Social Interaction + Digital Gameplay + AI Game Master

---

## 1. PRODUCT OVERVIEW
### 1.1 Product Description
RAME adalah platform multiplayer party game berbasis web yang dirancang untuk dimainkan bersama teman-teman dalam satu tempat. Pemain menggunakan smartphone masing-masing untuk bergabung ke dalam permainan, menerima informasi rahasia, melakukan aksi, menjawab tantangan, dan memberikan suara.
Berbeda dari permainan multiplayer online pada umumnya, RAME menggabungkan interaksi digital dengan interaksi fisik secara langsung. Pemain tetap berdiskusi, berdebat, bernegosiasi, menuduh, dan berinteraksi secara tatap muka. Smartphone hanya digunakan sebagai media pendukung permainan.
RAME juga menghadirkan AI Game Master yang bertugas memandu jalannya permainan, membacakan narasi, menciptakan suasana, serta memberikan pengalaman bermain yang lebih dinamis.

### 1.2 Product Vision & Mission
- **Vision:** Menjadi platform party game yang membuat setiap pertemuan bersama teman menjadi lebih interaktif, menyenangkan, penuh kejutan, dan tidak mudah dilupakan.
- **Core Value Proposition:** *One Room. Many Games. Unlimited Chaos.*
  - Mudah dimulai tanpa registrasi wajib.
  - Bisa dimainkan menggunakan smartphone masing-masing.
  - Mendukung berbagai jenis party game.
  - Memiliki narator AI yang interaktif.
  - Dapat dimainkan dalam kelompok kecil maupun besar sesuai mode permainan.

---

## 2. TARGET AUDIENCE & PLAYER COUNT
- **Primary Audience:** Anak muda berusia sekitar 17–30 tahun yang sering berkumpul bersama teman, komunitas, atau rekan kerja (nongkrong di kafe, kumpul di rumah/kos, komunitas, gathering kantor, reuni).
- **Recommended Player Count:**
  - Minimum: 4–5 pemain (tergantung mode).
  - Ideal: 6–10 pemain.
  - Maximum target awal: 12 pemain.

---

## 3. GAME DESIGN PILLARS
1. **Easy to Start:** Pemain dapat memulai permainan melalui browser tanpa mengunduh aplikasi atau membuat akun.
2. **Social First:** Interaksi langsung merupakan bagian utama permainan, bukan sekadar fitur tambahan.
3. **Deception and Surprise:** Memberikan ruang untuk strategi, kebohongan, kerja sama, pengkhianatan, dan kejutan.
4. **AI-Enhanced Experience:** AI digunakan untuk meningkatkan pengalaman bermain, bukan menggantikan mekanisme inti permainan.
5. **Replayability:** Variasi karakter, tema, kejadian, dan strategi agar pemain tertarik bermain kembali.

---

## 4. GAME CATEGORIES (PLATFORM ROADMAP)
1. **THE IMPOSTOR (Social Deduction — PRIORITAS MVP):** Hidden roles, secret actions, investigation, discussion, voting, elimination, deception (Skenario: *Kos-Kosan 404*, *Werewolf*, *Pengkhianat Kantor*, *Penyusup Kampus*).
2. **NO MERCY (Bluffing & Party Challenge):** Bluffing, guessing, challenge cards, social voting, risk and reward.
3. **CASE CLOSED (Mystery & Investigation):** Clue discovery, evidence analysis, suspect interrogation, final accusation.
4. **DOUBLE AGENT (Strategy & Hidden Agenda):** Secret objectives, negotiation, alliance, betrayal, resource management.
5. **CHAOS ROOM (Casual Party Games):** Voting absurd, tebak kepribadian teman, pertanyaan jebakan, mini challenge.

---

## 5. CORE GAMEPLAY EXPERIENCE
### 5.1 General Game Flow
1. Host membuat room -> 2. Pemain bergabung via kode/QR -> 3. Host memilih permainan & konfigurasi -> 4. Sistem memulai permainan -> 5. Pemain menerima informasi rahasia -> 6. Gameplay berlangsung (fase malam/siang) -> 7. AI Game Master memandu permainan -> 8. Sistem memeriksa kondisi kemenangan -> 9. Hasil permainan & seluruh role diumumkan -> 10. Opsi *Play Again*.

### 5.2 Host & Player Rules
- Host bertindak sebagai pengelola room (membuat room, memilih skenario & persona AI, memulai/menjeda/mengakhiri sesi).
- Host dapat ikut bermain sebagai peserta biasa, namun **tidak boleh** melihat role pemain lain atau mengubah hasil permainan secara sepihak.

---

## 6. FLAGSHIP GAME: THE IMPOSTOR (MVP)
### 6.1 Scenario 1: KOS-KOSAN 404
- **Setting:** Modern Indonesian Boarding House (15–30 menit, 5–12 pemain).
- **Latar Cerita:** Sebuah kos-kosan terlihat normal seperti biasanya. Namun selama beberapa hari terakhir, barang-barang penghuni menghilang, ada yang sering keluar malam, dan alibi mulai mencurigakan.
- **Roles:**
  - `Penghuni Kos` (Resident): Berdiskusi dan mencari pelaku saat siang.
  - `Maling` (Criminal): Memilih 1 target untuk dieliminasi setiap malam.
  - `Ketua Kos` (Resident): Mendapatkan informasi investigasi identitas (Resident/Criminal) setiap malam.
  - `Satpam` (Resident): Melindungi 1 pemain dari serangan Maling setiap malam.
  - `Kaki Tangan` (Criminal): Mengetahui identitas Maling dan membantu mengalihkan kecurigaan.

### 6.2 Scenario 2: WEREWOLF
Menggunakan mekanisme yang sama dengan tema klasik (*Werewolf*, *Minion*, *Seer*, *Bodyguard*, *Villager*).

### 6.3 Gameplay Phases
1. **Night:** Semua pemain diam; role khusus mengirim aksi rahasia di HP.
2. **Morning:** Engine memproses aksi malam; AI membacakan narasi hasil kejadian malam.
3. **Discussion:** Diskusi tatap muka langsung dengan batas waktu timer.
4. **Voting:** Pemain memilih tersangka di smartphone; sistem menghitung suara & menerapkan aturan tie-break jika seri.
5. **Resolution:** Mengecek kondisi kemenangan; lanjut ke malam berikutnya atau masuk ke layar **Result**.

### 6.4 Win Conditions
- **Resident Menang:** Seluruh pelaku utama (`Maling` / `Werewolf`) berhasil dieliminasi.
- **Criminal Menang:** Jumlah tim `Criminal` yang masih hidup menyamai atau melebihi jumlah tim `Resident` yang masih hidup.

---

## 7. AI GAME MASTER SYSTEM
### 7.1 Responsibilities & Personas
AI membacakan pembukaan cerita, transisi fase, hasil kejadian malam, hasil voting, dan penutup permainan dengan pilihan kepribadian:
- **THE HOST:** Serius, misterius, dramatis.
- **SI PALING TAHU:** Sarkastik, humoris, suka menyindir alibi pemain.
- **DETEKTIF:** Analitis, tenang, objektif.
- **CHAOS:** Absurd, tidak terduga, enerjik.

### 7.2 AI Restrictions & Fallback
- AI **dilarang** menentukan hasil voting, mengubah role, mengeliminasi pemain secara mandiri, mengungkap identitas rahasia, atau mengarang hasil aksi.
- Jika Gemini API tidak tersedia/error, sistem otomatis beralih ke **narasi statis cadangan** agar permainan tetap berjalan normal.

---

## 8. VISUAL DIRECTION & SCREENS
- **Palette:** Background `#111018`, Surface `#1B1925`, Primary `#8B5CF6`, Secondary `#A78BFA`, Danger `#EF4444`, Success `#22C55E`, Text `#F9FAFB`, Muted `#A1A1AA`.
- **Main Screens:** Landing Page, Create Room, Join Room, Lobby (QR Code & Player List), Secret Role (Tap & Hold), Game Screen (Phase, AI Narrator, Timer, Action Panel), Voting Screen, Result Screen.

---

## 9. MVP SCOPE & OUT OF SCOPE
- **Included in MVP:** Landing, Create/Join Room, QR Code, Lobby, Session tanpa login, Secret Role Distribution, Night/Morning/Discussion/Voting/Resolution loop, AI Narrator + 4 Personas + Static Fallback, Skenario *Kos-Kosan 404* & *Werewolf*, Result Screen, Play Again.
- **Out of Scope (MVP):** User Registration/Login, Public Matchmaking, Global Leaderboard, Friend System, Voice/Text Chat in-app, Custom Game Creator, Paid Subscription.