export type ImpostorRoleId = 'maling' | 'kaki_tangan' | 'ketua_kos' | 'satpam' | 'penghuni_kos';

export function getImpostorMinimumPlayers(scenario: string): number {
  return scenario === 'werewolf' ? 5 : 4;
}

export function getImpostorRoleDistribution(playerCount: number): ImpostorRoleId[] {
  if (playerCount === 4) return ['maling', 'satpam', 'penghuni_kos', 'penghuni_kos'];
  if (playerCount <= 5) return ['maling', 'ketua_kos', 'satpam', 'penghuni_kos', 'penghuni_kos'];

  const roles: ImpostorRoleId[] = ['maling', 'kaki_tangan', 'ketua_kos', 'satpam'];
  if (playerCount >= 8) roles.unshift('maling');
  if (playerCount >= 11) roles.push('satpam');

  while (roles.length < playerCount) roles.push('penghuni_kos');
  return roles;
}
