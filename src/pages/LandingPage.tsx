import { ArrowDown, ArrowRight, Clock3, DoorOpen, ScanLine, UsersRound, Vote } from 'lucide-react';
import { Link } from 'react-router-dom';
import HeroSection from '../components/landing/HeroSection';
import { SCENARIOS } from '../games/the-impostor/roles';
import './LandingPage.css';

const scenarioCards = [
  {
    ...SCENARIOS.kos_kosan_404,
    category: 'Komedi misteri',
    image: 'sigmakos-courtyard.jpg',
    description: 'Satu kancut raib tiap pagi. Cari tahu siapa yang mondar-mandir dekat jemuran.',
  },
  {
    ...SCENARIOS.werewolf,
    category: 'Horor klasik',
    image: 'werewolf-village.jpg',
    description: 'Di desa yang tertutup kabut, sebagian warga menyembunyikan siapa mereka setelah gelap.',
  },
];

const gameSteps = [
  {
    icon: DoorOpen,
    title: 'Masuk satu room',
    description: 'Satu orang jadi host. Teman yang lain gabung lewat kode atau pindai QR dari HP masing-masing.',
  },
  {
    icon: ScanLine,
    title: 'Intip peranmu',
    description: 'Tahan kartu untuk melihat peran rahasiamu. Saat malam tiba, peran tertentu bisa memilih aksi.',
  },
  {
    icon: Vote,
    title: 'Adu alibi dan voting',
    description: 'Dengarkan kabar pagi dari narator, debat langsung, lalu pilih orang yang paling kamu curigai.',
  },
];

export default function LandingPage() {
  return (
    <div className="rame-landing">
      <header className="landing-header">
        <div className="landing-shell landing-nav">
          <Link to="/" className="landing-wordmark" aria-label="RAME, beranda">
            RAME<span>.</span>
          </Link>
          <nav aria-label="Navigasi beranda" className="landing-nav-links">
            <a href="#scenarios">Skenario</a>
            <a href="#how-to-play">Cara Main</a>
          </nav>
          <Link to="/join" className="landing-button landing-button-small landing-button-outline">
            Gabung Room <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main>
        <HeroSection />

        <section id="scenarios" className="landing-catalog" aria-labelledby="scenarios-heading">
          <div className="landing-shell">
            <div className="landing-section-heading">
              <h2 id="scenarios-heading">Pilih skenariomu</h2>
              <ArrowDown size={26} aria-hidden="true" />
            </div>
            <div className="landing-scenario-grid">
              {scenarioCards.map((scenario) => (
                <article className="landing-scenario" key={scenario.id}>
                  <Link
                    className="landing-scenario-link"
                    to={`/create?scenario=${scenario.id}`}
                    aria-label={`Buat room ${scenario.title}`}
                  >
                    <div className="landing-scenario-art">
                      <img
                        src={`${import.meta.env.BASE_URL}landing/${scenario.image}`}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        width="1100"
                        height="733"
                      />
                    </div>
                    <div className="landing-scenario-body">
                      <div>
                        <p className="landing-kicker">{scenario.category}</p>
                        <h3>{scenario.title}</h3>
                      </div>
                      <span className="landing-scenario-arrow"><ArrowRight size={21} aria-hidden="true" /></span>
                      <p className="landing-scenario-description">{scenario.description}</p>
                      <div className="landing-scenario-meta">
                        <span><UsersRound size={16} aria-hidden="true" /> {scenario.minPlayers}–{scenario.maxPlayers} pemain</span>
                        <span><Clock3 size={16} aria-hidden="true" /> {scenario.estimatedDuration}</span>
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-to-play" className="landing-guide" aria-labelledby="guide-heading">
          <div className="landing-shell">
            <div className="landing-section-heading">
              <h2 id="guide-heading">Cara main</h2>
              <p>Siapkan HP dan kumpulkan temanmu.</p>
            </div>
            <ol className="landing-guide-grid">
              {gameSteps.map(({ icon: Icon, title, description }) => (
                <li className="landing-guide-step" key={title}>
                  <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-shell landing-footer-content">
          <Link to="/" className="landing-wordmark" aria-label="RAME, beranda">
            RAME<span>.</span>
          </Link>
          <Link to="/create" className="landing-button landing-button-primary">
            Buat Room <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </footer>
    </div>
  );
}
