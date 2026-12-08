import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Play,
  Hash,
  Sparkles,
  Users,
  Clock,
  Shield,
  Eye,
  Skull,
  UserCheck,
  Search,
  ChevronRight,
  Smartphone,
  MessageSquare,
  Volume2,
} from "lucide-react";
import HeroSection from "../components/landing/HeroSection";

interface ShowcaseRole {
  id: string;
  name: string;
  faction: "PENGKHIANAT" | "WARGA";
  tagline: string;
  ability: string;
  tip: string;
  icon: typeof Skull;
}

const SHOWCASE_ROLES: ShowcaseRole[] = [
  {
    id: "maling",
    name: "MALING KOS",
    faction: "PENGKHIANAT",
    tagline: "Berbaur di siang hari, beraksi saat lampu lorong padam.",
    ability:
      "Memilih satu penghuni setiap malam untuk disingkirkan secara diam-diam tanpa meninggalkan jejak.",
    tip: "Bangun alibi masuk akal saat diskusi tatap muka agar tidak dicurigai Ketua Kos.",
    icon: Skull,
  },
  {
    id: "kaki_tangan",
    name: "KAKI TANGAN",
    faction: "PENGKHIANAT",
    tagline: "Mata-mata setia yang mengaburkan arah tuduhan.",
    ability:
      "Mengetahui identitas Maling sejak awal dan membantu mengalihkan voting warga ke target yang salah.",
    tip: "Jangan terlalu terang-terangan membela Maling saat ia terpojok.",
    icon: Eye,
  },
  {
    id: "ketua_kos",
    name: "KETUA KOS",
    faction: "WARGA",
    tagline: "Pemegang kunci induk yang mengendus gerak-gerik mencurigakan.",
    ability:
      "Dapat memeriksa satu penghuni setiap malam untuk mengetahui apakah ia kubu Warga atau Pengkhianat.",
    tip: "Simpan informasi penting hingga momen voting krusial agar tidak langsung diincar Maling.",
    icon: Search,
  },
  {
    id: "satpam",
    name: "SATPAM KOS",
    faction: "WARGA",
    tagline: "Penjaga gerbang malam yang siap pasang badan.",
    ability:
      "Memilih satu penghuni untuk dijaga setiap malam agar kebal dari serangan Maling.",
    tip: "Prediksi siapa yang paling vokal saat siang hari dan lindungi ia di malam berikutnya.",
    icon: Shield,
  },
  {
    id: "penghuni_kos",
    name: "PENGHUNI KOS",
    faction: "WARGA",
    tagline: "Insting tajam dan adu argumen adalah senjata utama.",
    ability:
      "Tidak memiliki kemampuan malam khusus, namun suaramu di sesi voting menentukan nasib seluruh kos.",
    tip: "Perhatikan perubahan ekspresi dan jeda bicara temanmu saat menjawab tuduhan.",
    icon: UserCheck,
  },
];

const SCENARIOS = [
  {
    id: "KOS_KOSAN_404",
    badge: "POPULER · HOROR MISTERI",
    title: "KOS-KOSAN 404",
    players: "5 – 10 Pemain",
    duration: "15 – 25 Menit",
    description:
      "Suasana kosan mendadak mencekam setelah barang berharga dan penghuni mulai hilang satu per satu tiap tengah malam.",
    accent: "from-violet-600/30 via-fuchsia-950/20 to-transparent",
    available: true,
  },
  {
    id: "WEREWOLF_KLASIK",
    badge: "KLASIK · DEDUKSI SOSIAL",
    title: "WEREWOLF DESA KABUT",
    players: "5 – 12 Pemain",
    duration: "15 – 30 Menit",
    description:
      "Desa terpencil dikepung kawanan serigala berwujud manusia. Temukan pelakunya sebelum fajar terakhir tiba.",
    accent: "from-rose-600/25 via-slate-900/40 to-transparent",
    available: true,
  },
  {
    id: "VILLA_PUNCAK",
    badge: "SEGERA HADIR",
    title: "MISTERI VILLA PUNCAK",
    players: "6 – 12 Pemain",
    duration: "20 – 35 Menit",
    description:
      "Badai memutus akses keluar villa liburan. Salah satu tamu menyimpan agenda balas dendam tersembunyi.",
    accent: "from-amber-500/15 via-slate-900/40 to-transparent",
    available: false,
  },
];

export default function LandingPage() {
  const [selectedRole, setSelectedRole] = useState<ShowcaseRole>(
    SHOWCASE_ROLES[0],
  );
  const ActiveIcon = selectedRole.icon;
  const isTraitor = selectedRole.faction === "PENGKHIANAT";

  return (
    <div className="min-h-screen bg-atmospheric text-rame-text relative overflow-hidden">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-30 border-b border-white/5 bg-[#0A090F]/75 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-3xl tracking-wider text-white">
              RAME<span className="text-rame-primary">.</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rame-primary/15 border border-rame-primary/30 text-rame-secondary">
              <Sparkles className="w-3 h-3" />
              AI Game Master
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/join"
              className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-rame-text transition"
            >
              Masuk Kode
            </Link>
            <Link
              to="/create"
              className="text-xs font-semibold px-4 py-2 rounded-xl bg-rame-primary hover:bg-rame-primary/90 text-white transition"
            >
              Main Sekarang
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <HeroSection />

      {/* INTERACTIVE ROLE SHOWCASE (Cinematic Character Stage) */}
      <section className="px-5 py-12 max-w-5xl mx-auto">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-rame-secondary">
              INTIP PERAN RAHASIA
            </span>
            <h2 className="font-display text-4xl sm:text-5xl tracking-wide text-white mt-0.5">
              SIAPA KAMU MALAM INI?
            </h2>
          </div>
          <p className="text-xs text-rame-muted max-w-xs">
            Pilih karakter di bawah untuk melihat kemampuan khusus dan strategi
            bertahan hidup.
          </p>
        </div>

        <div
          className={`relative rounded-3xl glass-panel overflow-hidden transition-all duration-500 ${
            isTraitor
              ? "glow-crimson border-rame-danger/25"
              : "glow-violet border-rame-primary/25"
          }`}
        >
          {/* Dynamic Stage Background */}
          <div
            className={`absolute inset-0 bg-gradient-to-br transition-colors duration-500 ${
              isTraitor
                ? "from-rose-950/50 via-[#13111C] to-[#0A090F]"
                : "from-violet-950/50 via-[#13111C] to-[#0A090F]"
            }`}
          />

          <div className="relative z-10 p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left Column: Role Lore & Ability */}
            <div className="md:col-span-7 space-y-5 order-2 md:order-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase border bg-black/30">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isTraitor
                      ? "bg-rame-danger animate-pulse"
                      : "bg-rame-success"
                  }`}
                />
                <span
                  className={
                    isTraitor ? "text-rame-danger" : "text-rame-success"
                  }
                >
                  KUBU {selectedRole.faction}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-4xl sm:text-6xl tracking-wide text-white">
                  {selectedRole.name}
                </h3>
                <p className="text-sm sm:text-base font-medium text-rame-secondary">
                  “{selectedRole.tagline}”
                </p>
              </div>

              <div className="space-y-3 pt-1">
                <div className="p-4 rounded-2xl bg-black/35 border border-white/5 space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-rame-muted">
                    Kemampuan Utama
                  </span>
                  <p className="text-xs sm:text-sm text-rame-text/95 leading-relaxed">
                    {selectedRole.ability}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-black/25 border border-white/5 space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-rame-secondary">
                    Tips Bermain
                  </span>
                  <p className="text-xs text-rame-muted leading-relaxed">
                    {selectedRole.tip}
                  </p>
                </div>
              </div>
            </div>

            {/* Right / Center Stage: Character Emblem Visual */}
            <div className="md:col-span-5 flex flex-col items-center justify-center order-1 md:order-2">
              <div
                className={`relative w-48 h-60 sm:w-56 sm:h-72 rounded-3xl border flex flex-col items-center justify-center p-6 transition-all duration-500 ${
                  isTraitor
                    ? "bg-gradient-to-b from-rose-500/15 to-black/60 border-rame-danger/30"
                    : "bg-gradient-to-b from-violet-500/15 to-black/60 border-rame-primary/30"
                }`}
              >
                <div
                  className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center mb-4 border ${
                    isTraitor
                      ? "bg-rame-danger/15 border-rame-danger/40 text-rame-danger"
                      : "bg-rame-primary/15 border-rame-primary/40 text-rame-secondary"
                  }`}
                >
                  <ActiveIcon className="w-12 h-12 sm:w-14 sm:h-14" />
                </div>
                <span className="font-display text-2xl tracking-widest text-white/90">
                  {selectedRole.name}
                </span>
                <span className="text-[11px] text-rame-muted mt-1">
                  Skenario Kos-Kosan 404
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Character Selector Strip */}
          <div className="relative z-10 border-t border-white/10 bg-black/40 px-4 py-4">
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
              {SHOWCASE_ROLES.map((role) => {
                const Icon = role.icon;
                const active = role.id === selectedRole.id;
                const roleTraitor = role.faction === "PENGKHIANAT";
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={`shrink-0 flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? roleTraitor
                          ? "bg-rame-danger/20 border-rame-danger text-white"
                          : "bg-rame-primary/25 border-rame-primary text-white"
                        : "bg-white/5 border-white/10 text-rame-muted hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 ${
                        active
                          ? roleTraitor
                            ? "text-rame-danger"
                            : "text-rame-secondary"
                          : "text-rame-muted"
                      }`}
                    />
                    <span className="text-xs font-bold tracking-wide">
                      {role.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SCENARIO SELECTION SHOWCASE */}
      <section className="px-5 py-12 max-w-5xl mx-auto">
        <div className="mb-6">
          <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-rame-secondary">
            PILIH DUNIA PERMAINAN
          </span>
          <h2 className="font-display text-4xl sm:text-5xl tracking-wide text-white mt-0.5">
            SKENARIO CERITA
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SCENARIOS.map((sc) => (
            <div
              key={sc.id}
              className="group relative rounded-3xl glass-panel overflow-hidden flex flex-col justify-between p-6 border border-white/10 hover:border-rame-primary/40 transition"
            >
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${sc.accent} opacity-80`}
              />

              <div className="relative z-10 space-y-4">
                <span className="inline-block text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full bg-black/50 border border-white/10 text-rame-secondary">
                  {sc.badge}
                </span>

                <h3 className="font-display text-3xl tracking-wide text-white">
                  {sc.title}
                </h3>

                <p className="text-xs text-rame-muted leading-relaxed">
                  {sc.description}
                </p>

                <div className="flex items-center gap-4 pt-1 text-[11px] text-rame-text/80">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-rame-primary" />
                    {sc.players}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-rame-primary" />
                    {sc.duration}
                  </span>
                </div>
              </div>

              <div className="relative z-10 pt-6">
                {sc.available ? (
                  <Link
                    to="/create"
                    className="w-full min-h-[44px] rounded-xl bg-white/10 hover:bg-rame-primary text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <span>Pilih Skenario Ini</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full min-h-[44px] rounded-xl bg-white/5 text-rame-muted text-xs font-semibold cursor-not-allowed"
                  >
                    Dalam Pengembangan
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS (3-STEP HYBRID GAMEPLAY) */}
      <section className="px-5 py-12 max-w-5xl mx-auto">
        <div className="rounded-3xl glass-panel p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-rame-primary/15 border border-rame-primary/30 flex items-center justify-center text-rame-secondary">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white">
              1. Satu Layar Per Orang
            </h3>
            <p className="text-xs text-rame-muted leading-relaxed">
              Tidak perlu unduh aplikasi. Scan QR Code dari HP Host dan langsung
              masuk ke lobby.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-rame-primary/15 border border-rame-primary/30 flex items-center justify-center text-rame-secondary">
              <Volume2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white">
              2. Narasi AI Game Master
            </h3>
            <p className="text-xs text-rame-muted leading-relaxed">
              Semua ikut bermain! AI membacakan alur malam dan menyusun drama
              pagi secara otomatis.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-rame-primary/15 border border-rame-primary/30 flex items-center justify-center text-rame-secondary">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white">
              3. Adu Argumen Tatap Muka
            </h3>
            <p className="text-xs text-rame-muted leading-relaxed">
              Letakkan HP saat fase diskusi, tatap ekspresi temanmu, lalu
              tentukan siapa yang dieliminasi.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-5 text-center text-xs text-rame-muted">
        <p>
          <span className="font-bold text-rame-text">RAME.</span> — Platform
          Social Party Game Hybrid
        </p>
      </footer>
    </div>
  );
}
