import { useState } from 'react';
import { Sparkles, Shield, Skull, Eye, Search, UserCheck } from 'lucide-react';

interface DeckRole {
  id: string;
  name: string;
  faction: 'PENGKHIANAT' | 'WARGA';
  code: string;
  tagline: string;
  ability: string;
  tip: string;
  image: string;
  accent: string;
  border: string;
  icon: typeof Skull;
}

const FULL_DECK: DeckRole[] = [
  {
    id: 'maling',
    name: 'MALING KANCUT',
    faction: 'PENGKHIANAT',
    code: 'IV',
    tagline: 'Kancutnya diambil, jepitannya ditinggal.',
    ability:
      'Pilih jemuran satu penghuni tiap malam. Kalau jemurannya tidak dijaga, dia tersingkir.',
    tip: 'Siapkan jawaban kalau Ketua Kos tanya kenapa kamu ke jemuran tengah malam.',
    image: 'https://placehold.co/600x800/2E1020/FDA4AF?text=MALING+KANCUT',
    accent: 'text-rose-300',
    border: 'border-rose-400/70',
    icon: Skull,
  },
  {
    id: 'kaki_tangan',
    name: 'KAKI TANGAN',
    faction: 'PENGKHIANAT',
    code: 'III',
    tagline: 'Selalu punya alasan. Paling sering, “Kebawa angin.”',
    ability:
      'Mengetahui identitas Maling Kancut sejak awal dan membantu mengalihkan tuduhan warga.',
    tip: 'Jangan terlalu terang-terangan membela rekanmu saat ia mulai terpojok.',
    image: 'https://placehold.co/600x800/261036/E879F9?text=KAKI+TANGAN',
    accent: 'text-fuchsia-300',
    border: 'border-fuchsia-400/60',
    icon: Eye,
  },
  {
    id: 'ketua_kos',
    name: 'KETUA KOS',
    faction: 'WARGA',
    code: 'I',
    tagline: 'Hafal jadwal nyuci satu kos.',
    ability:
      'Dapat memeriksa satu penghuni setiap malam untuk mengetahui apakah ia kubu Warga atau Pengkhianat.',
    tip: 'Simpan hasil penyelidikan sampai kamu siap menguji alibi tersangka.',
    image: 'https://placehold.co/600x800/1E1438/C4B5FD?text=KETUA+KOS',
    accent: 'text-violet-300',
    border: 'border-violet-400/70',
    icon: Search,
  },
  {
    id: 'satpam',
    name: 'SATPAM KOS',
    faction: 'WARGA',
    code: 'II',
    tagline: 'Jaga gerbang sudah biasa. Sekarang jaga jemuran.',
    ability:
      'Jaga jemuran satu penghuni setiap malam supaya kancutnya aman.',
    tip: 'Prediksi siapa yang paling vokal saat siang hari dan lindungi ia di malam berikutnya.',
    image: 'https://placehold.co/600x800/0E2926/6EE7B7?text=SATPAM+KOS',
    accent: 'text-emerald-300',
    border: 'border-emerald-400/60',
    icon: Shield,
  },
  {
    id: 'penghuni_kos',
    name: 'PENGHUNI KOS',
    faction: 'WARGA',
    code: 'V',
    tagline: 'Insting tajam dan adu argumen adalah senjata utama.',
    ability:
      'Tidak memiliki kemampuan malam khusus, namun suaramu di sesi voting menentukan nasib seluruh kos.',
    tip: 'Perhatikan perubahan ekspresi dan jeda bicara temanmu saat menjawab tuduhan.',
    image: 'https://placehold.co/600x800/1A1E2E/93C5FD?text=PENGHUNI+KOS',
    accent: 'text-sky-300',
    border: 'border-sky-400/50',
    icon: UserCheck,
  },
];

export default function AboutAndDeckSection() {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const current = FULL_DECK[selectedIndex];
  const ActiveIcon = current.icon;
  const isTraitor = current.faction === 'PENGKHIANAT';

  return (
    <section
      id="about-rame"
      className="relative py-16 sm:py-24 px-5 border-b border-white/5 overflow-hidden"
    >
      {/* Ambient Glow di Belakang Dek Kiri */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-[110px] transition-colors duration-500 ${
          isTraitor ? 'bg-rose-600/20' : 'bg-violet-600/20'
        }`}
      />

      <div className="relative z-10 max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* KIRI: Jajaran Dek Kartu Perspektif (Ala "What's Faeria?") */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="relative h-[300px] sm:h-[330px] w-full max-w-[380px] flex items-center justify-center">
            {FULL_DECK.map((role, idx) => {
              const offset = idx - selectedIndex;
              const isSelected = offset === 0;
              const translateX = offset * 46;
              const translateY = Math.abs(offset) * 12 - (isSelected ? 14 : 0);
              const rotateDeg = offset * 7;
              const scale = isSelected ? 1.06 : Math.max(0.82, 1 - Math.abs(offset) * 0.06);
              const zIndex = 30 - Math.abs(offset);

              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  style={{
                    zIndex,
                    transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                  }}
                  className={`absolute w-40 sm:w-44 h-60 sm:h-64 rounded-2xl border-2 bg-gradient-to-b from-[#1A1628] to-[#0B0912] p-2.5 text-left flex flex-col justify-between transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? `${role.border} shadow-[0_22px_50px_rgba(0,0,0,0.9)]`
                      : 'border-white/15 opacity-75 hover:opacity-95 shadow-lg'
                  }`}
                >
                  <div className="flex items-center justify-between text-[9px] font-extrabold tracking-widest">
                    <span className={role.accent}>{role.faction}</span>
                    <span className="text-amber-300/90">{role.code}</span>
                  </div>

                  <div className="relative flex-1 my-1.5 rounded-xl overflow-hidden border border-white/10">
                    <img
                      src={role.image}
                      alt={role.name}
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0B0912] via-[#0B0912]/80 to-transparent" />
                    <span className="absolute bottom-1 inset-x-0 text-center font-display text-lg tracking-wider text-white">
                      {role.name}
                    </span>
                  </div>

                  <p className="text-[10px] text-rame-muted line-clamp-2 leading-tight">
                    {role.tagline}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Pill Pemilih Cepat di Bawah Dek */}
          <div className="flex flex-wrap justify-center gap-1.5 mt-3">
            {FULL_DECK.map((role, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold tracking-wide transition cursor-pointer ${
                    active
                      ? 'bg-amber-400 text-[#120E1A]'
                      : 'bg-white/5 text-rame-muted hover:text-white hover:bg-white/10'
                  }`}
                >
                  {role.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* KANAN: Penjelasan "Apa Itu RAME?" + Detail Kartu Terpilih */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.25em] uppercase text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>APA ITU RAME?</span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl tracking-wide text-white leading-none">
              DEDUKSI SOSIAL TANPA KARTU FISIK
            </h2>
            <p className="text-sm text-rame-muted leading-relaxed">
              RAME. menggabungkan ketegangan permainan kartu <em>hidden-role</em> dengan{' '}
              <span className="text-white font-semibold">AI Game Master</span> yang otomatis
              mengatur fase malam, membacakan narasi tragedi, dan menjaga semua teman tetap ikut
              bermain tanpa ada satu orang pun yang dikorbankan menjadi moderator.
            </p>
          </div>

          {/* Kartu Inspeksi Detail Peran Aktif */}
          <div
            className={`rounded-2xl glass-panel p-5 space-y-3.5 border transition-colors duration-300 ${
              isTraitor ? 'border-rose-500/30' : 'border-violet-500/30'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                    isTraitor
                      ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                      : 'bg-violet-500/15 border-violet-500/30 text-violet-300'
                  }`}
                >
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-2xl tracking-wider text-white leading-none">
                    {current.name}
                  </h3>
                  <span
                    className={`text-[10px] font-extrabold tracking-widest uppercase ${
                      isTraitor ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    KUBU {current.faction}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-rame-text/95 leading-relaxed">
              {current.ability}
            </p>

            <div className="pt-2 border-t border-white/10 text-xs text-rame-muted">
              <span className="font-semibold text-amber-300">Tips: </span>
              {current.tip}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
