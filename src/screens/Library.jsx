import React, { useMemo, useState } from 'react';
import { BarChart3, Bookmark, CheckCircle2, Clock, Filter, Gamepad2, Grid2X2, List, Monitor, PieChart, Play, Search, Star, Trophy } from 'lucide-react';
import AnimatedNumber from '../components/AnimatedNumber.jsx';
import Dropdown from '../components/Dropdown.jsx';
import EmptyState from '../components/EmptyState.jsx';
import GameCard from '../components/GameCard.jsx';
import MediaImage from '../components/MediaImage.jsx';
import StatCard from '../components/StatCard.jsx';
import { normalizeText, toFavoritePayload } from '../utils/helpers.js';

const collections = ['All', 'Favorites', 'Recently Added', 'Playing Now', 'Completed', 'Wishlist'];

export default function LibraryScreen({
  library,
  favorites,
  onNavigate,
  onToggleFavorite,
  onRemoveLibrary,
  onMarkCompleted,
  onStatusChange,
}) {
  const [collection, setCollection] = useState('All');
  const [genre, setGenre] = useState('All Genres');
  const [status, setStatus] = useState('All Status');
  const [rating, setRating] = useState('All Ratings');
  const [query, setQuery] = useState('');
  const [view, setView] = useState('grid');
  const [sort, setSort] = useState('Recently Played');

  const getGenre = (item) => item.genre || item.genres?.[0] || 'Game';
  const genres = ['All Genres', ...Array.from(new Set(library.map((item) => getGenre(item))))];
  const statuses = ['All Status', ...Array.from(new Set(library.map((item) => item.status)))];
  const isFavorite = (id) => favorites.some((favorite) => favorite.type === 'game' && favorite.id === id);
  const totalHours = library.reduce((sum, item) => sum + (item.hours || 0), 0);
  const ownedCount = library.filter((item) => item.status !== 'Wishlist').length;
  const wishlistCount = library.filter((item) => item.status === 'Wishlist').length;
  const completedCount = library.filter((item) => item.status === 'Completed').length;
  const favoriteCount = library.filter((item) => isFavorite(item.id)).length;
  const totalGames = Math.max(1, library.length);
  const donutTotal = Math.max(1, ownedCount + wishlistCount + completedCount + favoriteCount);
  const ownedEnd = Math.round((ownedCount / donutTotal) * 100);
  const wishlistEnd = Math.min(100, ownedEnd + Math.round((wishlistCount / donutTotal) * 100));
  const completedEnd = Math.min(100, wishlistEnd + Math.round((completedCount / donutTotal) * 100));
  const favoriteEnd = Math.min(100, completedEnd + Math.round((favoriteCount / donutTotal) * 100));
  const averageProgress = Math.round(library.reduce((sum, item) => sum + (item.progress || 0), 0) / totalGames);
  const playingNow = library.find((item) => item.status === 'Playing Now') || library[0];
  const collectionCounts = {
    All: library.length,
    Favorites: favoriteCount,
    'Recently Added': library.filter((item) => item.status === 'Recently Added').length,
    'Playing Now': library.filter((item) => item.status === 'Playing Now').length,
    Completed: completedCount,
    Wishlist: wishlistCount,
  };
  const platformStats = ['Steam', 'GOG', 'Epic Games', 'Xbox', 'PlayStation', 'EA App'].map((platformName) => ({
    name: platformName,
    count: library.filter((item) => normalizeText(`${item.platform} ${item.store}`).includes(normalizeText(platformName))).length,
  }));
  const genreStats = Object.entries(
    library.reduce((acc, item) => {
      const name = getGenre(item);
      acc[name] = (acc[name] || 0) + 1;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const collectionRows = [
    { id: 'owned', label: 'Owned', count: ownedCount, icon: Gamepad2, color: 'var(--accent)' },
    { id: 'wishlist', label: 'Wishlist', count: wishlistCount, icon: Bookmark, color: 'var(--violet)' },
    { id: 'completed', label: 'Completed', count: completedCount, icon: CheckCircle2, color: '#57b9ff' },
    { id: 'favorites', label: 'Favorites', count: favoriteCount, icon: Star, color: 'var(--warning)' },
  ].map((item) => ({
    ...item,
    percent: Math.round((item.count / donutTotal) * 100),
  }));

  const visible = useMemo(() => {
    const normalized = normalizeText(query);
    return library.filter((game) => {
      const collectionMatch =
        collection === 'All' ||
        (collection === 'Favorites' && isFavorite(game.id)) ||
        game.status === collection;
      const genreMatch = genre === 'All Genres' || getGenre(game) === genre;
      const statusMatch = status === 'All Status' || game.status === status;
      const ratingMatch = rating === 'All Ratings' || game.rating >= Number(rating);
      const searchMatch = !normalized || normalizeText(`${game.title} ${getGenre(game)} ${game.platform}`).includes(normalized);
      return collectionMatch && genreMatch && statusMatch && ratingMatch && searchMatch;
    }).sort((a, b) => {
      if (sort === 'Rating') return (b.rating || 0) - (a.rating || 0);
      if (sort === 'Progress') return (b.progress || 0) - (a.progress || 0);
      if (sort === 'Hours Played') return (b.hours || 0) - (a.hours || 0);
      return String(b.addedAt || '').localeCompare(String(a.addedAt || ''));
    });
  }, [collection, genre, status, rating, query, sort, library, favorites]);

  return (
    <section className="page page--library">
      <div className="page-title">
        <span>03</span>
        <div>
          <h1>Library</h1>
          <p>Your complete collection across platforms.</p>
        </div>
      </div>

      <div className="library-shell">
        <main className="library-main">
          {playingNow ? (
            <section className="library-cockpit panel">
              <MediaImage src={playingNow.hero || playingNow.image || playingNow.cover} alt={playingNow.title} fallbackLabel={playingNow.title} />
              <div>
                <span>Resume collection</span>
                <h2>{playingNow.title}</h2>
                <p>{playingNow.status} / {getGenre(playingNow)} / {playingNow.hours || 0}h played</p>
                <div className="progress-track"><i style={{ width: `${playingNow.progress || 0}%` }} /></div>
              </div>
              <button className="primary-button" type="button" onClick={() => onNavigate('game', playingNow.id)}>
                <Play size={16} fill="currentColor" /> View Game
              </button>
            </section>
          ) : null}

          <div className="filters-toolbar filters-toolbar--library">
            <div className="chip-row">
              {collections.map((item) => (
                <button className={`chip-button ${collection === item ? 'is-active' : ''}`} type="button" key={item} onClick={() => setCollection(item)}>
                  {item} <span>{collectionCounts[item] || 0}</span>
                </button>
              ))}
            </div>
            <label className="search-field">
              <Search size={16} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search library..." />
            </label>
            <label className="select-field">
              <Filter size={15} />
              <Dropdown value={genre} options={genres} onChange={setGenre} ariaLabel="Library genre filter" />
            </label>
            <label className="select-field">
              <Dropdown value={status} options={statuses} onChange={setStatus} ariaLabel="Library status filter" />
            </label>
            <label className="select-field">
              <Dropdown value={rating} options={['All Ratings', '4.8', '4.5', '4.0']} onChange={setRating} ariaLabel="Library rating filter" />
            </label>
            <label className="select-field">
              <Dropdown value={sort} options={['Recently Played', 'Rating', 'Progress', 'Hours Played']} onChange={setSort} ariaLabel="Library sort" />
            </label>
            <div className="view-toggle">
              <button className={view === 'grid' ? 'is-active' : ''} type="button" onClick={() => setView('grid')} aria-label="Grid view">
                <Grid2X2 size={17} />
              </button>
              <button className={view === 'list' ? 'is-active' : ''} type="button" onClick={() => setView('list')} aria-label="List view">
                <List size={17} />
              </button>
            </div>
          </div>

          <div className="library-insights">
            <StatCard label="Games in Library" value={library.length} compact />
            <StatCard label="Owned Games" value={ownedCount} compact />
            <StatCard label="Total Hours Played" value={totalHours} suffix="h" compact />
            <StatCard label="Completed" value={completedCount} compact />
            <StatCard label="Favorites" value={favoriteCount} compact />
            <StatCard label="Average Progress" value={averageProgress} suffix="%" compact />
          </div>

          {visible.length ? (
            <div className={`cards-grid cards-grid--library ${view === 'list' ? 'cards-grid--list' : ''}`}>
              {visible.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  variant="library"
                  isFavorite={isFavorite(game.id)}
                  onView={(id) => onNavigate('game', id)}
                  onFavorite={(item) => onToggleFavorite(toFavoritePayload('game', item))}
                  onRemoveLibrary={onRemoveLibrary}
                  onMarkCompleted={onMarkCompleted}
                  onStatusChange={onStatusChange}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No games match these filters"
              text="Change a filter, clear search, or add a game from Top 100."
              actionLabel="Browse Top 100"
              onAction={() => onNavigate('top100')}
            />
          )}
        </main>

        <aside className="library-side">
          <section className="panel library-donut-panel library-donut-panel--premium">
            <div className="panel-title panel-title--premium">
              <span className="panel-title__left"><PieChart size={20} /> <h2>Collection Insights</h2></span>
              <span className="collection-total-badge"><AnimatedNumber value={library.length} /> total</span>
            </div>
            <div
              className="library-donut library-donut--premium"
              style={{
                '--owned-end': `${ownedEnd}%`,
                '--wishlist-end': `${wishlistEnd}%`,
                '--completed-end': `${completedEnd}%`,
                '--favorite-end': `${favoriteEnd}%`,
              }}
            >
              <strong><AnimatedNumber value={library.length} /></strong>
              <span>Total Games</span>
              <Gamepad2 size={28} />
            </div>
            <div className="collection-metric-list">
              {collectionRows.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    className="collection-metric-row"
                    type="button"
                    key={item.id}
                    onClick={() => setCollection(item.id === 'owned' ? 'All' : item.label)}
                    style={{ '--row-color': item.color, '--row-progress': `${Math.max(3, item.percent)}%` }}
                  >
                    <span className="collection-metric-row__icon"><Icon size={18} /></span>
                    <span className="collection-metric-row__body">
                      <strong>{item.label}</strong>
                      <i><b /></i>
                    </span>
                    <span className="collection-metric-row__value">
                      <AnimatedNumber value={item.count} />
                      <em>{item.percent}%</em>
                    </span>
                  </button>
                );
              })}
            </div>
            <button className="collection-cta" type="button" onClick={() => setCollection('All')}>
              <BarChart3 size={18} /> View Full Library <span>&gt;</span>
            </button>
          </section>

          <section className="panel">
            <div className="panel-title">
              <h2>Genres Breakdown</h2>
            </div>
            <div className="side-bars">
              {genreStats.map(([name, count]) => (
                <span key={name}>
                  <small>{name}</small>
                  <i><b style={{ width: `${Math.max(8, (count / Math.max(1, library.length)) * 100)}%` }} /></i>
                  <em>{count}</em>
                </span>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-title">
              <h2>Recent Activity</h2>
              <Clock size={15} />
            </div>
            <div className="library-activity">
              {library.slice(0, 5).map((game, index) => (
                <article key={game.id}>
                  <img src={game.image} alt="" loading="lazy" />
                  <span><strong>{game.title}</strong><small>{index === 0 ? 'Played for 2h 15m' : `${game.status} / ${game.progress}%`}</small></span>
                  <em>{index === 0 ? '2h ago' : `${index + 1}d ago`}</em>
                </article>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-title">
              <h2>Platforms</h2>
              <Monitor size={15} />
            </div>
            <div className="platform-grid">
              {platformStats.map((item, index) => (
                <span key={item.name}>
                  {index % 2 ? <Trophy size={18} /> : <Gamepad2 size={18} />}
                  <strong>{item.name}</strong>
                  <b>{item.count}</b>
                </span>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
}
