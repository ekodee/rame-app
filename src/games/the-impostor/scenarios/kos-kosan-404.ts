import type { RoleId, ScenarioConfig } from '../../../core/types/game';

export const kosKosan404Scenario: ScenarioConfig = {
  id: 'kos_kosan_404',
  title: 'Kos-Kosan 404',
  subtitle: 'Misteri Pencurian di Balik Pintu Kamar',
  setting: 'Kos-kosan Modern Indonesia',
  minPlayers: 5,
  maxPlayers: 12,
  estimatedDuration: '15–30 menit',
  storyBackground:
    'Sebuah kos-kosan terlihat normal seperti biasanya. Namun selama beberapa hari terakhir, barang-barang penghuni raib secara misterius. Ada penghuni yang sering mengendap keluar malam, dan beberapa orang punya alibi yang janggal. Temukan siapa pelakunya sebelum seluruh isi kos dikuras habis.',
  roles: {
    satpam: {
      id: 'satpam',
      name: 'Satpam Kos',
      team: 'RESIDENT',
      description: 'Penjaga keamanan kos yang berpatroli setiap malam.',
      abilityDescription: 'Pilih 1 penghuni setiap malam untuk dijaga agar aman dari incaran Maling.',
      nightAction: 'PROTECT',
      actionPriority: 1,
      actionPrompt: 'Pilih satu kamar penghuni yang ingin kamu jaga malam ini:',
    },
    maling: {
      id: 'maling',
      name: 'Maling',
      team: 'CRIMINAL',
      description: 'Pelaku utama di balik hilangnya barang-barang penghuni kos.',
      abilityDescription: 'Pilih 1 penghuni setiap malam untuk disatroni dan dieliminasi dari permainan.',
      nightAction: 'ATTACK',
      actionPriority: 2,
      actionPrompt: 'Pilih satu target yang akan kamu bobol malam ini:',
    },
    ketua_kos: {
      id: 'ketua_kos',
      name: 'Ketua Kos',
      team: 'RESIDENT',
      description: 'Pemegang kunci cadangan dan catatan penghuni kos.',
      abilityDescription: 'Selidiki 1 penghuni setiap malam untuk mengetahui apakah ia berpihak pada Resident atau Criminal.',
      nightAction: 'INVESTIGATE',
      actionPriority: 3,
      actionPrompt: 'Pilih satu penghuni yang gerak-geriknya ingin kamu selidiki:',
    },
    kaki_tangan: {
      id: 'kaki_tangan',
      name: 'Kaki Tangan',
      team: 'CRIMINAL',
      description: 'Informan dalam yang membantu menutupi jejak Maling.',
      abilityDescription: 'Mengetahui identitas Maling sejak awal permainan. Tugasmu mengalihkan kecurigaan saat diskusi siang.',
      nightAction: null,
      actionPriority: 99,
    },
    penghuni_kos: {
      id: 'penghuni_kos',
      name: 'Penghuni Kos',
      team: 'RESIDENT',
      description: 'Penghuni biasa yang hanya ingin hidup tenang tanpa kehilangan barang.',
      abilityDescription: 'Tidak memiliki aksi malam. Gunakan insting, perhatikan alibi, dan berikan suara tepat saat voting.',
      nightAction: null,
      actionPriority: 99,
    },
  },
  getRoleDistribution(playerCount: number): RoleId[] {
    if (playerCount <= 5) {
      return ['maling', 'ketua_kos', 'satpam', 'penghuni_kos', 'penghuni_kos'];
    }
    if (playerCount <= 7) {
      const base: RoleId[] = ['maling', 'kaki_tangan', 'ketua_kos', 'satpam'];
      while (base.length < playerCount) base.push('penghuni_kos');
      return base;
    }
    if (playerCount <= 10) {
      const base: RoleId[] = ['maling', 'maling', 'kaki_tangan', 'ketua_kos', 'satpam'];
      while (base.length < playerCount) base.push('penghuni_kos');
      return base;
    }
    const base: RoleId[] = ['maling', 'maling', 'kaki_tangan', 'ketua_kos', 'satpam', 'satpam'];
    while (base.length < playerCount) base.push('penghuni_kos');
    return base;
  },
};