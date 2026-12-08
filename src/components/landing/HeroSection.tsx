import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Play, Hash, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';

const HERO_BG_PLACEHOLDER =
  'https://placehold.co/1440x810/0E0B1A/2E1065?text=HERO+ENVIRONMENT+16:9';

const HERO_CARDS = [
  {
    id: 'ketua',
    title: 'KETUA KOS',
    faction: 'WARGA',
    cost: 'I',
    desc: 'Periksa identitas satu penghuni tiap malam.',
    image: 'https://placehold.co/600x800/1E1438/C4B5FD?text=KETUA+KOS+3:4',
    border: 'border-violet-400/60',
    bg: 'from-violet-950 via-[#171326] to-[#0D0B14]',
    accent: 'text-violet-300',
  },
  {
    id: 'maling',
    title: 'MALING KOS',
    faction: 'PENGKHIANAT',
    cost: 'IV',
    desc: 'Berbaur di siang hari, singkirkan target saat gelap.',
    image: 'https://placehold.co/600x800/2E1020/FDA4AF?text=MALING+KOS+3:4',
    border: 'border-amber-400/80',
    bg: 'from-rose-950 via-[#1E121D] to-[#0D0B14]',
    accent: 'text-amber-300',
  },
  {
    id: 'satpam',
    title: 'SATPAM KOS',
    faction: 'WARGA',
    cost: 'II',
    desc: 'Jaga satu penghuni agar kebal dari serangan malam.',
    image: 'https://placehold.co/600x800/0E2926/6EE7B7?text=SATPAM+KOS+3:4',
    border: 'border-emerald-400/60',
    bg: 'from-emerald-950 via-[#121E22] to-[#0D0B14]',
    accent: 'text-emerald-300',
  },
];

export default function HeroSection() {
  // Default index 1 = MALING KOS di tengah
  const [activeIndex, setActiveIndex] = useState<number>(1);
  const [dragOffset, setDragOffset] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const startXRef = useRef<number>(0);
  const movedRef = useRef<boolean>(false);

  const total = HERO_CARDS.length;

  function rotateDeck(dir: 1 | -1) {
    setActiveIndex((prev) => (prev + dir + total) % total);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    startXRef.current = e.clientX;
    movedRef.current = false;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    const delta = e.clientX - startXRef.current;
    if (Math.abs(delta) > 6) movedRef.current = true;
    // Batasi tarikan maksimal agar terasa kenyal (rubber-band)
    const clamped = Math.max(-130, Math.min(130, delta));
    setDragOffset(clamped);
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);

    const threshold = 45;
    if (dragOffset <= -threshold) {
      // Geser ke kiri -> putar ke kartu berikutnya
      rotateDeck(1);
    } else if (dragOffset >= threshold) {
      // Geser ke kanan -> putar ke kartu sebelumnya
      rotateDeck(-1);
    }

    setIsDragging(false);
    setDragOffset(0);
  }

  return (
    <section className="relative overflow-hidden border-b border-amber-500/15 select-none">
      {/* Latar Gambar Hero Placeholder + Vignette */}
      <img
        src={HERO_BG_PLACEHOLDER}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-screen"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_65%_at_65%_35%,rgba(139,92,246,0.25),transparent_65%),linear-gradient(to_bottom,rgba(10,9,15,0.45),#0A090F)]"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-5 pt-12 pb-16 sm:pt-16 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        {/* Kiri: Judul & CTA Utama */}
        <div className="lg:col-span-6 text-center lg:text-left space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/55 border border-amber-400/25 text-[11px] font-semibold tracking-wider uppercase text-amber-200/90">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Social Deduction · AI Game Master</span>
          </div>

          <div className="space-y-1">
            <h1 className="font-display text-[5.25rem] sm:text-[6.8rem] leading-[0.88] tracking-wider text-white drop-shadow-[0_6px_28px_rgba(139,92,246,0.45)]">
              RAME<span className="text-amber-400">.</span>
            </h1>
            <p className="text-xs sm:text-sm font-bold tracking-[0.32em] uppercase text-amber-300/90">
              PARTY CARD &amp; MYSTERY GAME
            </p>
          </div>

          <p className="text-sm sm:text-base text-rame-muted max-w-md mx-auto lg:mx-0 leading-relaxed">
            Bawa keseruan permainan kartu deduksi ke tongkrongan tanpa perlu bawa dek fisik.
            Semua dapat peran rahasia di HP, dan{' '}
            <span className="text-white font-semibold">AI Narator</span> memandu ketegangan tiap malam.
          </p>

          {/* Tombol Aksi Utama */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 max-w-md mx-auto lg:mx-0">
            <Link
              to="/create"
              className="w-full sm:w-auto flex-1 min-h-[52px] px-7 rounded-xl bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-[#120E1A] font-extrabold text-sm tracking-wide uppercase shadow-[0_8px_30px_-6px_rgba(245,158,11,0.55)] flex items-center justify-center gap-2 transition"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Buat Room</span>
            </Link>

            <Link
              to="/join"
              className="w-full sm:w-auto flex-1 min-h-[52px] px-7 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-sm tracking-wide uppercase flex items-center justify-center gap-2 transition"
            >
              <Hash className="w-4 h-4 text-amber-300" />
              <span>Gabung Kode</span>
            </Link>
          </div>
        </div>

        {/* Kanan: Interactive Draggable 3D Card Fan */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative h-[350px] sm:h-[380px] w-full max-w-[380px] flex items-center justify-center touch-pan-y cursor-grab active:cursor-grabbing"
          >
            {/* Cahaya Ambient di Belakang Dek */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-64 h-64 rounded-full bg-rame-primary/30 blur-[70px]"
            />

            {HERO_CARDS.map((card, idx) => {
              // Hitung posisi relatif (-1 = kiri, 0 = tengah, +1 = kanan)
              let rel = (idx - activeIndex + total) % total;
              if (rel === 2) rel = -1;

              // Faktor pengaruh tarikan mouse secara live (-1 s.d. 1)
              const dragProgress = dragOffset / 130;
              const effectivePos = rel + dragProgress * 0.65;

              const translateX = effectivePos * 74;
              const translateY = Math.abs(effectivePos) * 18 - (rel === 0 ? 10 : 0);
              const rotateDeg = effectivePos * 14;
              const scale = 1 - Math.abs(effectivePos) * 0.11;
              const zIndex = rel === 0 ? 30 : 20 - Math.abs(rel);

              return (
                <div
                  key={card.id}
                  onClick={() => {
                    if (!movedRef.current && rel !== 0) {
                      setActiveIndex(idx);
                    }
                  }}
                  style={{
                    zIndex,
                    transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                    transition: isDragging
                      ? 'none'
                      : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 350ms ease, box-shadow 350ms ease',
                  }}
                  className={`absolute w-48 sm:w-52 h-72 sm:h-80 rounded-2xl border-2 bg-gradient-to-b p-3 text-left flex flex-col justify-between will-change-transform ${
                    card.border
                  } ${card.bg} ${
                    rel === 0
                      ? 'opacity-100 shadow-[0_24px_55px_rgba(0,0,0,0.9)]'
                      : 'opacity-80 hover:opacity-95 shadow-xl'
                  }`}
                >
                  {/* Header Kartu */}
                  <div className="flex items-center justify-between pb-1.5 pointer-events-none">
                    <span className={`text-[10px] font-extrabold tracking-widest ${card.accent}`}>
                      {card.faction}
                    </span>
                    <span className="w-5 h-5 rounded-full bg-black/60 border border-amber-400/40 text-[10px] font-bold text-amber-300 flex items-center justify-center">
                      {card.cost}
                    </span>
                  </div>

                  {/* Slot Artwork 3:4 */}
                  <div className="relative flex-1 w-full overflow-hidden rounded-xl border border-white/15 bg-black/40 pointer-events-none">
                    <img
                      src={card.image}
                      alt={card.title}
                      draggable={false}
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0D0B14] via-[#0D0B14]/80 to-transparent" />
                    <span className="absolute bottom-1.5 inset-x-0 text-center font-display text-xl tracking-wider text-white drop-shadow">
                      {card.title}
                    </span>
                  </div>

                  {/* Kotak Deskripsi Bawah Kartu */}
                  <div className="mt-2 rounded-xl bg-black/60 border border-white/10 p-2 pointer-events-none">
                    <p className="text-[11px] leading-snug text-rame-text/90">
                      {card.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Kontrol Navigasi & Petunjuk Geser */}
          <div className="flex items-center gap-3 mt-1">
            <button
              type="button"
              onClick={() => rotateDeck(-1)}
              aria-label="Kartu Sebelumnya"
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-rame-muted hover:text-white transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {HERO_CARDS.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  aria-label={`Pilih ${c.title}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === activeIndex ? 'w-6 bg-amber-400' : 'w-1.5 bg-white/20 hover:bg-white/40'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => rotateDeck(1)}
              aria-label="Kartu Berikutnya"
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-rame-muted hover:text-white transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[11px] text-rame-muted mt-1.5">
            Tarik kartu ke kiri atau kanan untuk memutar dek
          </p>
        </div>
      </div>
    </section>
  );
}