import { getImpostorMinimumPlayers } from '../../../../supabase/functions/_shared/the-impostor.ts';
import type { ScenarioConfig } from '../../../core/types/game';
import { kosKosan404Scenario } from './kos-kosan-404';

export const werewolfScenario: ScenarioConfig = {
  ...kosKosan404Scenario,
  id: 'werewolf',
  minPlayers: getImpostorMinimumPlayers('werewolf'),
  title: 'Werewolf Klasik',
  subtitle: 'Teror Malam di Desa Terpencil',
  setting: 'Desa Pegunungan Berkabus',
  storyBackground:
    'Kabut tebal menyelimuti desa setiap matahari terbenam. Di antara warga yang tampak ramah di siang hari, bersembunyi manusia serigala yang mengincar nyawa warga tiap malam. Temukan mereka sebelum desa ini musnah.',
  roles: {
    satpam: {
      ...kosKosan404Scenario.roles.satpam,
      name: 'Bodyguard',
      description: 'Pelindung desa yang berjaga di depan rumah warga setiap malam.',
      abilityDescription: 'Pilih 1 warga setiap malam untuk dilindungi dari serangan Werewolf.',
      actionPrompt: 'Pilih satu warga yang akan kamu lindungi malam ini:',
    },
    maling: {
      ...kosKosan404Scenario.roles.maling,
      name: 'Werewolf',
      description: 'Monster berwujud manusia yang memangsa warga desa saat malam tiba.',
      abilityDescription: 'Pilih 1 warga setiap malam untuk dimangsa.',
      actionPrompt: 'Pilih satu warga yang akan kamu mangsa malam ini:',
    },
    ketua_kos: {
      ...kosKosan404Scenario.roles.ketua_kos,
      name: 'Seer (Peramal)',
      description: 'Peramal desa yang mampu melihat aura tersembunyi seseorang.',
      abilityDescription: 'Terawang 1 warga setiap malam untuk mengetahui apakah ia Resident atau Criminal.',
      actionPrompt: 'Pilih satu warga yang ingin kamu terawang malam ini:',
    },
    kaki_tangan: {
      ...kosKosan404Scenario.roles.kaki_tangan,
      name: 'Minion (Pengikut)',
      description: 'Pemuja kegelapan yang mengabdi pada Werewolf.',
      abilityDescription: 'Mengetahui siapa Werewolf sejak awal permainan. Bantu menyesatkan diskusi warga.',
    },
    penghuni_kos: {
      ...kosKosan404Scenario.roles.penghuni_kos,
      name: 'Villager (Warga)',
      description: 'Warga desa biasa tanpa kekuatan khusus.',
      abilityDescription: 'Berdiskusi saat siang dan voting untuk mengeliminasi Werewolf.',
    },
  },
};
