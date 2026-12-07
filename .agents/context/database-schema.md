# RAME. — Supabase Database Schema & RLS Blueprint

## 1. Tujuan Arsitektur Database
- Menyimpan state permainan multiplayer secara realtime (`rooms`, `room_players`).
- Melindungi data rahasia pemain (`player_secrets`) dengan pemisahan tabel dan **Row Level Security (RLS)** ketat agar role tidak bocor melalui payload Supabase Realtime maupun network inspection.
- Mendukung sesi tanpa login menggunakan `session_token` yang disimpan di `localStorage` client.

---

## 2. Daftar Tabel Utama

### A. `rooms`
Menyimpan status global satu sesi permainan. Tabel ini di-broadcast melalui **Supabase Realtime**.
- `id`: `uuid` (Primary Key, default `gen_random_uuid()`)
- `room_code`: `text` (Unique, Not Null — 5 karakter alfanumerik kapital, misal `RAME4`)
- `host_player_id`: `uuid` (Nullable saat inisialisasi awal sebelum player host dibuat)
- `game_type`: `text` (Not Null, default `'the_impostor'`)
- `scenario`: `text` (Not Null, default `'kos_kosan_404'`)
- `narrator_persona`: `text` (Not Null, default `'THE_HOST'` — `'THE_HOST' | 'SI_PALING_TAHU' | 'DETEKTIF' | 'CHAOS'`)
- `status`: `text` (Not Null, default `'LOBBY'` — `'LOBBY' | 'PLAYING' | 'FINISHED'`)
- `current_phase`: `text` (Not Null, default `'LOBBY'` — `'LOBBY' | 'ROLE_REVEAL' | 'NIGHT' | 'MORNING' | 'DISCUSSION' | 'VOTING' | 'RESOLUTION' | 'RESULT'`)
- `round_number`: `int4` (Not Null, default `0`)
- `phase_ends_at`: `timestamptz` (Nullable — acuan sinkronisasi timer client)
- `public_narrative`: `text` (Nullable — narasi terbaru dari AI Game Master atau fallback statis)
- `last_phase_summary`: `jsonb` (Default `'{}'::jsonb` — ringkasan peristiwa publik fase terakhir, misal korban malam atau pemain tereliminasi)
- `config`: `jsonb` (Not Null, default `'{}'::jsonb` — durasi timer tiap fase, distribusi role, aturan tie-break)
- `created_at`: `timestamptz` (Not Null, default `now()`)

### B. `room_players`
Menyimpan daftar pemain yang bergabung ke dalam room. **Hanya berisi data publik** dan di-broadcast melalui **Supabase Realtime**.
- `id`: `uuid` (Primary Key, default `gen_random_uuid()`)
- `room_id`: `uuid` (Not Null, Foreign Key -> `rooms.id` ON DELETE CASCADE)
- `nickname`: `text` (Not Null)
- `is_host`: `boolean` (Not Null, default `false`)
- `is_alive`: `boolean` (Not Null, default `true`)
- `is_connected`: `boolean` (Not Null, default `true`)
- `joined_at`: `timestamptz` (Not Null, default `now()`)

### C. `player_secrets`
Menyimpan identitas rahasia setiap pemain. **TIDAK BOLEH** dibuka untuk publik dan tidak boleh di-broadcast ke pemain lain.
- `player_id`: `uuid` (Primary Key, Foreign Key -> `room_players.id` ON DELETE CASCADE)
- `room_id`: `uuid` (Not Null, Foreign Key -> `rooms.id` ON DELETE CASCADE)
- `session_token`: `text` (Unique, Not Null — token rahasia yang disimpan di `localStorage` pemain)
- `role_id`: `text` (Not Null — `'maling' | 'kaki_tangan' | 'ketua_kos' | 'satpam' | 'penghuni_kos'`)
- `team`: `text` (Not Null — `'RESIDENT' | 'CRIMINAL'`)
- `secret_intel`: `jsonb` (Not Null, default `'{}'::jsonb` — hasil investigasi Ketua Kos atau daftar rekan Criminal untuk Maling & Kaki Tangan)

### D. `night_actions`
Menyimpan aksi rahasia pemain selama fase `NIGHT`. Hanya ditulis lewat Edge Function `submit-action`.
- `id`: `uuid` (Primary Key, default `gen_random_uuid()`)
- `room_id`: `uuid` (Not Null, Foreign Key -> `rooms.id` ON DELETE CASCADE)
- `round_number`: `int4` (Not Null)
- `actor_player_id`: `uuid` (Not Null, Foreign Key -> `room_players.id` ON DELETE CASCADE)
- `action_type`: `text` (Not Null — `'ATTACK' | 'PROTECT' | 'INVESTIGATE' | 'SKIP'`)
- `target_player_id`: `uuid` (Nullable, Foreign Key -> `room_players.id` ON DELETE CASCADE)
- `created_at`: `timestamptz` (Not Null, default `now()`)
- *Constraint:* `UNIQUE (room_id, round_number, actor_player_id)` (1 aksi per pemain per malam).

### E. `votes`
Menyimpan pilihan voting pemain selama fase `VOTING`. Hanya ditulis lewat Edge Function `submit-action`.
- `id`: `uuid` (Primary Key, default `gen_random_uuid()`)
- `room_id`: `uuid` (Not Null, Foreign Key -> `rooms.id` ON DELETE CASCADE)
- `round_number`: `int4` (Not Null)
- `voter_player_id`: `uuid` (Not Null, Foreign Key -> `room_players.id` ON DELETE CASCADE)
- `target_player_id`: `uuid` (Nullable, Foreign Key -> `room_players.id` ON DELETE CASCADE — `NULL` berarti *Skip Vote*)
- `created_at`: `timestamptz` (Not Null, default `now()`)
- *Constraint:* `UNIQUE (room_id, round_number, voter_player_id)` (1 suara per pemain per ronde).

---

## 3. Kebijakan Keamanan (Row Level Security / RLS)
1. **Aktifkan RLS (`ENABLE ROW LEVEL SECURITY`) di semua tabel.**
2. **`rooms` & `room_players`:**
   - `SELECT`: Diizinkan untuk role `anon` (agar pemain bisa memuat data room dan daftar pemain di lobby/game).
   - `INSERT / UPDATE / DELETE`: Diblokir dari akses langsung client; mutasi state game dilakukan melalui **Supabase Edge Functions** menggunakan `SUPABASE_SERVICE_ROLE_KEY`.
3. **`player_secrets`:**
   - `SELECT`: Hanya diizinkan jika header request `x-session-token` cocok dengan kolom `session_token` (`session_token = current_setting('request.headers', true)::json->>'x-session-token'`), ATAU ketika `rooms.status = 'FINISHED'` (saat pengungkapan identitas di akhir permainan).
   - `INSERT / UPDATE / DELETE`: Hanya melalui Edge Functions (`service_role`).
4. **`night_actions` & `votes`:**
   - `SELECT / INSERT / UPDATE / DELETE` langsung dari client diblokir sepenuhnya. Seluruh pengiriman dan penghitungan diproses aman di Edge Functions.

---

## 4. Publikasi Supabase Realtime
Aktifkan publikasi `supabase_realtime` **HANYA** untuk tabel:
- `rooms`
- `room_players`