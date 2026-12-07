import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useSession } from '../hooks/useSession';

export default function JoinRoomPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { saveSession } = useSession();

  const [roomCode, setRoomCode] = useState(searchParams.get('code')?.toUpperCase() ?? '');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (roomCode.trim().length < 4) {
      setError('Masukkan kode room yang valid.');
      return;
    }
    if (nickname.trim().length < 2) {
      setError('Nickname minimal 2 karakter.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('join-room', {
        body: {
          room_code: roomCode.trim().toUpperCase(),
          nickname: nickname.trim(),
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
      setError(err instanceof Error ? err.message : 'Gagal bergabung ke room.');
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
        <h1 className="text-2xl font-bold">Gabung ke Room</h1>
        <p className="text-sm text-rame-muted mt-1">
          Masukkan kode 5 huruf dari layar Host atau scan QR Code.
        </p>
      </div>

      <form onSubmit={handleJoin} className="space-y-5">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-rame-muted">
            Kode Room
          </label>
          <input
            type="text"
            maxLength={6}
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            placeholder="RAME4"
            className="w-full min-h-[54px] bg-rame-card border border-white/10 rounded-xl px-4 text-center text-2xl font-black tracking-[0.25em] uppercase text-rame-primary placeholder:text-rame-muted/30 focus:outline-none focus:border-rame-primary"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-rame-muted">
            Nickname Kamu
          </label>
          <input
            type="text"
            maxLength={16}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Nama panggilanmu"
            className="w-full min-h-[48px] bg-rame-card border border-white/10 rounded-xl px-4 text-rame-text placeholder:text-rame-muted/50 focus:outline-none focus:border-rame-primary"
          />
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
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Masuk Lobby'}
        </button>
      </form>
    </div>
  );
}