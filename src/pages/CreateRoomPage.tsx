import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useSession } from '../hooks/useSession';
import type { NarratorPersona, ScenarioId } from '../core/types/game';

const PERSONAS: { id: NarratorPersona; label: string; desc: string }[] = [
  { id: 'THE_HOST', label: 'The Host', desc: 'Serius, misterius, dan dramatis' },
  { id: 'SI_PALING_TAHU', label: 'Si Paling Tahu', desc: 'Sarkastik, jenaka, suka menyindir' },
  { id: 'DETEKTIF', label: 'Detektif', desc: 'Analitis, tenang, fokus kronologi' },
  { id: 'CHAOS', label: 'Chaos', desc: 'Absurd, heboh, gaya tongkrongan' },
];

export default function CreateRoomPage() {
  const navigate = useNavigate();
  const { saveSession } = useSession();

  const [nickname, setNickname] = useState('');
  const [scenario, setScenario] = useState<ScenarioId>('kos_kosan_404');
  const [persona, setPersona] = useState<NarratorPersona>('THE_HOST');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (nickname.trim().length < 2) {
      setError('Nickname minimal 2 karakter.');
      return;
    }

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
        nickname: data.player.nickname,
      });

      navigate(`/room/${data.room.room_code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat room.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-rame-bg text-rame-text p-6 max-w-md mx-auto flex flex-col">
      <button
        onClick={() => navigate('/')}
        className="min-h-[44px] inline-flex items-center gap-2 text-sm text-rame-muted hover:text-rame-text w-fit cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali</span>
      </button>

      <div className="mt-4 mb-6">
        <h1 className="text-2xl font-bold">Buat Room Baru</h1>
        <p className="text-sm text-rame-muted mt-1">
          Atur skenario dan gaya narator AI untuk tongkronganmu.
        </p>
      </div>

      <form onSubmit={handleCreate} className="space-y-6 flex-1">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-rame-muted">
            Nickname Kamu (Host)
          </label>
          <input
            type="text"
            maxLength={16}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Contoh: BangSafii"
            className="w-full min-h-[48px] bg-rame-card border border-white/10 rounded-xl px-4 text-rame-text placeholder:text-rame-muted/50 focus:outline-none focus:border-rame-primary"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-rame-muted">
            Pilih Skenario (The Impostor)
          </label>
          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={() => setScenario('kos_kosan_404')}
              className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                scenario === 'kos_kosan_404'
                  ? 'bg-rame-primary/15 border-rame-primary'
                  : 'bg-rame-card border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">Kos-Kosan 404</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-rame-primary/20 text-rame-secondary">
                  Populer
                </span>
              </div>
              <p className="text-xs text-rame-muted mt-1">
                Temukan Maling & Kaki Tangan sebelum barang seluruh penghuni kos habis.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setScenario('werewolf')}
              className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                scenario === 'werewolf'
                  ? 'bg-rame-primary/15 border-rame-primary'
                  : 'bg-rame-card border-white/10 hover:border-white/20'
              }`}
            >
              <span className="font-bold text-sm block">Werewolf Klasik</span>
              <p className="text-xs text-rame-muted mt-1">
                Teror malam di desa berkabus. Warga vs Werewolf & Minion.
              </p>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-rame-muted flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-rame-secondary" />
            <span>Kepribadian AI Game Master</span>
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPersona(p.id)}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  persona === p.id
                    ? 'bg-rame-primary/15 border-rame-primary'
                    : 'bg-rame-card border-white/10 hover:border-white/20'
                }`}
              >
                <p className="font-semibold text-xs">{p.label}</p>
                <p className="text-[11px] text-rame-muted mt-0.5 leading-snug">{p.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rame-danger/15 border border-rame-danger/30 text-xs text-rame-danger">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[52px] bg-rame-primary hover:bg-rame-primary/90 disabled:opacity-50 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Buat Room Sekarang'}
        </button>
      </form>
    </div>
  );
}