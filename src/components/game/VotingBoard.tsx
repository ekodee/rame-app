import { useState } from 'react';
import { Vote, CheckCircle2, Loader2, Ban } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { PublicPlayer } from '../../core/types/game';

interface VotingBoardProps {
  roomId: string;
  sessionToken: string;
  currentPlayer: PublicPlayer;
  alivePlayers: PublicPlayer[];
}

export default function VotingBoard({
  roomId,
  sessionToken,
  currentPlayer,
  alivePlayers,
}: VotingBoardProps) {
  const [selectedId, setSelectedId] = useState<string | 'SKIP' | null>(null);
  const [voted, setVoted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!currentPlayer.is_alive) {
    return (
      <div className="bg-rame-card border border-white/10 rounded-2xl p-5 text-center space-y-1">
        <p className="text-sm font-semibold text-rame-danger">Hak Suara Tidak Aktif</p>
        <p className="text-xs text-rame-muted">Pemain yang tereliminasi tidak dapat mengikuti voting.</p>
      </div>
    );
  }

  async function submitVote() {
    if (!selectedId) return;
    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('submit-action', {
        headers: { 'x-session-token': sessionToken },
        body: {
          room_id: roomId,
          kind: 'VOTE',
          target_player_id: selectedId === 'SKIP' ? null : selectedId,
        },
      });

      if (fnError) throw new Error(fnError.message);
      if (data?.error) throw new Error(data.error);
      setVoted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim voting.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-rame-card border border-rame-danger/30 rounded-2xl p-5 space-y-4">
      <div className="space-y-1">
        <span className="text-xs font-bold uppercase tracking-wider text-rame-danger flex items-center gap-1.5">
          <Vote className="w-3.5 h-3.5" /> Voting Eliminasi
        </span>
        <p className="text-xs text-rame-muted">
          Pilih satu orang yang menurutmu paling mencurigakan untuk dieliminasi.
        </p>
      </div>

      <div className="space-y-2">
        {alivePlayers.map((p) => {
          const isSelected = selectedId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedId(p.id);
                setVoted(false);
              }}
              className={`w-full min-h-[46px] px-4 rounded-xl border text-left text-sm font-medium flex items-center justify-between transition cursor-pointer ${
                isSelected
                  ? 'bg-rame-danger/20 border-rame-danger text-white'
                  : 'bg-rame-bg/60 border-white/10 text-rame-text hover:border-white/25'
              }`}
            >
              <span>
                {p.nickname} {p.id === currentPlayer.id && '(Kamu)'}
              </span>
              {isSelected && <CheckCircle2 className="w-4 h-4 text-rame-danger" />}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            setSelectedId('SKIP');
            setVoted(false);
          }}
          className={`w-full min-h-[46px] px-4 rounded-xl border text-left text-sm font-medium flex items-center justify-between transition cursor-pointer ${
            selectedId === 'SKIP'
              ? 'bg-white/15 border-white/40 text-white'
              : 'bg-rame-bg/40 border-white/10 text-rame-muted hover:border-white/25'
          }`}
        >
          <span className="flex items-center gap-2">
            <Ban className="w-4 h-4" /> Lewati Voting (Abstain)
          </span>
          {selectedId === 'SKIP' && <CheckCircle2 className="w-4 h-4 text-white" />}
        </button>
      </div>

      {error && <p className="text-xs text-rame-danger">{error}</p>}

      {voted ? (
        <div className="p-3 rounded-xl bg-rame-success/15 border border-rame-success/30 text-xs text-rame-success text-center font-medium">
          Suaramu sudah masuk! Menunggu Host menutup sesi voting...
        </div>
      ) : (
        <button
          type="button"
          disabled={!selectedId || loading}
          onClick={submitVote}
          className="w-full min-h-[48px] bg-rame-danger hover:bg-rame-danger/90 disabled:opacity-40 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Kirim Suara'}
        </button>
      )}
    </div>
  );
}