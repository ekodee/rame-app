export type GameType = 'the_impostor';

export type ScenarioId = 'kos_kosan_404' | 'werewolf';

export type NarratorPersona =
  | 'THE_HOST'
  | 'SI_PALING_TAHU'
  | 'DETEKTIF'
  | 'CHAOS';

export type RoomStatus = 'LOBBY' | 'PLAYING' | 'FINISHED';

export type GamePhase =
  | 'LOBBY'
  | 'ROLE_REVEAL'
  | 'NIGHT'
  | 'MORNING'
  | 'DISCUSSION'
  | 'VOTING'
  | 'RESOLUTION'
  | 'RESULT';

export type Team = 'RESIDENT' | 'CRIMINAL';

export type RoleId =
  | 'maling'
  | 'kaki_tangan'
  | 'ketua_kos'
  | 'satpam'
  | 'penghuni_kos';

export type NightActionType = 'ATTACK' | 'PROTECT' | 'INVESTIGATE' | 'SKIP';

export interface RoomConfig {
  night_duration_sec: number;
  discussion_duration_sec: number;
  voting_duration_sec: number;
  tie_break_rule: 'NO_ELIMINATION' | 'RANDOM_TIE';
}

export interface Room {
  id: string;
  room_code: string;
  host_player_id: string | null;
  game_type: GameType;
  scenario: ScenarioId;
  narrator_persona: NarratorPersona;
  status: RoomStatus;
  current_phase: GamePhase;
  round_number: number;
  phase_ends_at: string | null;
  public_narrative: string | null;
  last_phase_summary: Record<string, unknown>;
  config: RoomConfig;
  created_at: string;
}

export interface PublicPlayer {
  id: string;
  room_id: string;
  nickname: string;
  is_host: boolean;
  is_alive: boolean;
  is_connected: boolean;
  joined_at: string;
}

export interface SecretIntel {
  teammates?: { id: string; nickname: string; role_id: RoleId }[];
  investigations?: {
    round: number;
    target_id: string;
    target_nickname: string;
    team: Team;
  }[];
}

export interface PlayerSecret {
  player_id: string;
  room_id: string;
  session_token: string;
  role_id: RoleId;
  team: Team;
  secret_intel: SecretIntel;
}

export interface RoleDefinition {
  id: RoleId;
  name: string;
  team: Team;
  description: string;
  abilityDescription: string;
  nightAction: NightActionType | null;
  actionPriority: number; // Angka lebih kecil dieksekusi lebih dulu (misal: Satpam=1, Maling=2, Ketua Kos=3)
  actionPrompt?: string;
}

export interface ScenarioConfig {
  id: ScenarioId;
  title: string;
  subtitle: string;
  setting: string;
  minPlayers: number;
  maxPlayers: number;
  estimatedDuration: string;
  storyBackground: string;
  roles: Record<RoleId, RoleDefinition>;
  getRoleDistribution: (playerCount: number) => RoleId[];
}