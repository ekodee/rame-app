-- ============================================================================
-- RAME. — Initial Database Schema & Row Level Security (RLS)
-- ============================================================================

-- 1. Helper Function: Ambil session token dari custom HTTP header request
CREATE OR REPLACE FUNCTION public.get_session_token()
RETURNS text
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    current_setting('request.headers', true)::json->>'x-session-token',
    ''
  );
$$;

-- ============================================================================
-- 2. Tabel Utama
-- ============================================================================

-- A. Tabel ROOMS (Status global room & sinkronisasi fase)
CREATE TABLE public.rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code text NOT NULL UNIQUE,
  host_player_id uuid NULL,
  game_type text NOT NULL DEFAULT 'the_impostor',
  scenario text NOT NULL DEFAULT 'kos_kosan_404',
  narrator_persona text NOT NULL DEFAULT 'THE_HOST'
    CHECK (narrator_persona IN ('THE_HOST', 'SI_PALING_TAHU', 'DETEKTIF', 'CHAOS')),
  status text NOT NULL DEFAULT 'LOBBY'
    CHECK (status IN ('LOBBY', 'PLAYING', 'FINISHED')),
  current_phase text NOT NULL DEFAULT 'LOBBY'
    CHECK (current_phase IN (
      'LOBBY', 'ROLE_REVEAL', 'NIGHT', 'MORNING',
      'DISCUSSION', 'VOTING', 'RESOLUTION', 'RESULT'
    )),
  round_number int4 NOT NULL DEFAULT 0,
  phase_ends_at timestamptz NULL,
  public_narrative text NULL,
  last_phase_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  config jsonb NOT NULL DEFAULT '{
    "night_duration_sec": 35,
    "discussion_duration_sec": 180,
    "voting_duration_sec": 45,
    "tie_break_rule": "NO_ELIMINATION"
  }'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_rooms_room_code ON public.rooms (room_code);

-- B. Tabel ROOM_PLAYERS (Hanya data publik pemain — aman untuk Realtime)
CREATE TABLE public.room_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  nickname text NOT NULL,
  is_host boolean NOT NULL DEFAULT false,
  is_alive boolean NOT NULL DEFAULT true,
  is_connected boolean NOT NULL DEFAULT true,
  joined_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT unique_nickname_per_room UNIQUE (room_id, nickname)
);

CREATE INDEX idx_room_players_room_id ON public.room_players (room_id);

-- Tambahkan relasi host_player_id setelah room_players dibuat
ALTER TABLE public.rooms
  ADD CONSTRAINT fk_rooms_host_player
  FOREIGN KEY (host_player_id) REFERENCES public.room_players(id) ON DELETE SET NULL;

-- C. Tabel PLAYER_SECRETS (Identitas & role rahasia — TIDAK di-broadcast)
CREATE TABLE public.player_secrets (
  player_id uuid PRIMARY KEY REFERENCES public.room_players(id) ON DELETE CASCADE,
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  session_token text NOT NULL UNIQUE,
  role_id text NULL,
  team text NULL CHECK (team IN ('RESIDENT', 'CRIMINAL')),
  secret_intel jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_player_secrets_room_id ON public.player_secrets (room_id);
CREATE INDEX idx_player_secrets_token ON public.player_secrets (session_token);

-- D. Tabel NIGHT_ACTIONS (Aksi rahasia fase malam)
CREATE TABLE public.night_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  round_number int4 NOT NULL,
  actor_player_id uuid NOT NULL REFERENCES public.room_players(id) ON DELETE CASCADE,
  action_type text NOT NULL CHECK (action_type IN ('ATTACK', 'PROTECT', 'INVESTIGATE', 'SKIP')),
  target_player_id uuid NULL REFERENCES public.room_players(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT unique_night_action_per_round UNIQUE (room_id, round_number, actor_player_id)
);

CREATE INDEX idx_night_actions_room_round ON public.night_actions (room_id, round_number);

-- E. Tabel VOTES (Suara pemain saat fase voting)
CREATE TABLE public.votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  round_number int4 NOT NULL,
  voter_player_id uuid NOT NULL REFERENCES public.room_players(id) ON DELETE CASCADE,
  target_player_id uuid NULL REFERENCES public.room_players(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT unique_vote_per_round UNIQUE (room_id, round_number, voter_player_id)
);

CREATE INDEX idx_votes_room_round ON public.votes (room_id, round_number);

-- ============================================================================
-- 3. Row Level Security (RLS) Policies
-- ============================================================================

ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_secrets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.night_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;

-- ROOMS: Semua client bisa membaca state room; mutasi hanya via Edge Functions (service_role)
CREATE POLICY "Public read rooms"
  ON public.rooms FOR SELECT
  TO anon, authenticated
  USING (true);

-- ROOM_PLAYERS: Semua client bisa membaca daftar pemain; mutasi hanya via Edge Functions
CREATE POLICY "Public read room_players"
  ON public.room_players FOR SELECT
  TO anon, authenticated
  USING (true);

-- PLAYER_SECRETS:
-- Hanya pemilik session_token yang cocok yang boleh membaca baris miliknya saat game berjalan,
-- ATAU seluruh pemain boleh membaca semua role di room tersebut setelah game berstatus 'FINISHED'.
CREATE POLICY "Read own secret or revealed after game finished"
  ON public.player_secrets FOR SELECT
  TO anon, authenticated
  USING (
    session_token = public.get_session_token()
    OR EXISTS (
      SELECT 1 FROM public.rooms
      WHERE rooms.id = player_secrets.room_id
        AND rooms.status = 'FINISHED'
    )
  );

-- NIGHT_ACTIONS & VOTES:
-- Tidak ada policy untuk anon/authenticated -> akses langsung dari client diblokir 100%.
-- Hanya Supabase Edge Functions (menggunakan service_role key) yang dapat membaca/menulis.

-- ============================================================================
-- 4. Supabase Realtime Publication
-- ============================================================================
-- Pastikan hanya tabel publik yang dikirim lewat Realtime WebSocket
ALTER PUBLICATION supabase_realtime ADD TABLE public.rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE public.room_players;