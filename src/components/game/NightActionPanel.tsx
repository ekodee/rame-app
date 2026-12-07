import { useState } from 'react';
import { Moon, CheckCircle2, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { PublicPlayer, RoleDefinition } from '../../core/types/game';

interface NightActionPanelProps {
  roomId: string;
  sessionToken: string;
  currentPlayer: PublicPlayer;
  alivePlayers: PublicPlayer[];
  roleDef: RoleDefinition;
}

export default function NightActionPanel({
  roomId,
  sessionToken,
  currentPlayer,
  alivePlayers,
  roleDef,
}: NightActionPanelProps) {
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!currentPlayer.is_alive) {
    return (
      <div className="bg-rame-card border border-white/10 rounded-2xl p-5 text-center space-y-1">
        <p className="text-sm font-semibold text-rame-danger">Kamu Sudah Tereliminasi</p>
        <p className="text-xs text-rame-muted">
          Tetap diam dan amati jalannya permainan hingga selesai.
        </p>
      </div>
    );
  }

  if (!roleDef.nightAction) {
    return (
      <div className="bg-rame-card border border-white/10 rounded-2xl p-5 text-center space-y-2">
        <Moon className="w-6 h-6 text-rame-secondary mx-auto" />
        <p className="text-sm font-semibold">Waktunya Tidur & Menunggu</p>
        <p className="text-xs text-rame-muted">
          Peranmu tidak memiliki aksi khusus di malam hari. Tetap tundukkan kepala dan jangan bersuara.
        </p>
      </div>
    );
  }

  const eligibleTargets = alivePlayers.filter((p) =>
    roleDef.nightAction === 'INVESTIGATE' ? p.id !== currentPlayer.id : true
  );

  async function handleConfirm(skip = false) {
    if (!skip && !selectedTarget) return;
    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('submit-action', {
        headers: { 'x-session-token': sessionToken },
        body: {
          room_id: roomId,
          kind: 'NIGHT_ACTION',
          action_type: skip ? 'SKIP' : roleDef.nightAction,
          target_player_id: skip ? null : selectedTarget,
        },
      });

      if (fnError) throw new Error(fnError.message);
      if (data?.error) throw new Error(data.error);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim aksi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-rame-card border border-rame-primary/30 rounded-2xl p-5 space-y-4">
      <div className="space-y-1">
        <span className="text-xs font-bold uppercase tracking-wider text-rame-primary flex items-center gap-1.5">
          <Moon className="w-3.5 h-3.5" /> Aksi Malam — {roleDef.name}
        </span>
        <p className="text-xs text-rame-muted">{roleDef.actionPrompt}</p>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {eligibleTargets.map((target) => {
          const isSelected = selectedTarget === target.id;
          return (
            <button
              key={target.id}
              type="button"
              onClick={() => {
                setSelectedTarget(target.id);
                setSubmitted(false);
              }}
              className={`min-h-[46px] px-4 rounded-xl border text-left text-sm font-medium flex items-center justify-between transition cursor-pointer ${
                isSelected
                  ? 'bg-rame-primary/20 border-rame-primary text-white'
                  : 'bg-rame-bg/60 border-white/10 text-rame-text hover:border-white/25'
              }`}
            >
              <span>
                {target.nickname} {target.id === currentPlayer.id && '(Diri Sendiri)'}
              </span>
              {isSelected && <CheckCircle2 className="w-4 h-4 text-rame-primary" />}
            </button>
          );
        })}
      </div>

      {error && <p className="text-xs text-rame-danger">{error}</p>}

      {submitted ? (
        <div className="p-3 rounded-xl bg-rame-success/15 border border-rame-success/30 text-xs text-rame-success text-center font-medium">
          Aksi rahasiamu terkunci! Menunggu pemain lain...
        </div>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={!selectedTarget || loading}
            onClick={() => handleConfirm(false)}
            className="flex-1 min-h-[48px] bg-rame-primary hover:bg-rame-primary/90 disabled:opacity-40 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Kunci Pilihan'}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleConfirm(true)}
            className="min-h-[48px] px-4 bg-white/5 hover:bg-white/10 text-xs text-rame-muted font-semibold rounded-xl cursor-pointer"
          >
            Lewati
          </button>
        </div>
      )}
    </div>
  );
}