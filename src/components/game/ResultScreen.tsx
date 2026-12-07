import { Trophy, RotateCcw, Home, Loader2 } from 'lucide-react';
import type { PlayerSecret, PublicPlayer, Room, ScenarioConfig } from '../../core/types/game';

interface ResultScreenProps {
  room: Room;
  players: PublicPlayer[];
  allSecrets: PlayerSecret[];
  scenarioConfig: ScenarioConfig;
  isHost: boolean;
  restarting: boolean;
  onPlayAgain: () => void;
  onExit: () => void;
}

export default function ResultScreen({
  room,
  players,
  allSecrets,
  scenarioConfig,
  isHost,
  restarting,
  onPlayAgain,
  onExit,
}: ResultScreenProps) {
  const winningTeam = (room.last_phase_summary?.winning_team as string) ?? 'RESIDENT';
  const isResidentWin = winningTeam === 'RESIDENT';
  const secretMap = new Map(allSecrets.map((s) => [s.player_id, s]));

  return (
    <div className="space-y-6">
      <div
        className={`rounded-2xl p-6 border text-center space-y-2 ${
          isResidentWin
            ? 'bg-rame-success/15 border-rame-success/40'
            : 'bg-rame-danger/15 border-rame-danger/40'
        }`}
      >
        <Trophy
          className={`w-10 h-10 mx-auto ${
            isResidentWin ? 'text-rame-success' : 'text-rame-danger'
          }`}
        />
        <p className="text-xs font-bold uppercase tracking-widest text-rame-muted">
          Permainan Berakhir
        </p>
        <h2 className="text-2xl font-black">
          {isResidentWin ? 'Tim Resident Menang!' : 'Tim Criminal Menang!'}
        </h2>
        {room.public_narrative && (
          <p className="text-xs text-rame-text/80 leading-relaxed pt-1">
            {room.public_narrative}
          </p>
        )}
      </div>

      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-rame-muted">
          Pengungkapan Identitas Pemain
        </h3>
        <div className="bg-rame-card border border-white/10 rounded-2xl divide-y divide-white/5">
          {players.map((p) => {
            const sec = secretMap.get(p.id);
            const roleDef = sec ? scenarioConfig.roles[sec.role_id] : null;
            const isCrim = sec?.team === 'CRIMINAL';

            return (
              <div key={p.id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">
                    {p.nickname}{' '}
                    {!p.is_alive && (
                      <span className="text-[11px] text-rame-muted font-normal">(Tereliminasi)</span>
                    )}
                  </p>
                  <p className="text-xs text-rame-muted">{roleDef?.name ?? 'Memuat...'}</p>
                </div>
                {sec && (
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                      isCrim
                        ? 'bg-rame-danger/20 text-rame-danger'
                        : 'bg-rame-success/20 text-rame-success'
                    }`}
                  >
                    {sec.team}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 pt-2">
        {isHost && (
          <button
            type="button"
            disabled={restarting}
            onClick={onPlayAgain}
            className="w-full min-h-[50px] bg-rame-primary hover:bg-rame-primary/90 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {restarting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <RotateCcw className="w-4 h-4" />
                <span>Main Lagi (Acak Role Baru)</span>
              </>
            )}
          </button>
        )}
        <button
          type="button"
          onClick={onExit}
          className="w-full min-h-[48px] bg-rame-card hover:bg-white/5 border border-white/10 text-rame-text font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </button>
      </div>
    </div>
  );
}