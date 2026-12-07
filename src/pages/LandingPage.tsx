import { useNavigate } from 'react-router-dom';
import { Users, Sparkles, ShieldAlert, ArrowRight, LogIn } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-rame-bg text-rame-text flex flex-col justify-between p-6 max-w-md mx-auto">
      <header className="pt-4 flex items-center justify-between">
        <span className="text-2xl font-black tracking-tight text-rame-primary">
          RAME<span className="text-rame-text">.</span>
        </span>
        <span className="text-xs font-medium px-3 py-1 rounded-full bg-rame-card border border-white/10 text-rame-secondary">
          MVP v1.0
        </span>
      </header>

      <main className="my-auto py-8 space-y-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-rame-secondary">
            One Room. Many Games. Unlimited Chaos.
          </p>
          <h1 className="text-4xl font-extrabold leading-tight">
            Kumpul Bareng, <br />
            <span className="text-rame-primary">Ungkap Rahasia.</span>
          </h1>
          <p className="text-sm text-rame-muted leading-relaxed">
            Platform party game tatap muka dengan AI Game Master. Tanpa install aplikasi, tanpa login—langsung main pakai HP masing-masing.
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => navigate('/create')}
            className="w-full min-h-[52px] bg-rame-primary hover:bg-rame-primary/90 text-white font-semibold rounded-xl px-5 flex items-center justify-between transition cursor-pointer"
          >
            <span>Buat Room Baru</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          <button
            onClick={() => navigate('/join')}
            className="w-full min-h-[52px] bg-rame-card hover:bg-white/5 border border-white/10 text-rame-text font-semibold rounded-xl px-5 flex items-center justify-between transition cursor-pointer"
          >
            <span>Gabung ke Room</span>
            <LogIn className="w-5 h-5 text-rame-secondary" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 pt-2">
          <div className="bg-rame-card border border-white/10 rounded-2xl p-3.5 space-y-1.5">
            <Users className="w-5 h-5 text-rame-primary" />
            <p className="text-xs font-semibold">5–12 Pemain</p>
            <p className="text-[11px] text-rame-muted">Satu ruangan</p>
          </div>
          <div className="bg-rame-card border border-white/10 rounded-2xl p-3.5 space-y-1.5">
            <Sparkles className="w-5 h-5 text-rame-secondary" />
            <p className="text-xs font-semibold">AI Narrator</p>
            <p className="text-[11px] text-rame-muted">4 kepribadian</p>
          </div>
          <div className="bg-rame-card border border-white/10 rounded-2xl p-3.5 space-y-1.5">
            <ShieldAlert className="w-5 h-5 text-rame-danger" />
            <p className="text-xs font-semibold">Secret Role</p>
            <p className="text-[11px] text-rame-muted">Anti bocor</p>
          </div>
        </div>
      </main>

      <footer className="pb-2 text-center text-xs text-rame-muted">
        RAME. Your Friends. Your Secrets. Your Game.
      </footer>
    </div>
  );
}