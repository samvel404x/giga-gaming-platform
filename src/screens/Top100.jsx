import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUpRight, Heart, Play, RotateCcw, Search, Star } from 'lucide-react';
import Dropdown from '../components/Dropdown.jsx';
import MediaImage from '../components/MediaImage.jsx';
import MetricChart from '../components/MetricChart.jsx';
import { formatPlayers, normalizeText, toFavoritePayload } from '../utils/helpers.js';

const filters = ['All', 'FPS', 'RPG', 'MOBA', 'Racing', 'Strategy', 'Co-op', 'Free to Play', 'New', 'Trending'];
const platformFilters = ['All Platforms', 'PC', 'Steam', 'Xbox', 'PlayStation'];
const statusFilters = ['All Status', 'Trending', 'New', 'Classic'];
const sorters = ['Popularity', 'Rating', 'Players', 'Release Date'];

const fallbackTrendFor = (game) => {
  const seed = String(game?.id || game?.title || 'giga')
    .split('')
    .reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return Array.from({ length: 12 }, (_, index) => {
    const base = 0.35 + index * 0.055;
    const wave = Math.sin((seed + index * 11) * 0.38) * 0.12;
    return Math.max(0.05, base + wave);
  });
};

const getTrendValues = (game) => (Array.isArray(game?.trend) && game.trend.length > 1 ? game.trend : fallbackTrendFor(game));

export default function Top100({ topGames, library, favorites, onNavigate, onAddLibrary, onToggleFavorite }) {
  const [filter, setFilter] = useState('All');
  const [platform, setPlatform] = useState('All Platforms');
  const [status, setStatus] = useState('All Status');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('Players');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(topGames[1]?.id || topGames[0]?.id);
  const [previewIndex, setPreviewIndex] = useState(0);

  const filtered = useMemo(() => {
    const query = normalizeText(search);
    const result = topGames
      .filter((game) => {
        const matchesFilter =
          filter === 'All' ||
          game.genre === filter ||
          game.genres?.includes(filter) ||
          game.status === filter ||
          (filter === 'Free to Play' && ['Apex Legends', 'Dota 2', 'Counter-Strike 2', 'PUBG: Battlegrounds', 'Warframe'].includes(game.title));
        const matchesPlatform = platform === 'All Platforms' || normalizeText(`${game.platform} ${game.store || ''}`).includes(normalizeText(platform));
        const matchesStatus = status === 'All Status' || game.status === status;
        const matchesSearch = !query || normalizeText(`${game.title} ${game.genre} ${game.genres?.join(' ')} ${game.publisher}`).includes(query);
        return matchesFilter && matchesPlatform && matchesStatus && matchesSearch;
      })
      .sort((a, b) => {
        if (sort === 'Rating') return b.rating - a.rating;
        if (sort === 'Release Date') return new Date(b.releaseDate) - new Date(a.releaseDate);
        return b.players - a.players;
      });
    return result;
  }, [filter, platform, search, sort, status, topGames]);

  const pages = Math.max(1, Math.ceil(filtered.length / 15));
  const visible = filtered.slice((page - 1) * 15, page * 15);
  const selected = filtered.find((game) => game.id === selectedId) || visible[0] || topGames[0];
  const previewMedia = [
    ...(selected?.movies?.[0]?.thumbnail
      ? [{
          type: 'video',
          src: selected.movies[0].thumbnail,
          mp4: selected.movies[0].mp4,
          webm: selected.movies[0].webm,
          sourceUrl: selected.movies[0].sourceUrl || selected.movies[0].source,
          title: selected.movies[0].name || `${selected.title} trailer`,
        }]
      : []),
    ...((selected?.screenshots?.length ? selected.screenshots : [selected?.hero, selected?.image]).filter(Boolean).map((src, index) => ({
      type: 'image',
      src,
      title: `${selected?.title} media ${index + 1}`,
    }))),
  ].slice(0, 5);
  const previewImage = previewMedia[previewIndex]?.src || selected?.hero || selected?.image;
  const selectedTrend = getTrendValues(selected);
  const isFavorite = (id) => favorites.some((favorite) => favorite.type === 'game' && favorite.id === id);
  const selectedInLibrary = library.some((item) => item.id === selected?.id);
  const filtersChanged = filter !== 'All' || platform !== 'All Platforms' || status !== 'All Status' || search.trim() || sort !== 'Players';
  const resetFilters = () => {
    setFilter('All');
    setPlatform('All Platforms');
    setStatus('All Status');
    setSearch('');
    setSort('Players');
    setPage(1);
  };

  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);

  useEffect(() => {
    if (!filtered.some((game) => game.id === selectedId)) {
      setSelectedId(filtered[0]?.id || topGames[0]?.id);
    }
  }, [filtered, selectedId, topGames]);

  useEffect(() => {
    setPreviewIndex(0);
  }, [selected?.id]);

  return (
    <section className="page page--top100">
      <div className="page-title">
        <span>02</span>
        <div>
          <h1>Top 100</h1>
          <p>The most played games across platforms, ranked by active players. {topGames.length} games tracked.</p>
        </div>
      </div>

      <div className="split-layout split-layout--rankings">
        <main className="ranking-panel panel">
          <div className="filters-toolbar filters-toolbar--top100">
            <div className="chip-row">
              {filters.map((item) => (
                <button
                  className={`chip-button ${filter === item ? 'is-active' : ''}`}
                  type="button"
                  key={item}
                  onClick={() => {
                    setFilter(item);
                    setPage(1);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="top100-filter-controls">
              <label className="search-field">
                <Search size={16} />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search games..."
                />
              </label>
              <label className="select-field">
                <Dropdown
                  label="Platform"
                  value={platform}
                  options={platformFilters}
                  onChange={(nextPlatform) => {
                    setPlatform(nextPlatform);
                    setPage(1);
                  }}
                />
              </label>
              <label className="select-field">
                <Dropdown
                  label="Status"
                  value={status}
                  options={statusFilters}
                  onChange={(nextStatus) => {
                    setStatus(nextStatus);
                    setPage(1);
                  }}
                />
              </label>
              <label className="select-field">
                <Dropdown label="Sort by" value={sort} options={sorters} onChange={setSort} />
              </label>
              {filtersChanged ? (
                <button className="ghost-button filter-reset-button" type="button" onClick={resetFilters}>
                  <RotateCcw size={15} /> Reset
                </button>
              ) : null}
              <span className="catalog-count">{topGames.length} games</span>
            </div>
          </div>

          <div className="ranking-table" role="table" aria-label="Top 100 games">
            <div className="ranking-row ranking-row--head" role="row">
              <span>Rank</span>
              <span>Game</span>
              <span>Genre</span>
              <span>Platform</span>
              <span>
                Players <ArrowDown size={13} />
              </span>
              <span>Rating</span>
              <span>Trend</span>
              <span>Release Date</span>
            </div>
            {visible.map((game, index) => (
              <button
                className={`ranking-row ${selected?.id === game.id ? 'is-selected' : ''}`}
                type="button"
                role="row"
                key={game.id}
                style={{ '--row-index': index }}
                onClick={() => setSelectedId(game.id)}
              >
                <span>{game.rank}</span>
                <span className="ranking-game">
                  <MediaImage src={game.image} alt={game.title} fallbackLabel={game.title} />
                  <strong>{game.title}</strong>
                </span>
                <span>{game.genre}</span>
                <span>{game.platform}</span>
                <span>{formatPlayers(game.players)}</span>
                <span>
                  <Star size={14} fill="currentColor" /> {game.rating}
                </span>
                <span>
                  <MetricChart values={getTrendValues(game)} />
                </span>
                <span>{game.releaseDate}</span>
              </button>
            ))}
          </div>

          <div className="pagination">
            <span>
              Showing {(page - 1) * 15 + 1}-{Math.min(page * 15, filtered.length)} of {filtered.length}
            </span>
            <div>
              <button className="icon-button" type="button" disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>
                <ArrowDown className="rotate-90" size={16} />
              </button>
              {Array.from({ length: Math.min(5, pages) }, (_, index) => index + 1).map((item) => (
                <button className={item === page ? 'is-active' : ''} type="button" key={item} onClick={() => setPage(item)}>
                  {item}
                </button>
              ))}
              <button className="icon-button" type="button" disabled={page === pages} onClick={() => setPage((value) => Math.min(pages, value + 1))}>
                <ArrowDown className="rotate--90" size={16} />
              </button>
            </div>
          </div>
        </main>

        <aside className="preview-panel panel">
          <MediaImage src={previewImage} alt={selected?.title} fallbackLabel={selected?.title} />
          <div className="preview-panel__body" key={selected?.id}>
            <h2>{selected?.title}</h2>
            <div className="chip-row">
              {(selected?.genres || [selected?.genre]).slice(0, 3).map((item) => (
                <span className="chip" key={item}>
                  {item}
                </span>
              ))}
              <span className="chip chip--violet">Rank #{selected?.rank}</span>
            </div>
            <p>{selected?.longDescription || selected?.description}</p>
            <div className="preview-media-strip" aria-label={`${selected?.title} media`}>
              {previewMedia.map((item, index) => (
                <button
                  className={index === previewIndex ? 'is-active' : ''}
                  type="button"
                  key={`${item.src}-${index}`}
                  onClick={() => setPreviewIndex(index)}
                  aria-label={`Preview ${item.title}`}
                >
                  <MediaImage src={item.src} alt={item.title} fallbackLabel={selected?.title} />
                  {item.type === 'video' ? <span><Play size={12} fill="currentColor" /></span> : null}
                </button>
              ))}
            </div>
            <div className="metric-cards">
              <article>
                <small>Players Online</small>
                <strong>{formatPlayers(selected?.players || 0)}</strong>
              </article>
              <article>
                <small>User Rating</small>
                <strong>{selected?.rating}</strong>
              </article>
              <article>
                <small>Library</small>
                <strong>{selectedInLibrary ? 'Saved' : 'Ready'}</strong>
              </article>
              <article>
                <small>Status</small>
                <strong>{selected?.status === 'Trending' ? 'Hot' : selected?.status}</strong>
              </article>
            </div>
            <div className="preview-trend-card">
              <div>
                <strong>Live trend</strong>
                <span>{selected?.status} / rank #{selected?.rank}</span>
              </div>
              <MetricChart values={selectedTrend} large label={`${selected?.title} live trend`} />
            </div>
            <div className="rating-bars" hidden>
              {[74, 16, 6, 2, 2].map((value, index) => (
                <span key={index}>
                  {5 - index}★ <i style={{ width: `${value}%` }} /> {value}%
                </span>
              ))}
            </div>
            <div className="rating-bars rating-bars--clean">
              {[74, 16, 6, 2, 2].map((value, index) => (
                <span key={index}>
                  {5 - index}★ <i style={{ width: `${value}%` }} /> {value}%
                </span>
              ))}
            </div>
            <div className="preview-actions">
              <button className="primary-button" type="button" onClick={() => onNavigate('game', selected?.id)}>
                View Game <ArrowUpRight size={17} />
              </button>
              <button className="ghost-button" type="button" onClick={() => (selectedInLibrary ? onNavigate('library') : onAddLibrary(selected))}>
                {selectedInLibrary ? 'Open Library' : 'Add Library'}
              </button>
              <button className={`icon-button heart-button ${isFavorite(selected?.id) ? 'is-active' : ''}`} type="button" onClick={() => onToggleFavorite(toFavoritePayload('game', selected))}>
                <Heart size={18} fill={isFavorite(selected?.id) ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
