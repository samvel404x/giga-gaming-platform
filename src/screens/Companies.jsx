import React, { useMemo, useState } from 'react';
import { Building2, Calendar, CheckCircle2, Globe2, Grid2X2, Search, Star, Users } from 'lucide-react';
import MediaImage from '../components/MediaImage.jsx';
import { formatPlayers, normalizeText, toFavoritePayload } from '../utils/helpers.js';

const filters = ['All', 'Publishers', 'Developers', 'Hardware Brands', 'Platforms'];

export default function Companies({ companies, games, favorites, onNavigate, onToggleFavorite }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(companies[0]?.id);
  const isFavorite = (id) => favorites.some((favorite) => favorite.type === 'company' && favorite.id === id);

  const visible = useMemo(() => {
    const query = normalizeText(search);
    return companies.filter((company) => {
      const typeMatch =
        filter === 'All' ||
        (filter === 'Publishers' && company.type === 'Publisher') ||
        (filter === 'Developers' && company.type === 'Developer') ||
        (filter === 'Hardware Brands' && company.type === 'Hardware Brand') ||
        (filter === 'Platforms' && company.type === 'Platform');
      const searchMatch = !query || normalizeText(`${company.name} ${company.type} ${company.country}`).includes(query);
      return typeMatch && searchMatch;
    });
  }, [companies, filter, search]);

  const selected = visible.find((company) => company.id === selectedId) || visible[0] || companies[0];
  const filterCounts = useMemo(() => filters.reduce((acc, item) => {
    acc[item] = companies.filter((company) => (
      item === 'All' ||
      (item === 'Publishers' && company.type === 'Publisher') ||
      (item === 'Developers' && company.type === 'Developer') ||
      (item === 'Hardware Brands' && company.type === 'Hardware Brand') ||
      (item === 'Platforms' && company.type === 'Platform')
    )).length;
    return acc;
  }, {}), [companies]);

  const companyGames = (selected.popularGames || [])
    .map((id) => games.find((game) => game.id === id))
    .filter(Boolean);
  const heroGame = companyGames[0];
  const wikiFacts = [
    { label: 'Headquarters', value: selected.country, icon: Globe2 },
    { label: 'Portfolio focus', value: selected.type === 'Hardware Brand' ? 'Gaming hardware' : companyGames.map((game) => game.genre || game.genres?.[0]).filter(Boolean).slice(0, 2).join(' / ') || 'Game publishing', icon: Building2 },
    { label: 'Community', value: `${formatPlayers(selected.followers)} followers`, icon: Users },
  ];

  return (
    <section className="page page--companies">
      <div className="page-title">
        <span>06</span>
        <div>
          <h1>Companies</h1>
          <p>Discover game publishers, developers and hardware partners powering your favorite worlds.</p>
        </div>
      </div>

      <div className="split-layout split-layout--companies">
        <main>
          <div className="filters-toolbar">
            <div className="chip-row">
              {filters.map((item) => (
                <button className={`chip-button ${filter === item ? 'is-active' : ''}`} type="button" key={item} onClick={() => setFilter(item)}>
                  {item} <span>{filterCounts[item] || 0}</span>
                </button>
              ))}
            </div>
            <label className="search-field">
              <Search size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search companies..." />
            </label>
            <button className="icon-button is-active" type="button" aria-label="Grid view">
              <Grid2X2 size={17} />
            </button>
          </div>

          <div className="company-grid">
            {visible.map((company) => (
              <article className={`company-card ${selected.id === company.id ? 'is-selected' : ''}`} key={company.id}>
                <button className="company-card__body" type="button" onClick={() => setSelectedId(company.id)}>
                  <span
                    className={`company-logo ${company.logoShape === 'wide' ? 'is-wide' : ''} ${company.logoTone === 'invert' ? 'is-inverted' : ''}`}
                    style={{ '--company-accent': company.accent }}
                  >
                    <MediaImage src={company.logoUrl} alt={`${company.name} logo`} fit="contain" fallbackLabel={company.name} />
                  </span>
                  <h3>{company.name} <CheckCircle2 size={16} /></h3>
                  <small>{company.type}</small>
                  <p>{company.description}</p>
                  <div className="company-stats">
                    <span><Calendar size={16} /> {company.founded}<small>Founded</small></span>
                    <span><Users size={16} /> {formatPlayers(company.followers)}<small>Followers</small></span>
                  </div>
                </button>
                <div className="thumbnail-row">
                  {(company.popularGames || []).slice(0, 3).map((gameId) => {
                    const game = games.find((item) => item.id === gameId);
                    return game ? <MediaImage key={gameId} src={game.image} alt={game.title} fallbackLabel={game.title} /> : null;
                  })}
                </div>
                <div className="game-card__actions">
                  <button className="ghost-button ghost-button--accent" type="button" onClick={() => setSelectedId(company.id)}>View Company</button>
                  <button className={`icon-button heart-button ${isFavorite(company.id) ? 'is-active' : ''}`} type="button" onClick={() => onToggleFavorite(toFavoritePayload('company', company))}>
                    <Star size={17} fill={isFavorite(company.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </main>

        <aside className="company-detail panel" key={selected.id}>
          <div className="company-detail__hero">
            {heroGame ? (
              <MediaImage
                className="company-detail__backdrop"
                src={heroGame.hero || heroGame.image}
                alt=""
                fallbackLabel={heroGame.title}
              />
            ) : null}
            <span
              className={`company-logo company-logo--large ${selected.logoShape === 'wide' ? 'is-wide' : ''} ${selected.logoTone === 'invert' ? 'is-inverted' : ''}`}
              style={{ '--company-accent': selected.accent }}
            >
              <MediaImage src={selected.logoUrl} alt={`${selected.name} logo`} fit="contain" fallbackLabel={selected.name} />
            </span>
            <div>
              <h2>{selected.name} <CheckCircle2 size={18} /></h2>
              <small>{selected.type}</small>
              <div className="chip-row">
                <span className="chip">{selected.country}</span>
                <span className="chip">AAA</span>
                <span className="chip">Rating {selected.rating}</span>
              </div>
            </div>
          </div>
          <p>{selected.description}</p>
          <div className="company-profile-copy">
            <strong>Company intelligence</strong>
            <p>
              GIGA tracks {selected.name} across verified media drops, catalog changes, community activity and platform signals.
              The profile combines publisher context with the games and products that matter most to players.
            </p>
          </div>
          <div className="company-wiki">
            {wikiFacts.map(({ label, value, icon: Icon }) => (
              <article key={label}>
                <Icon size={16} />
                <small>{label}</small>
                <strong>{value}</strong>
              </article>
            ))}
          </div>
          <div className="metric-cards">
            <article><small>Founded</small><strong>{selected.founded}</strong></article>
            <article><small>Followers</small><strong>{formatPlayers(selected.followers)}</strong></article>
            <article><small>Popular Games</small><strong>{selected.popularGames?.length || 0}</strong></article>
          </div>
          <div className="panel-title">
            <h3>Popular Games</h3>
            <button className="text-button" type="button">View all games</button>
          </div>
          <div className="company-games">
            {companyGames.map((game) => (
              <button type="button" key={game.id} onClick={() => onNavigate('game', game.id)}>
                <MediaImage src={game.image} alt={game.title} fallbackLabel={game.title} />
                <strong>{game.title}</strong>
                <span><Star size={13} fill="currentColor" /> {game.rating}</span>
              </button>
            ))}
          </div>
          <div className="company-news">
            <h3>Recent News</h3>
            {[
              `${selected.name} updates its premium catalog hub with verified media assets`,
              `${selected.type} spotlight: community activity rises across ${companyGames[0]?.title || 'top products'}`,
              `${selected.name} weekend coverage adds news, deals and player sentiment`,
            ].map((item, index) => (
              <article key={item}>
                <span>{index + 1}</span>
                <p>{item}</p>
                <small>{index + 2}h ago</small>
              </article>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
