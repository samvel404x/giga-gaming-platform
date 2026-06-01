import React from 'react';
import { ArrowRight, SkipForward } from 'lucide-react';

function CrawlingMascot() {
  return (
    <svg className="intro-mascot" viewBox="0 0 120 62" aria-hidden="true">
      <path d="M10 42C24 10 70 7 96 31C112 46 98 60 72 51C47 43 31 48 17 57" />
      <circle cx="84" cy="28" r="5" />
      <path d="M35 26L18 14M48 19L42 3M64 18L76 4M75 42L101 58M54 43L44 60" />
    </svg>
  );
}

export default function Intro({ onEnter }) {
  return (
    <section className="intro">
      <div className="intro__cinematic">
        <video
          aria-hidden="true"
          autoPlay
          loop
          muted
          playsInline
          poster="https://cdn.akamai.steamstatic.com/steam/apps/730/library_hero.jpg"
        >
          <source src="https://cdn.akamai.steamstatic.com/steam/apps/256972298/movie_max.mp4?t=1696005467" type="video/mp4" />
        </video>
      </div>
      <div className="intro__vignette" />
      <div className="intro__grid" />
      <div className="particle-field">
        {Array.from({ length: 42 }, (_, index) => (
          <span key={index} style={{ '--i': index }} />
        ))}
      </div>
      <div className="intro__content">
        <div className="intro-logo">
          <span>GIGA</span>
          <CrawlingMascot />
        </div>
        <p>Premium esports and game intelligence platform</p>
        <div className="intro__actions">
          <button className="primary-button" type="button" onClick={onEnter}>
            Enter Platform <ArrowRight size={18} />
          </button>
          <button className="ghost-button" type="button" onClick={onEnter}>
            Skip Intro <SkipForward size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
