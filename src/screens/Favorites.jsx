import React, { useMemo, useState } from 'react';
import { ExternalLink, Heart, Search, Sparkles, Trash2 } from 'lucide-react';
import EmptyState from '../components/EmptyState.jsx';
import MediaImage from '../components/MediaImage.jsx';
import { normalizeText } from '../utils/helpers.js';

const filters = [
  { id: 'All', label: 'All' },
  { id: 'game', label: 'Games' },
  { id: 'hardware', label: 'Hardware' },
  { id: 'company', label: 'Companies' },
  { id: 'news', label: 'News' },
  { id: 'deal', label: 'Deals' },
];

const typeLabels = {
  game: 'Game',
  hardware: 'Hardware',
  company: 'Company',
  news: 'News',
  deal: 'Deal',
};

export default function Favorites({ favorites, onRemove, onNavigate }) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedKey, setSelectedKey] = useState(() => (favorites[0] ? `${favorites[0].type}:${favorites[0].id}` : ''));

  const visible = useMemo(() => {
    const normalized = normalizeText(query);
    return favorites.filter((item) => {
      const filterMatch = filter === 'All' || item.type === filter;
      const searchMatch = !normalized || normalizeText(`${item.title} ${item.genre} ${item.meta}`).includes(normalized);
      return filterMatch && searchMatch;
    });
  }, [favorites, filter, query]);

  const typeCounts = useMemo(() => filters.reduce((acc, item) => {
    acc[item.id] = item.id === 'All' ? favorites.length : favorites.filter((favorite) => favorite.type === item.id).length;
    return acc;
  }, {}), [favorites]);

  const selected = visible.find((item) => `${item.type}:${item.id}` === selectedKey) || visible[0];

  const openFavorite = (favorite) => {
    if (favorite.type === 'game') onNavigate('game', favorite.id);
    else if (favorite.type === 'hardware') onNavigate('hardware');
    else if (favorite.type === 'company') onNavigate('companies');
    else if (favorite.type === 'deal') onNavigate('deals');
    else if (favorite.type === 'news') onNavigate('news');
    else onNavigate('favorites');
  };

  const removeFavorite = (favorite) => {
    onRemove(favorite);
    if (`${favorite.type}:${favorite.id}` === selectedKey) {
      const next = visible.find((item) => `${item.type}:${item.id}` !== selectedKey);
      setSelectedKey(next ? `${next.type}:${next.id}` : '');
    }
  };

  return (
    <section className="page page--favorites">
      <div className="page-title">
        <span>11</span>
        <div>
          <h1>My Favorites</h1>
          <p>Your saved games, deals and must-play items across all platform sections.</p>
        </div>
      </div>

      <div className="favorites-shell">
        <main>
          <section className="favorites-overview panel">
            <div>
              <span>Saved intelligence</span>
              <h2>{favorites.length} favorites</h2>
              <p>Games, companies, news and deals you marked across the GIGA platform.</p>
            </div>
            <div className="favorites-overview__stats">
              <span><Heart size={16} fill="currentColor" /> {typeCounts.game || 0} games</span>
              <span><Sparkles size={16} /> {typeCounts.deal || 0} deals</span>
              <span>{typeCounts.company || 0} companies</span>
            </div>
          </section>

          <div className="filters-toolbar">
            <div className="chip-row">
              {filters.map((item) => (
                <button className={`chip-button ${filter === item.id ? 'is-active' : ''}`} type="button" key={item.id} onClick={() => setFilter(item.id)}>
                  {item.label} <span>{typeCounts[item.id] || 0}</span>
                </button>
              ))}
            </div>
            <label className="search-field">
              <Search size={16} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search favorites..." />
            </label>
          </div>

          {visible.length ? (
            <div className="favorite-grid">
              {visible.map((favorite, index) => (
                <article className={`favorite-card ${selected?.id === favorite.id && selected?.type === favorite.type ? 'is-selected' : ''}`} key={`${favorite.type}-${favorite.id}`} style={{ '--row-index': index }}>
                  <button type="button" onClick={() => setSelectedKey(`${favorite.type}:${favorite.id}`)}>
                    <MediaImage src={favorite.image} alt={favorite.title} fallbackLabel={favorite.title} />
                    <span className="favorite-type">{typeLabels[favorite.type] || favorite.type}</span>
                    <h3>{favorite.title}</h3>
                    <p>{favorite.genre} / {favorite.meta}</p>
                    <small>{favorite.rating ? `Rating ${favorite.rating}` : 'Saved item'} / {new Date(favorite.addedAt).toLocaleDateString()}</small>
                  </button>
                  <div className="game-card__actions">
                    <button className="ghost-button ghost-button--accent" type="button" onClick={() => openFavorite(favorite)}>Open</button>
                    <button className="icon-button heart-button is-active" type="button" onClick={() => removeFavorite(favorite)}>
                      <Heart size={18} fill="currentColor" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState title="No favorites here" text="Use the heart action across games, hardware, companies and deals." actionLabel="Browse Home" onAction={() => onNavigate('home')} />
          )}
        </main>

        <aside className="favorite-detail panel">
          {selected ? (
            <>
              <MediaImage src={selected.image} alt={selected.title} fallbackLabel={selected.title} />
              <h2>{selected.title}</h2>
              <div className="chip-row">
                <span className="chip">{typeLabels[selected.type] || selected.type}</span>
                {selected.genre ? <span className="chip">{selected.genre}</span> : null}
              </div>
              <p>{selected.description}</p>
              <div className="metric-cards">
                <article><small>Saved</small><strong>{new Date(selected.addedAt).toLocaleDateString()}</strong></article>
                <article><small>Rating</small><strong>{selected.rating || 'N/A'}</strong></article>
              </div>
              <div className="preview-actions">
                <button className="primary-button" type="button" onClick={() => openFavorite(selected)}>
                  Open <ExternalLink size={16} />
                </button>
                <button className="danger-button" type="button" onClick={() => removeFavorite(selected)}>
                  <Trash2 size={16} /> Remove
                </button>
              </div>
            </>
          ) : (
            <EmptyState title="Nothing selected" text="Pick a favorite to preview details." />
          )}
        </aside>
      </div>
    </section>
  );
}
