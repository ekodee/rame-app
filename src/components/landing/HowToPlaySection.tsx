import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  QrCode,
  Moon,
  MessageSquare,
  Vote,
  Sparkles,
  Volume2,
} from 'lucide-react';

interface GameplayStep {
  stepNumber: string;
  phaseBadge: string;
  title: string;
  subtitle: string;
  description: string;
  mockScreenTitle: string;
  mockNarrative: string;
  mockHint: string;
  accent: string;
  border: string;
  icon: typeof QrCode;
}

const GAMEPLAY_STEPS: GameplayStep[] = [
  {
    stepNumber: '01',
    phaseBadge: 'PERSIAPAN LOBBY',
    title: 'SCAN QR & DAPATKAN PERAN RAHASIA',
    subtitle: 'Tanpa install aplikasi, cukup buka browser di HP masing-masing.',
    description:
      'Satu orang menjadi Host untuk membuat room. Pemain lain tinggal memindai QR Code atau memasukkan 5 huruf kode room, lalu menekan kartu rahasia untuk mengintip identitasnya secara diam-diam.',
    mockScreenTitle: 'KARTU PERAN RAHASIA',
    mockNarrative:
      'Kamu adalah MALING KANCUT. Cari jemuran yang tidak dijaga dan siapkan alibi buat besok pagi.',
    mockHint: 'Tahan kartu untuk mengintip · Lepas untuk mengunci kembali',
    accent: 'text-amber-300',
    border: 'border-amber-400/35',
    icon: QrCode,
  },
  {
    stepNumber: '02',
    phaseBadge: 'FASE MALAM',
    title: 'AKSI SENYAP DI BALIK LAYAR HP',
    subtitle: 'Semua menunduk, peran khusus beraksi diam-diam.',
    description:
      'Saat malam tiba, Maling Kancut memilih jemuran, Satpam menentukan siapa yang dijaga, dan Ketua Kos memeriksa satu penghuni.',
    mockScreenTitle: 'FASE MALAM · RONDE 1',
    mockNarrative:
      'Lampu lorong sudah padam. Pilih jemuran siapa yang mau kamu incar malam ini.',
    mockHint: 'Aksi dikirim terenkripsi ke server tanpa diketahui pemain lain',
    accent: 'text-violet-300',
    border: 'border-violet-400/35',
    icon: Moon,
  },
  {
    stepNumber: '03',
    phaseBadge: 'KABAR PAGI & DISKUSI',
    title: 'NARASI AI & ADU ARGUMEN TATAP MUKA',
    subtitle: 'Letakkan HP sejenak, tatap ekspresi temanmu langsung.',
    description:
      'Narator membacakan kejadian semalam dengan gaya yang dipilih host. Setelah itu, adu alibi secara langsung untuk mencari siapa yang mondar-mandir dekat jemuran.',
    mockScreenTitle: 'AI GAME MASTER · CHAOS',
    mockNarrative:
      '“Kancut Budi raib. Dua jepitannya masih rapi. Siapa tadi malam bilang cuma keluar buat ambil galon?”',
    mockHint: 'Suara AI otomatis dibacakan dari perangkat Host',
    accent: 'text-emerald-300',
    border: 'border-emerald-400/35',
    icon: MessageSquare,
  },
  {
    stepNumber: '04',
    phaseBadge: 'SESI VOTING',
    title: 'TUDUH & ELIMINASI TERSANGKA',
    subtitle: 'Suara terbanyak menentukan siapa yang diusir dari kos.',
    description:
      'Setelah diskusi selesai, pilih nama penghuni yang kamu curigai. Kubu Warga menang setelah semua Maling Kancut tersingkir.',
    mockScreenTitle: 'SESI VOTING · 00:45',
    mockNarrative:
      'Pilih satu pemain yang paling kamu curigai. Keputusan tidak bisa diubah setelah tombol kirim ditekan.',
    mockHint: 'Hasil voting dihitung otomatis dan diumumkan oleh AI',
    accent: 'text-rose-300',
    border: 'border-rose-400/35',
    icon: Vote,
  },
];

export default function HowToPlaySection() {
  const [stepIndex, setStepIndex] = useState<number>(0);
  const current = GAMEPLAY_STEPS[stepIndex];
  const StepIcon = current.icon;

  function prevStep() {
    setStepIndex((prev) => (prev - 1 + GAMEPLAY_STEPS.length) % GAMEPLAY_STEPS.length);
  }

  function nextStep() {
    setStepIndex((prev) => (prev + 1) % GAMEPLAY_STEPS.length);
  }

  return (
    <section
      id="how-to-play"
      className="relative py-16 sm:py-24 px-5 border-b border-white/5 overflow-hidden"
    >
      <div className="relative z-10 max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* KIRI: Penjelasan Alur (Kebalikan komposisi Seksi 2) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.25em] uppercase text-amber-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ALUR PERMAINAN</span>
          </div>

          <h2 className="font-display text-4xl sm:text-5xl tracking-wide text-white leading-none">
            CARA BERMAIN RAME<span className="text-amber-400">.</span>
          </h2>

          <p className="text-sm text-rame-muted leading-relaxed">
            Dirancang khusus untuk dimainkan sambil duduk melingkar di kafe, ruang tamu, atau
            kosan. HP hanya dipakai untuk aksi rahasia dan voting—sisanya murni adu argumen tatap
            muka.
          </p>

          {/* Indikator Langkah Aktif */}
          <div className="pt-2 space-y-2 border-l-2 border-amber-400/60 pl-4">
            <span className={`text-[11px] font-extrabold tracking-widest uppercase ${current.accent}`}>
              LANGKAH {current.stepNumber} · {current.phaseBadge}
            </span>
            <h3 className="font-display text-2xl sm:text-3xl tracking-wide text-white">
              {current.title}
            </h3>
            <p className="text-xs sm:text-sm text-rame-text/90 leading-relaxed">
              {current.description}
            </p>
          </div>
        </div>

        {/* KANAN: Bingkai Pratinjau Layar Permainan + Kontrol < PREV | 01 | NEXT > */}
        <div className="lg:col-span-7 flex flex-col items-center">
          {/* Kontrol Navigasi Atas Ala Referensi Faeria */}
          <div className="inline-flex items-center gap-3 mb-4 px-3 py-1.5 rounded-full bg-[#13111C] border border-amber-400/25 shadow-lg">
            <button
              type="button"
              onClick={prevStep}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold tracking-wider uppercase text-rame-muted hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-amber-400" />
              <span>PREV</span>
            </button>

            <div className="w-9 h-9 rounded-full bg-gradient-to-b from-amber-400 to-amber-500 text-[#120E1A] font-display text-xl flex items-center justify-center shadow">
              {current.stepNumber}
            </div>

            <button
              type="button"
              onClick={nextStep}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold tracking-wider uppercase text-rame-muted hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <span>NEXT</span>
              <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
            </button>
          </div>

          {/* Bingkai Layar Simulasi UI Game */}
          <div
            className={`w-full rounded-3xl glass-panel border-2 ${current.border} p-5 sm:p-7 shadow-[0_25px_60px_rgba(0,0,0,0.85)] transition-all duration-300`}
          >
            {/* Top Bar Simulasi */}
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <StepIcon className={`w-4 h-4 ${current.accent}`} />
                </div>
                <div>
                  <span className="block text-[10px] font-bold tracking-widest uppercase text-rame-muted">
                    PRATINJAU LAYAR PEMAIN
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-white">
                    {current.mockScreenTitle}
                  </span>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full bg-rame-primary/15 text-rame-secondary border border-rame-primary/30">
                <Volume2 className="w-3 h-3" />
                <span className="hidden sm:inline">TTS Aktif</span>
              </span>
            </div>

            {/* Kotak Dialog AI / Aksi */}
            <div className="rounded-2xl bg-[#0B0912]/90 border border-white/10 p-5 space-y-3">
              <p className="text-xs font-medium text-rame-secondary">{current.subtitle}</p>
              <p className="text-sm sm:text-base text-white/95 leading-relaxed">
                {current.mockNarrative}
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px] text-rame-muted border-t border-white/5">
                <span>{current.mockHint}</span>
                <span className="font-mono text-amber-300/90">
                  {stepIndex + 1}/{GAMEPLAY_STEPS.length}
                </span>
              </div>
            </div>

            {/* Thumbnail Step Strip Bawah */}
            <div className="grid grid-cols-4 gap-2 mt-4">
              {GAMEPLAY_STEPS.map((st, idx) => {
                const active = idx === stepIndex;
                return (
                  <button
                    key={st.stepNumber}
                    type="button"
                    onClick={() => setStepIndex(idx)}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? 'bg-amber-400/15 border-amber-400/60 text-white'
                        : 'bg-white/[0.03] border-white/5 text-rame-muted hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="block font-display text-lg leading-none text-amber-300">
                      {st.stepNumber}
                    </span>
                    <span className="block text-[10px] font-semibold truncate mt-1">
                      {st.phaseBadge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
