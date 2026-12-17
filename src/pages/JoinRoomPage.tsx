import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, Hash, Loader2, LogIn } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useSession } from '../hooks/useSession';

export default function JoinRoomPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { saveSession } = useSession();

  const [roomCode, setRoomCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const codeFromUrl = searchParams.get('code');
    if (codeFromUrl) {
      setRoomCode(codeFromUrl.trim().toUpperCase());
    }
  }, [searchParams]);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    const cleanCode = roomCode.trim().toUpperCase();
    if (!cleanCode || !nickname.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('join-room', {
        body: {
          room_code: cleanCode,
          nickname: nickname.trim(),
        },
      });

      if (fnError) throw new Error(fnError.message);
      if (data?.error) throw new Error(data.error);

      saveSession({
        room_code: cleanCode,
        player_id: data.player.id,
        session_token: data.session_token,
        nickname: nickname.trim(),
      });

      navigate(`/room/${cleanCode}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal bergabung ke room.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-atmospheric text-rame-text px-5 py-8 flex flex-col justify-between max-w-lg mx-auto">
      <div className="space-y-6">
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
            <Hash className="w-3.5 h-3.5" />
            <span>GABUNG PERMAINAN</span>
          </span>
          <h1 className="font-display text-4xl sm:text-5xl tracking-wide text-white leading-none">
            MASUK KE LOBBY
          </h1>
          <p className="text-xs text-rame-muted">
            Masukkan 5 huruf kode room yang tampil di layar HP Host.
          </p>
        </div>

        <form onSubmit={handleJoin} className="space-y-4">
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="space-y-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-rame-secondary">
                Kode Room
              </label>
              <input
                type="text"
                maxLength={6}
                required
                placeholder="ABCDE"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                className="w-full min-h-[56px] px-4 rounded-xl bg-black/60 border border-amber-400/30 focus:border-amber-400 focus:outline-none text-center font-display text-3xl tracking-[0.35em] text-amber-300 uppercase placeholder:text-rame-muted/30"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-rame-secondary">
                Nama Panggilan Kamu
              </label>
              <input
                type="text"
                maxLength={18}
                required
                placeholder="Contoh: Budi"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-black/50 border border-white/10 focus:border-amber-400/70 focus:outline-none text-sm font-semibold text-white placeholder:text-rame-muted/50"
              />
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rame-danger/15 border border-rame-danger/30 text-xs text-rame-danger">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !roomCode.trim() || !nickname.trim()}
            className="w-full min-h-[54px] rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 disabled:opacity-50 text-[#120E1A] font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_8px_30px_-6px_rgba(245,158,11,0.5)] transition cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Gabung Sekarang</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
