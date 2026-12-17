import { useState } from 'react';
import { Eye, EyeOff, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { PlayerSecret } from '../../core/types/game';

interface RoleDefinition {
  id: string;
  name: string;
  team: 'VILLAGE' | 'CRIMINAL' | string;
  description: string;
}

interface SecretRoleCardProps {
  secret: PlayerSecret;
  roleDef: RoleDefinition;
}

const ROLE_ARTWORK: Record<string, string> = {
  maling: 'https://placehold.co/600x800/2E1020/FDA4AF?text=MALING+KOS',
  kaki_tangan: 'https://placehold.co/600x800/261036/E879F9?text=KAKI+TANGAN',
  ketua_kos: 'https://placehold.co/600x800/1E1438/C4B5FD?text=KETUA+KOS',
  satpam: 'https://placehold.co/600x800/0E2926/6EE7B7?text=SATPAM+KOS',
  penghuni_kos: 'https://placehold.co/600x800/1A1E2E/93C5FD?text=PENGHUNI+KOS',
};

export default function SecretRoleCard({ secret, roleDef }: SecretRoleCardProps) {
  const [revealed, setRevealed] = useState(false);
  const isCriminal = roleDef.team === 'CRIMINAL' || roleDef.team === 'WEREWOLF';
  const artwork = roleDef.name === 'Maling Kancut'
    ? 'https://placehold.co/600x800/2E1020/FDA4AF?text=MALING+KANCUT'
    : ROLE_ARTWORK[roleDef.id] ??
      `https://placehold.co/600x800/1E1438/C4B5FD?text=${encodeURIComponent(roleDef.name)}`;

  return (
    <div
      onPointerDown={() => setRevealed(true)}
      onPointerUp={() => setRevealed(false)}
      onPointerLeave={() => setRevealed(false)}
      onPointerCancel={() => setRevealed(false)}
      className={`select-none rounded-2xl border-2 p-4 transition-all duration-200 cursor-pointer ${
        revealed
          ? isCriminal
            ? 'bg-gradient-to-b from-rose-950/90 to-[#110C16] border-rose-400/80 glow-crimson'
            : 'bg-gradient-to-b from-violet-950/90 to-[#110C16] border-amber-400/75 glow-violet'
          : 'glass-panel border-white/15 hover:border-amber-400/40'
      }`}
    >
      {!revealed ? (
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
              <EyeOff className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] font-bold tracking-widest uppercase text-amber-300">
                IDENTITAS RAHASIA
              </span>
              <span className="text-sm font-bold text-white">
                Tahan Kartu untuk Mengintip Peran
              </span>
            </div>
          </div>
          <Eye className="w-4 h-4 text-rame-muted" />
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <img
            src={artwork}
            alt={roleDef.name}
            draggable={false}
            className="w-20 h-28 rounded-xl object-cover object-top border border-white/20 shrink-0"
          />
          <div className="space-y-1.5 flex-1">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-widest uppercase px-2 py-0.5 rounded-full bg-black/50">
              {isCriminal ? (
                <>
                  <ShieldAlert className="w-3 h-3 text-rose-400" />
                  <span className="text-rose-300">KUBU PENGKHIANAT</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-300">KUBU WARGA</span>
                </>
              )}
            </div>

            <h3 className="font-display text-3xl tracking-wide text-white leading-none">
              {roleDef.name}
            </h3>

            <p className="text-xs text-rame-text/90 leading-relaxed">
              {roleDef.description}
            </p>

            {secret.secret_intel && (
              <p className="text-[11px] text-amber-300 bg-black/45 px-2.5 py-1.5 rounded-lg border border-amber-400/20">
                {String(secret.secret_intel)}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
