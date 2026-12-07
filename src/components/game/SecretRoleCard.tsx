import { useState } from 'react';
import { Eye, EyeOff, Shield, Skull, Search, Users } from 'lucide-react';
import type { PlayerSecret, RoleDefinition } from '../../core/types/game';

interface SecretRoleCardProps {
  secret: PlayerSecret;
  roleDef: RoleDefinition;
}

export default function SecretRoleCard({ secret, roleDef }: SecretRoleCardProps) {
  const [revealed, setRevealed] = useState(false);

  const isCriminal = secret.team === 'CRIMINAL';
  const teammates = secret.secret_intel?.teammates ?? [];
  const investigations = secret.secret_intel?.investigations ?? [];

  return (
    <div className="bg-rame-card border border-white/10 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-rame-muted">
          Identitas Rahasia
        </span>
        <span className="text-[11px] text-rame-secondary">
          Tahan tombol untuk intip
        </span>
      </div>

      {revealed ? (
        <div
          className={`p-4 rounded-xl border space-y-3 transition ${
            isCriminal
              ? 'bg-rame-danger/10 border-rame-danger/40'
              : 'bg-rame-success/10 border-rame-success/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <span
                className={`text-[11px] font-bold uppercase tracking-widest ${
                  isCriminal ? 'text-rame-danger' : 'text-rame-success'
                }`}
              >
                Tim {secret.team}
              </span>
              <h3 className="text-xl font-black text-rame-text">{roleDef.name}</h3>
            </div>
            {isCriminal ? (
              <Skull className="w-7 h-7 text-rame-danger" />
            ) : (
              <Shield className="w-7 h-7 text-rame-success" />
            )}
          </div>

          <p className="text-xs text-rame-text/90 leading-relaxed">
            {roleDef.abilityDescription}
          </p>

          {teammates.length > 0 && (
            <div className="pt-2 border-t border-white/10 space-y-1">
              <p className="text-[11px] font-semibold text-rame-danger flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> Rekan Satu Komplotan:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {teammates.map((t) => (
                  <span
                    key={t.id}
                    className="text-xs px-2.5 py-0.5 rounded-full bg-rame-danger/20 text-rame-text font-medium"
                  >
                    {t.nickname}
                  </span>
                ))}
              </div>
            </div>
          )}

          {investigations.length > 0 && (
            <div className="pt-2 border-t border-white/10 space-y-1">
              <p className="text-[11px] font-semibold text-rame-secondary flex items-center gap-1">
                <Search className="w-3.5 h-3.5" /> Catatan Hasil Investigasi:
              </p>
              <ul className="space-y-1 text-xs">
                {investigations.map((inv, idx) => (
                  <li key={idx} className="flex items-center justify-between bg-black/20 px-2.5 py-1 rounded-lg">
                    <span>Malam #{inv.round}: {inv.target_nickname}</span>
                    <span
                      className={`font-bold ${
                        inv.team === 'CRIMINAL' ? 'text-rame-danger' : 'text-rame-success'
                      }`}
                    >
                      {inv.team}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="p-6 rounded-xl bg-black/30 border border-dashed border-white/15 text-center space-y-1">
          <EyeOff className="w-6 h-6 text-rame-muted mx-auto" />
          <p className="text-sm font-semibold text-rame-muted">Peran Disembunyikan</p>
          <p className="text-[11px] text-rame-muted/70">
            Pastikan layar tidak terlihat oleh teman di sebelahmu
          </p>
        </div>
      )}

      <button
        type="button"
        onMouseDown={() => setRevealed(true)}
        onMouseUp={() => setRevealed(false)}
        onMouseLeave={() => setRevealed(false)}
        onTouchStart={() => setRevealed(true)}
        onTouchEnd={() => setRevealed(false)}
        className="w-full min-h-[48px] bg-rame-primary/20 hover:bg-rame-primary/30 active:bg-rame-primary active:text-white border border-rame-primary/40 text-rame-secondary font-semibold rounded-xl flex items-center justify-center gap-2 transition select-none cursor-pointer"
      >
        <Eye className="w-4 h-4" />
        <span>{revealed ? 'Lepas untuk Menyembunyikan' : 'Tahan untuk Lihat Peran'}</span>
      </button>
    </div>
  );
}