import type {
  NightActionType,
  PublicPlayer,
  RoleId,
  ScenarioConfig,
  SecretIntel,
  Team,
} from '../types/game';

export interface AssignedRole {
  player_id: string;
  role_id: RoleId;
  team: Team;
  secret_intel: SecretIntel;
}

export interface NightActionInput {
  actor_player_id: string;
  action_type: NightActionType;
  target_player_id: string | null;
}

export interface NightResolutionResult {
  eliminatedPlayerId: string | null;
  protectedPlayerId: string | null;
  attackedPlayerId: string | null;
  wasSaved: boolean;
  investigations: {
    actor_player_id: string;
    target_player_id: string;
    target_nickname: string;
    team: Team;
  }[];
}

export interface VoteInput {
  voter_player_id: string;
  target_player_id: string | null;
}

export interface VoteResolutionResult {
  eliminatedPlayerId: string | null;
  isTie: boolean;
  voteCounts: Record<string, number>;
  skipCount: number;
}

export type WinCheckResult =
  | { hasWinner: false }
  | { hasWinner: true; winningTeam: Team; reason: string };

/**
 * Mengacak array menggunakan algoritma Fisher-Yates (deterministik tanpa bias).
 */
export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Membagikan role rahasia kepada seluruh pemain dan menyusun secret_intel awal.
 */
export function assignRoles(
  players: PublicPlayer[],
  scenario: ScenarioConfig
): AssignedRole[] {
  const distribution = shuffleArray(scenario.getRoleDistribution(players.length));

  const preliminary = players.map((player, index) => {
    const roleId = distribution[index] ?? 'penghuni_kos';
    const roleDef = scenario.roles[roleId];
    return {
      player,
      role_id: roleId,
      team: roleDef.team,
    };
  });

  // Tim Criminal (Maling & Kaki Tangan) saling mengetahui identitas satu sama lain
  const criminals = preliminary
    .filter((item) => item.team === 'CRIMINAL')
    .map((item) => ({
      id: item.player.id,
      nickname: item.player.nickname,
      role_id: item.role_id,
    }));

  return preliminary.map((item) => {
    const secret_intel: SecretIntel = {};
    if (item.team === 'CRIMINAL') {
      secret_intel.teammates = criminals.filter((c) => c.id !== item.player.id);
    }
    return {
      player_id: item.player.id,
      role_id: item.role_id,
      team: item.team,
      secret_intel,
    };
  });
}

/**
 * Memproses seluruh aksi malam sesuai prioritas (Satpam -> Maling -> Ketua Kos).
 */
export function resolveNightActions(
  actions: NightActionInput[],
  players: PublicPlayer[],
  playerSecrets: Record<string, { role_id: RoleId; team: Team }>
): NightResolutionResult {
  const aliveIds = new Set(players.filter((p) => p.is_alive).map((p) => p.id));
  const playerMap = new Map(players.map((p) => [p.id, p]));

  // Prioritas 1: Perlindungan Satpam
  const protectAction = actions.find(
    (a) => a.action_type === 'PROTECT' && a.target_player_id && aliveIds.has(a.target_player_id)
  );
  const protectedPlayerId = protectAction?.target_player_id ?? null;

  // Prioritas 2: Serangan Maling (ambil target terbanyak jika ada lebih dari 1 Maling)
  const attackVotes: Record<string, number> = {};
  for (const a of actions) {
    if (a.action_type === 'ATTACK' && a.target_player_id && aliveIds.has(a.target_player_id)) {
      attackVotes[a.target_player_id] = (attackVotes[a.target_player_id] ?? 0) + 1;
    }
  }

  let attackedPlayerId: string | null = null;
  let maxAttack = 0;
  for (const [targetId, count] of Object.entries(attackVotes)) {
    if (count > maxAttack) {
      maxAttack = count;
      attackedPlayerId = targetId;
    }
  }

  const wasSaved = Boolean(attackedPlayerId && attackedPlayerId === protectedPlayerId);
  const eliminatedPlayerId = attackedPlayerId && !wasSaved ? attackedPlayerId : null;

  // Prioritas 3: Investigasi Ketua Kos
  const investigations: NightResolutionResult['investigations'] = [];
  for (const a of actions) {
    if (a.action_type === 'INVESTIGATE' && a.target_player_id && aliveIds.has(a.target_player_id)) {
      const targetPlayer = playerMap.get(a.target_player_id);
      const targetSecret = playerSecrets[a.target_player_id];
      if (targetPlayer && targetSecret) {
        investigations.push({
          actor_player_id: a.actor_player_id,
          target_player_id: targetPlayer.id,
          target_nickname: targetPlayer.nickname,
          team: targetSecret.team,
        });
      }
    }
  }

  return {
    eliminatedPlayerId,
    protectedPlayerId,
    attackedPlayerId,
    wasSaved,
    investigations,
  };
}

/**
 * Menghitung hasil voting siang dan menerapkan aturan tie-break.
 */
export function resolveVotes(
  votes: VoteInput[],
  tieBreakRule: 'NO_ELIMINATION' | 'RANDOM_TIE' = 'NO_ELIMINATION'
): VoteResolutionResult {
  const voteCounts: Record<string, number> = {};
  let skipCount = 0;

  for (const v of votes) {
    if (!v.target_player_id) {
      skipCount += 1;
    } else {
      voteCounts[v.target_player_id] = (voteCounts[v.target_player_id] ?? 0) + 1;
    }
  }

  let highestCount = 0;
  let topTargets: string[] = [];

  for (const [targetId, count] of Object.entries(voteCounts)) {
    if (count > highestCount) {
      highestCount = count;
      topTargets = [targetId];
    } else if (count === highestCount && count > 0) {
      topTargets.push(targetId);
    }
  }

  // Jika suara skip mendominasi atau menyamai suara tertinggi, tidak ada eliminasi
  if (highestCount === 0 || skipCount >= highestCount) {
    return {
      eliminatedPlayerId: null,
      isTie: skipCount === highestCount && highestCount > 0,
      voteCounts,
      skipCount,
    };
  }

  if (topTargets.length > 1) {
    if (tieBreakRule === 'RANDOM_TIE') {
      const chosen = topTargets[Math.floor(Math.random() * topTargets.length)];
      return { eliminatedPlayerId: chosen, isTie: true, voteCounts, skipCount };
    }
    return { eliminatedPlayerId: null, isTie: true, voteCounts, skipCount };
  }

  return {
    eliminatedPlayerId: topTargets[0],
    isTie: false,
    voteCounts,
    skipCount,
  };
}

/**
 * Memeriksa apakah salah satu tim telah mencapai kondisi kemenangan.
 */
export function checkWinCondition(
  players: PublicPlayer[],
  playerSecrets: Record<string, { role_id: RoleId; team: Team }>
): WinCheckResult {
  const alivePlayers = players.filter((p) => p.is_alive);

  const aliveMalingCount = alivePlayers.filter(
    (p) => playerSecrets[p.id]?.role_id === 'maling'
  ).length;

  // Resident menang jika semua pelaku utama (Maling / Werewolf) berhasil dieliminasi
  if (aliveMalingCount === 0) {
    return {
      hasWinner: true,
      winningTeam: 'RESIDENT',
      reason: 'Seluruh pelaku utama berhasil ditangkap dan dieliminasi!',
    };
  }

  const aliveCriminalCount = alivePlayers.filter(
    (p) => playerSecrets[p.id]?.team === 'CRIMINAL'
  ).length;
  const aliveResidentCount = alivePlayers.filter(
    (p) => playerSecrets[p.id]?.team === 'RESIDENT'
  ).length;

  // Criminal menang jika jumlahnya menyamai atau melebihi Resident yang masih hidup
  if (aliveCriminalCount >= aliveResidentCount) {
    return {
      hasWinner: true,
      winningTeam: 'CRIMINAL',
      reason: 'Kelompok pelaku telah menguasai keadaan dan mengalahkan jumlah penghuni!',
    };
  }

  return { hasWinner: false };
}