import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowLeft, ArrowRight, BarChart3, Bookmark, Clock, Gamepad2, Heart, Play, Signal, Star, Tag, Trophy, Users } from 'lucide-react';
import AnimatedNumber from '../components/AnimatedNumber.jsx';
import GameCard from '../components/GameCard.jsx';
import MediaImage from '../components/MediaImage.jsx';
import MetricChart from '../components/MetricChart.jsx';
import useLiveMetrics from '../hooks/useLiveMetrics.js';
import { formatPrice, formatPlayers, toFavoritePayload } from '../utils/helpers.js';

export default function Home({
  games,
  news,
  deals,
  library,
  favorites,
  settings,
  onNavigate,
  onAddLibrary,
  onToggleFavorite,
}) {
  const heroGames = games.slice(0, 6);
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroDirection, setHeroDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [railPaused, setRailPaused] = useState(false);
  const railRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  const railDirectionRef = useRef(1);
  const liveMetrics = useLiveMetrics();
  const active = heroGames[heroIndex];
  const marketSignals = [
    { label: 'RPG demand', value: '+18.6%', detail: 'Elden Ring, BG3 and Cyberpunk keep leading discovery.' },
    { label: 'FPS heat', value: '+11.2%', detail: 'CS2, Apex and Valorant drive live sessions.' },
    { label: 'Deal velocity', value: '+31', detail: 'Premium discounts are converting faster this week.' },
  ];

  useEffect(() => {
    if (!settings.autoplayHero || paused || settings.motion === 'off') return undefined;
    const timer = window.setInterval(() => {
      setHeroDirection(1);
      setHeroIndex((index) => (index + 1) % heroGames.length);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [heroGames.length, paused, settings.autoplayHero, settings.motion]);

  useEffect(() => {
    if (railPaused || settings.motion !== 'full') return undefined;
    let frameId = 0;
    let last = performance.now();
    const step = (now) => {
      const rail = railRef.current;
      if (rail) {
        const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
        const delta = Math.min(26, now - last) * 0.05 * railDirectionRef.current;
        rail.scrollLeft += delta;
        if (rail.scrollLeft >= maxScroll - 1) railDirectionRef.current = -1;
        if (rail.scrollLeft <= 1) railDirectionRef.current = 1;
      }
      last = now;
      frameId = window.requestAnimationFrame(step);
    };
    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [railPaused, settings.motion]);

  const featured = games.slice(1, 18);
  const marqueeItems = featured;
  const isFavorite = (id) => favorites.some((favorite) => favorite.type === 'game' && favorite.id === id);
  const inLibrary = (id) => library.some((item) => item.id === id);
  const trend = liveMetrics.activityTrend;
  const updatedAt = useMemo(() => liveMetrics.updatedAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), [liveMetrics.updatedAt]);
  const heroTitle = active.id === 'elden-ring' ? 'Elden Ring Shadows Awaken' : active.title;
  const sideStats = [
    { icon: Gamepad2, label: 'Games Owned', value: library.length || 0, meta: '+6 this month', format: 'integer' },
    { icon: Trophy, label: 'Achievements', value: 1248, meta: '64 unlocked', format: 'integer' },
    { icon: Clock, label: 'Hours Played', value: 521, meta: '18.6h this week', suffix: 'h' },
    { icon: Signal, label: 'Peak Rank', value: 14, meta: 'Season 3', prefix: 'Top ', suffix: '%' },
  ];
  const analyticsCards = [
    { icon: Users, label: 'Online Now', value: liveMetrics.onlineNow, delta: '+4.1%', format: 'compact', decimals: 0 },
    { icon: Signal, label: 'Peak Today', value: liveMetrics.peakPlayers, delta: '+10.8%', format: 'compact', decimals: 2 },
    { icon: Gamepad2, label: 'New Titles', value: liveMetrics.newTitles, delta: '+2', format: 'integer' },
    { icon: Tag, label: 'Deals Live', value: liveMetrics.dealsLive, delta: '+5', format: 'integer' },
  ];
  const goHero = (nextIndex, direction = 1) => {
    setHeroDirection(direction);
    setHeroIndex((nextIndex + heroGames.length) % heroGames.length);
  };
  const scrollRail = (direction) => {
    railDirectionRef.current = direction;
    railRef.current?.scrollBy({ left: direction * 360, behavior: settings.motion === 'off' ? 'auto' : 'smooth' });
  };

  return (
    <section className="page page--home">
      <div className="page-title">
        <span>01</span>
        <div>
          <h1>Home</h1>
          <p>Premium game intelligence, live metrics and curated discoveries.</p>
        </div>
      </div>

      <div className="home-layout">
        <section
          className="hero-carousel"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div className="hero-carousel__media-stack" data-direction={heroDirection}>
            {heroGames.map((game, index) => (
              <MediaImage
                key={game.id}
                className={index === heroIndex ? 'is-active' : ''}
                src={game.hero || game.image}
                alt={game.title}
                fallbackLabel={game.title}
              />
            ))}
          </div>
          <div className="hero-carousel__shade" />
          <button className="hero-arrow hero-arrow--left" type="button" onClick={() => goHero(heroIndex - 1, -1)} aria-label="Previous hero">
            <ArrowLeft size={20} />
          </button>
          <button className="hero-arrow hero-arrow--right" type="button" onClick={() => goHero(heroIndex + 1, 1)} aria-label="Next hero">
            <ArrowRight size={20} />
          </button>
          <div className="hero-carousel__content" key={`copy-${active.id}`}>
            <strong>{active.releaseDate}</strong>
            <h2>{heroTitle}</h2>
            <p>{active.description}</p>
            <div className="chip-row">
              {active.genres.slice(0, 3).map((genre) => (
                <span className="chip" key={genre}>
                  {genre}
                </span>
              ))}
            </div>
            <div className="hero-meta">
              <span>
                <Star size={16} fill="currentColor" /> {active.rating}
              </span>
              <span>
                <Users size={16} /> {formatPlayers(active.players)} online
              </span>
              <span>
                <Clock size={16} /> {active.releaseDate}
              </span>
            </div>
            <div className="hero-actions">
              <button className="primary-button" type="button" onClick={() => onNavigate('game', active.id)}>
                <Play size={18} fill="currentColor" /> View Game
              </button>
              <button className="ghost-button" type="button" onClick={() => (inLibrary(active.id) ? onNavigate('library') : onAddLibrary(active))}>
                <Bookmark size={17} /> {inLibrary(active.id) ? 'In Library' : 'Add to Library'}
              </button>
              <button className={`icon-button heart-button ${isFavorite(active.id) ? 'is-active' : ''}`} type="button" onClick={() => onToggleFavorite(toFavoritePayload('game', active))} aria-label="Favorite hero game">
                <Heart size={18} fill={isFavorite(active.id) ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
          <div className="hero-dots">
            {heroGames.map((game, index) => (
              <button
                className={index === heroIndex ? 'is-active' : ''}
                type="button"
                key={game.id}
                aria-label={`Show ${game.title}`}
                onClick={() => goHero(index, index >= heroIndex ? 1 : -1)}
              />
            ))}
          </div>
        </section>

        <aside className="stats-panel stats-panel--premium">
          <div className="panel-title panel-title--premium">
            <h2>Your stats</h2>
            <button className="text-button" type="button" onClick={() => onNavigate('profile')}>
              View Profile
            </button>
          </div>
          <div className="stats-live-card">
            <span><i /> Nightfall Arena</span>
            <strong><AnimatedNumber value={liveMetrics.onlineNow} format="compact" /></strong>
            <em>players online now</em>
            <div className="stats-live-card__spark">
              <MetricChart values={liveMetrics.miniTrend} label="Live user sparkline" />
            </div>
          </div>
          <div className="stats-grid-premium">
            {sideStats.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.label}>
                  <Icon size={22} />
                  <span>{item.label}</span>
                  <strong>
                    <AnimatedNumber value={item.value} format={item.format} prefix={item.prefix} suffix={item.suffix} />
                  </strong>
                  <small>{item.meta}</small>
                </article>
              );
            })}
          </div>
          <div className="stats-trend-card">
            <div>
              <strong>Activity Trend</strong>
              <span>Last 30 days</span>
            </div>
            <MetricChart values={trend} large label="Activity trend" />
          </div>
        </aside>
      </div>

      <section className="section-block">
        <div className="section-heading">
          <h2>Featured Games</h2>
          <div className="rail-actions">
            <span>{featured.length} curated</span>
            <button className="icon-button" type="button" onClick={() => scrollRail(-1)} aria-label="Scroll featured games left">
              <ArrowLeft size={17} />
            </button>
            <button className="icon-button" type="button" onClick={() => scrollRail(1)} aria-label="Scroll featured games right">
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
        <div
          className="game-rail"
          ref={railRef}
          onMouseEnter={() => setRailPaused(true)}
          onMouseLeave={() => {
            setRailPaused(false);
            dragRef.current.active = false;
          }}
          onFocus={() => setRailPaused(true)}
          onBlur={() => setRailPaused(false)}
          onWheel={(event) => {
            if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
              event.preventDefault();
              railRef.current.scrollLeft += event.deltaY;
            }
          }}
          onPointerDown={(event) => {
            const rail = railRef.current;
            if (!rail) return;
            if (event.target.closest('button, a, input, select, textarea, [role="button"]')) return;
            dragRef.current = { active: true, startX: event.clientX, startScroll: rail.scrollLeft, moved: false };
            rail.setPointerCapture?.(event.pointerId);
            setRailPaused(true);
          }}
          onPointerMove={(event) => {
            const rail = railRef.current;
            if (!rail || !dragRef.current.active) return;
            const distance = event.clientX - dragRef.current.startX;
            if (Math.abs(distance) > 4) dragRef.current.moved = true;
            rail.scrollLeft = dragRef.current.startScroll - distance;
          }}
          onPointerUp={(event) => {
            if (dragRef.current.moved) {
              event.preventDefault();
              event.stopPropagation();
            }
            dragRef.current.active = false;
            setRailPaused(false);
          }}
          onPointerCancel={() => {
            dragRef.current.active = false;
            setRailPaused(false);
          }}
        >
          {marqueeItems.map((game, index) => (
            <GameCard
              key={`${game.id}-${index}`}
              game={game}
              variant="rail"
              inLibrary={inLibrary(game.id)}
              isFavorite={isFavorite(game.id)}
              onView={(id) => onNavigate('game', id)}
              onAddLibrary={onAddLibrary}
              onFavorite={(item) => onToggleFavorite(toFavoritePayload('game', item))}
            />
          ))}
        </div>
      </section>

      <div className="dashboard-grid dashboard-grid--home">
        <section className="panel">
          <div className="panel-title">
            <h2>Live News</h2>
            <button className="text-button" type="button" onClick={() => onNavigate('news')}>
              View All
            </button>
          </div>
          <div className="news-list">
            {news.slice(0, 4).map((article) => (
              <button className="news-list-row" type="button" key={article.id} onClick={() => onNavigate('news')}>
                <MediaImage src={article.image} alt={article.title} fallbackLabel={article.title} />
                <span>
                  <small>{article.category}</small>
                  <strong>{article.title}</strong>
                </span>
                <em>{article.readTime}</em>
              </button>
            ))}
          </div>
        </section>

        <section className="panel platform-pulse">
          <div className="panel-title panel-title--premium">
            <span className="panel-title__left"><BarChart3 size={20} /> <h2>Platform Pulse</h2></span>
            <button className="text-button" type="button" onClick={() => onNavigate('top100')}>
              View dashboard
            </button>
          </div>
          <div className="live-status-line">
            <span><i /> Live engine</span>
            <em>Updated {updatedAt}</em>
          </div>
          <div className="pulse-metric-grid">
            {analyticsCards.map((card) => {
              const Icon = card.icon;
              return (
                <article className="pulse-metric-card" key={card.label}>
                  <span className="analytics-card__icon"><Icon size={22} /></span>
                  <small>{card.label}</small>
                  <strong><AnimatedNumber value={card.value} format={card.format} decimals={card.decimals} /></strong>
                  <em>{card.delta}</em>
                </article>
              );
            })}
          </div>
          <div className="pulse-chart-card">
            <div>
              <strong>Active users</strong>
              <span>30 day movement</span>
            </div>
            <MetricChart values={liveMetrics.trend} large label="Active users trend" />
          </div>
          <div className="pulse-insights" aria-label="Market pulse">
            {marketSignals.map((item) => (
              <article key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-title">
            <h2>Deals of the Week</h2>
            <button className="text-button" type="button" onClick={() => onNavigate('deals')}>
              View All
            </button>
          </div>
          <div className="deal-mini-list">
            {deals.slice(0, 4).map((deal) => (
              <article key={deal.id}>
                <MediaImage src={deal.image} alt={deal.title} fallbackLabel={deal.title} />
                <strong>{deal.title}</strong>
                <span>-{deal.discount}%</span>
                <em>
                  {formatPrice(deal.newPrice)} <s>{formatPrice(deal.oldPrice)}</s>
                </em>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="activity-strip">
        {['NovaCore hit 168K live viewers', 'Elden Ring guides trending', 'RTX build planner updated', 'Helldivers 2 squad event live'].map((item) => (
          <span key={item}>
            <Activity size={15} /> {item}
          </span>
        ))}
      </section>
    </section>
  );
}
