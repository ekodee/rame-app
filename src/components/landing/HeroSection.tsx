import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SCENARIOS } from '../../games/the-impostor/roles';

const scenario = SCENARIOS.kos_kosan_404;

export default function HeroSection() {
  return (
    <section className="landing-hero" aria-labelledby="landing-title">
      <div className="landing-hero-art">
        <img
          src={`${import.meta.env.BASE_URL}landing/sigmakos-hero.jpg`}
          alt="Satpam Sigmakos menyorot dua jepitan kosong di jemuran"
          width="1500"
          height="1000"
          fetchPriority="high"
        />
      </div>
      <div className="landing-shell landing-hero-inner">
        <div className="landing-hero-content">
          <p className="landing-kicker">Party game tatap muka</p>
          <h1 id="landing-title"><span>Maling </span><span>Kancut</span></h1>
          <p className="landing-hero-copy">
            Kancutnya hilang. Jepitannya masih ada.
            <br />Semua ngaku tidur.
          </p>
          <div className="landing-hero-actions">
            <Link to={`/create?scenario=${scenario.id}`} className="landing-button landing-button-primary">
              Buat Room <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/join" className="landing-button landing-button-outline">
              Gabung
            </Link>
          </div>
          <p className="landing-hero-meta">Sigmakos <span aria-hidden="true">/</span> {scenario.minPlayers}–{scenario.maxPlayers} pemain</p>
        </div>
      </div>
    </section>
  );
}
