import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Clock, ExternalLink, MessageCircle, Play, Radio, Search, ShieldCheck, Swords, TrendingUp, Trophy, Users, X } from 'lucide-react';
import MediaImage from '../components/MediaImage.jsx';
import { normalizeText } from '../utils/helpers.js';

const categories = ['All', 'Gaming', 'Esports', 'Hardware', 'Updates', 'Deals', 'Community'];
const gtaSixImage = 'https://img.youtube.com/vi/QdBZY2fkU-0/maxresdefault.jpg';
const extraStories = [
  {
    id: 'gta-6-second-trailer-analysis',
    title: 'GTA 6: Trailer Breakdown, Platforms and Release Watch',
    category: 'Gaming',
    date: '2026-05-30',
    readTime: '7 min read',
    image: gtaSixImage,
    summary: 'Rockstar watchlist: locations, character signals, storefront timing and why wishlists are spiking.',
    sourceUrl: 'https://www.rockstargames.com/VI',
    videoUrl: 'https://www.youtube.com/watch?v=QdBZY2fkU-0',
    body:
      'GIGA is tracking Rockstar’s public media cadence, storefront changes, platform availability and community sentiment around Grand Theft Auto VI. The watchlist is designed for players who want verified media, release context and deal alerts without rumor noise.',
  },
  {
    id: 'dota2-major-grid',
    title: 'Dota 2 Major Tracker: Brackets, Patch Meta and Live Odds',
    category: 'Esports',
    date: '2026-05-29',
    readTime: '5 min read',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/570/header.jpg',
    summary: 'A live-style grid for ongoing Dota 2 majors with series status, maps and draft trends.',
    sourceUrl: 'https://www.dota2.com/news',
    videoUrl: 'https://www.youtube.com/user/dota2',
    body:
      'The GIGA esports desk follows Dota 2 majors with map-by-map context, tournament brackets, draft priority changes and post-match patch notes for ranked players.',
  },
];

const tournaments = [
  {
    game: 'CS2',
    event: 'IEM Dallas Watch Hub',
    stage: 'Arena playoffs',
    teams: 'Vitality vs NAVI',
    score: '1 : 1',
    viewers: '486K',
    peak: '713K',
    maps: ['Nuke', 'Mirage', 'Inferno'],
    sourceUrl: 'https://www.counter-strike.net/news',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/730/header.jpg',
    updates: ['Map veto locked', 'Economy timeline active', 'Spoiler-safe recap ready'],
  },
  {
    game: 'Dota 2',
    event: 'Dota Major Tracker',
    stage: 'Upper final',
    teams: 'Falcons vs Spirit',
    score: '2 : 0',
    viewers: '312K',
    peak: '504K',
    maps: ['Game 1', 'Game 2', 'Draft Lab'],
    sourceUrl: 'https://www.dota2.com/news',
    image: 'https://cdn.akamai.steamstatic.com/steam/apps/570/header.jpg',
    updates: ['Patch meta overlay', 'Hero priority board', 'Bracket sync enabled'],
  },
  {
    game: 'VALORANT',
    event: 'Champions Watch',
    stage: 'Playoffs',
    teams: 'Fnatic vs DRX',
    score: 'Live',
    viewers: '225K',
    peak: '389K',
    maps: ['Ascent', 'Lotus', 'Bind'],
    sourceUrl: 'https://valorantesports.com/',
    image: 'https://img.youtube.com/vi/IhhjcB2ZjIM/maxresdefault.jpg',
    updates: ['Agent comp tracker', 'Round swing alerts', 'VOD chaptering ready'],
  },
];

export default function News({ news }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [article, setArticle] = useState(null);
  const [watchEvent, setWatchEvent] = useState(null);
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem('giga.savedNews.v1') || '[]');
    } catch {
      return [];
    }
  });
  const articles = useMemo(() => [...extraStories, ...news], [news]);

  useEffect(() => {
    try {
      window.localStorage.setItem('giga.savedNews.v1', JSON.stringify(savedIds));
    } catch {
      // News saves are non-critical when storage is unavailable.
    }
  }, [savedIds]);

  const visible = useMemo(() => {
    const normalized = normalizeText(query);
    return articles.filter((item) => {
      const categoryMatch = category === 'All' || item.category === category || (category === 'Gaming' && ['Updates', 'Community'].includes(item.category));
      const searchMatch = !normalized || normalizeText(`${item.title} ${item.summary} ${item.category}`).includes(normalized);
      return categoryMatch && searchMatch;
    });
  }, [articles, category, query]);

  const categoryCounts = useMemo(() => categories.reduce((acc, item) => {
    acc[item] = articles.filter((articleItem) => (
      item === 'All' ||
      articleItem.category === item ||
      (item === 'Gaming' && ['Updates', 'Community'].includes(articleItem.category))
    )).length;
    return acc;
  }, {}), [articles]);

  const hero = visible[0] || articles[0];
  const latest = visible.filter((item) => item.id !== hero?.id).slice(0, 6);
  const [featuredTeamA, featuredTeamB] = tournaments[0].teams.split(' vs ');
  const toggleSave = (item) => {
    setSavedIds((current) => (current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id]));
  };

  return (
    <section className="page page--news">
      {article ? (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setArticle(null)}>
          <article className="article-modal" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
            <button className="icon-button modal-close" type="button" onClick={() => setArticle(null)} aria-label="Close article">
              <X size={18} />
            </button>
            <MediaImage src={article.image} alt={article.title} fallbackLabel={article.title} />
            <small>{article.category} / {article.date} / {article.readTime}</small>
            <h2>{article.title}</h2>
            <p>{article.body}</p>
            <p>
              GIGA tracks verified publisher media, community response, platform context and practical next steps for players following this story.
            </p>
            <div className="article-actions">
              {article.sourceUrl ? (
                <a className="primary-button" href={article.sourceUrl} target="_blank" rel="noreferrer">
                  Official Source <ExternalLink size={16} />
                </a>
              ) : null}
              {article.videoUrl ? (
                <a className="ghost-button" href={article.videoUrl} target="_blank" rel="noreferrer">
                  Watch Video <Play size={15} fill="currentColor" />
                </a>
              ) : null}
            </div>
          </article>
        </div>
      ) : null}
      {watchEvent ? (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setWatchEvent(null)}>
          <article className="article-modal article-modal--watch" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
            <button className="icon-button modal-close" type="button" onClick={() => setWatchEvent(null)} aria-label="Close watch hub">
              <X size={18} />
            </button>
            <small>{watchEvent.game} / live hub</small>
            <h2>{watchEvent.event}</h2>
            <div className="watch-stage">
              <MediaImage src={watchEvent.image} alt={watchEvent.event} fallbackLabel={watchEvent.event} />
              <div className="watch-stage__overlay">
                <button className="watch-play-button" type="button" aria-label={`Watch ${watchEvent.event}`}>
                  <Play size={34} fill="currentColor" />
                </button>
                <strong>{watchEvent.teams}</strong>
                <span>{watchEvent.stage} / {watchEvent.score} / {watchEvent.viewers} viewers</span>
              </div>
            </div>
            <div className="watch-metrics">
              <span><Radio size={16} /> Live signal <b>{watchEvent.score}</b></span>
              <span><Users size={16} /> Viewers <b>{watchEvent.viewers}</b></span>
              <span><Trophy size={16} /> Peak <b>{watchEvent.peak}</b></span>
            </div>
            <div className="watch-map-row">
              {watchEvent.maps.map((map) => <span key={map}>{map}</span>)}
            </div>
            <div className="watch-update-list">
              {watchEvent.updates.map((update) => (
                <span key={update}><ShieldCheck size={15} /> {update}</span>
              ))}
            </div>
            <p>Watch hub is ready: spoiler-safe timeline, map veto cards, team economy and post-match recap modules are attached to this event.</p>
            <a className="primary-button" href={watchEvent.sourceUrl} target="_blank" rel="noreferrer">
              Open Event Source <ExternalLink size={16} />
            </a>
          </article>
        </div>
      ) : null}

      <div className="page-title">
        <span>07</span>
        <div>
          <h1>News</h1>
          <p>Stay ahead with the latest in gaming, esports, hardware and community.</p>
        </div>
      </div>

      <div className="filters-toolbar">
        <div className="chip-row">
          {categories.map((item) => (
            <button className={`chip-button ${category === item ? 'is-active' : ''}`} type="button" key={item} onClick={() => setCategory(item)}>
              {item} <span>{categoryCounts[item] || 0}</span>
            </button>
          ))}
        </div>
        <label className="search-field">
          <Search size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search news..." />
        </label>
      </div>

      <div className="news-shell">
        <main>
          <section className="news-hero panel">
            <MediaImage src={hero.image} alt={hero.title} fallbackLabel={hero.title} />
            <div>
              <span className="live-badge">Featured</span>
              <small>{hero.category} / {hero.readTime}</small>
              <h2>{hero.title}</h2>
              <p>{hero.summary}</p>
              <button className="primary-button" type="button" onClick={() => setArticle(hero)}>Read Full Story</button>
              <button className={`icon-button ${savedIds.includes(hero.id) ? 'is-success' : ''}`} type="button" aria-label="Save story" onClick={() => toggleSave(hero)}>
                {savedIds.includes(hero.id) ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
              </button>
            </div>
          </section>

          <section className="panel">
            <div className="panel-title">
              <h2>More Stories</h2>
              <span>{visible.length} stories</span>
            </div>
            <div className="news-grid">
              {latest.map((item, index) => (
                <article className="news-card" key={item.id} style={{ '--row-index': index }}>
                  <button className="news-card__open" type="button" onClick={() => setArticle(item)}>
                    <MediaImage src={item.image} alt={item.title} fallbackLabel={item.title} />
                    <small>{item.category} / {item.date}</small>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                    <span><Clock size={14} /> {item.readTime}</span>
                  </button>
                  <button className={`icon-button news-save ${savedIds.includes(item.id) ? 'is-success' : ''}`} type="button" aria-label={`Save ${item.title}`} onClick={(event) => { event.stopPropagation(); toggleSave(item); }}>
                    {savedIds.includes(item.id) ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                  </button>
                </article>
              ))}
            </div>
          </section>

          <section className="news-cta panel">
            <article>
              <strong>Industry Insight</strong>
              <p>RPGs lead the mid-year chart as story-driven games surge.</p>
              <button className="text-button" type="button">Read Report</button>
            </article>
            <article>
              <strong>Patch Watch</strong>
              <p>Track the latest server maintenance schedules and patch notes.</p>
              <button className="text-button" type="button">View Status</button>
            </article>
            <article>
              <strong>Subscribe to Newsletter</strong>
              <label className="search-field">
                <input placeholder="Enter your email" />
                <button className="primary-button" type="button">Subscribe</button>
              </label>
            </article>
          </section>
        </main>

        <aside className="news-side">
          <section className="panel">
            <div className="panel-title">
              <h2>Latest News</h2>
            </div>
            <div className="news-list">
              {latest.map((item) => (
                <button className="news-list-row" type="button" key={item.id} onClick={() => setArticle(item)}>
                  <MediaImage src={item.image} alt={item.title} fallbackLabel={item.title} />
                  <span>
                    <small>{item.category}</small>
                    <strong>{item.title}</strong>
                  </span>
                  <MessageCircle size={15} />
                </button>
              ))}
            </div>
          </section>
          <section className="panel esports-panel">
            <div className="panel-title">
              <h2>Live Esports</h2>
              <span className="live-dot">Live</span>
            </div>
            <div className="scoreboard">
              <strong>{tournaments[0].event}</strong>
              <span className="scoreboard__stage"><Swords size={14} /> {tournaments[0].stage}</span>
              <div>
                <span>{featuredTeamA}</span>
                <b>{tournaments[0].score}</b>
                <span>{featuredTeamB}</span>
              </div>
              <button className="primary-button" type="button" onClick={() => setWatchEvent(tournaments[0])}>Watch Now</button>
            </div>
            <div className="tournament-grid">
              {tournaments.map((event) => (
                <button type="button" key={event.event} onClick={() => setWatchEvent(event)}>
                  <small>{event.game}</small>
                  <strong>{event.event}</strong>
                  <span>{event.teams}</span>
                  <b>{event.score}</b>
                </button>
              ))}
            </div>
          </section>
          <section className="panel">
            <div className="panel-title">
              <h2>Trending Topics</h2>
            </div>
            <div className="trend-list">
              {['Elden Ring DLC', 'RTX 50 Series', 'Helldivers 2 Update', 'VALORANT Champions', 'Summer Game Fest'].map((item, index) => (
                <span key={item}>
                  <b>{index + 1}</b>
                  {item}
                  <em><TrendingUp size={13} /> {index === 4 ? '-5%' : `+${34 - index * 5}%`}</em>
                </span>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
}
