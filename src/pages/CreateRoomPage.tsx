import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Sparkles, Users, Loader2, Crown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useSession } from '../hooks/useSession';
import { kosKosan404Scenario } from '../games/the-impostor/scenarios/kos-kosan-404';

const SCENARIO_OPTIONS = [
  {
    id: kosKosan404Scenario.id,
    title: kosKosan404Scenario.title,
    tag: `Komedi Deduksi · ${kosKosan404Scenario.minPlayers}–${kosKosan404Scenario.maxPlayers} Pemain`,
    desc: kosKosan404Scenario.subtitle,
  },
  {
    id: 'werewolf',
    title: 'Werewolf Desa Kabut',
    tag: 'Deduksi Klasik · 5–12 Pemain',
    desc: 'Temukan serigala berwujud manusia sebelum fajar terakhir.',
  },
];

const PERSONA_OPTIONS = [
  { id: 'THE_HOST', label: 'The Host', desc: 'Tegang & dramatis' },
  { id: 'SI_PALING_TAHU', label: 'Si Paling Tahu', desc: 'Sarkas & menyindir' },
  { id: 'DETEKTIF', label: 'Detektif', desc: 'Analitis & investigatif' },
  { id: 'CHAOS', label: 'Chaos', desc: 'Absurd & penuh komedi' },
];

export default function CreateRoomPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { saveSession } = useSession();

  const [nickname, setNickname] = useState('');
  const [scenario, setScenario] = useState(
    () => SCENARIO_OPTIONS.find(({ id }) => id === searchParams.get('scenario'))?.id ?? kosKosan404Scenario.id,
  );
  const [persona, setPersona] = useState('THE_HOST');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!nickname.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('create-room', {
        body: {
          nickname: nickname.trim(),
          scenario,
          narrator_persona: persona,
        },
      });

      if (fnError) throw new Error(fnError.message);
      if (data?.error) throw new Error(data.error);

      saveSession({
        room_code: data.room.room_code,
        player_id: data.player.id,
        session_token: data.session_token,
        nickname: nickname.trim(),
      });

      navigate(`/room/${data.room.room_code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat room.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-atmospheric text-rame-text px-5 py-8 flex flex-col justify-between max-w-lg mx-auto">
      <div className="space-y-6">
        {/* Top Bar */}
        <header className="flex items-center justify-between">
          <Link
            to="/"
            className="min-h-[44px] px-3.5 rounded-xl glass-panel hover:bg-white/10 inline-flex items-center gap-2 text-xs font-semibold text-rame-muted hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Beranda</span>
          </Link>

          <span className="font-display text-2xl tracking-wider text-white">
            RAME<span className="text-amber-400">.</span>
          </span>
        </header>

        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2em] uppercase text-amber-300">
            <Crown className="w-3.5 h-3.5" />
            <span>HOST SETUP</span>
          </span>
          <h1 className="font-display text-4xl sm:text-5xl tracking-wide text-white leading-none">
            BUAT ROOM BARU
          </h1>
          <p className="text-xs text-rame-muted">
            Atur skenario dan gaya bicara AI Game Master sebelum membagikan kode ke temanmu.
          </p>
        </div>

        <form onSubmit={handleCreate} className="space-y-5">
          {/* Input Nickname */}
          <div className="glass-panel rounded-2xl p-4 space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-rame-secondary">
              Nama Panggilan Kamu (Host)
            </label>
            <input
              type="text"
              maxLength={18}
              required
              placeholder="Contoh: Safii"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-black/50 border border-white/10 focus:border-amber-400/70 focus:outline-none text-sm font-semibold text-white placeholder:text-rame-muted/50"
            />
          </div>

          {/* Pilihan Skenario */}
          <div className="space-y-2.5">
            <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rame-secondary">
              <Users className="w-3.5 h-3.5 text-amber-400" />
              <span>Pilih Skenario</span>
            </label>
            <div className="grid grid-cols-1 gap-2.5">
              {SCENARIO_OPTIONS.map((item) => {
                const active = scenario === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setScenario(item.id)}
                    className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                      active
                        ? 'bg-violet-950/50 border-amber-400/70 shadow-[0_0_25px_-8px_rgba(245,158,11,0.4)]'
                        : 'glass-panel border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-2xl tracking-wide text-white">
                        {item.title}
                      </span>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-black/50 text-amber-300 border border-white/10">
                        {item.tag}
                      </span>
                    </div>
                    <p className="text-xs text-rame-muted mt-1">{item.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pilihan Persona AI */}
          <div className="space-y-2.5">
            <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rame-secondary">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Karakter AI Narator</span>
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {PERSONA_OPTIONS.map((p) => {
                const active = persona === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPersona(p.id)}
                    className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                      active
                        ? 'bg-rame-primary/20 border-rame-primary text-white'
                        : 'glass-panel border-white/10 text-rame-muted hover:text-white'
                    }`}
                  >
                    <span className="block text-xs font-extrabold text-white">{p.label}</span>
                    <span className="block text-[11px] text-rame-muted mt-0.5">{p.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rame-danger/15 border border-rame-danger/30 text-xs text-rame-danger">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !nickname.trim()}
            className="w-full min-h-[54px] rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 disabled:opacity-50 text-[#120E1A] font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_8px_30px_-6px_rgba(245,158,11,0.5)] transition cursor-pointer"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Buka Lobby Room'}
          </button>
        </form>
      </div>
    </div>
  );
}
