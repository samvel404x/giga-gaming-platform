import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Cpu, ExternalLink, Gauge, Heart, Monitor, ShieldCheck, ShoppingCart, SlidersHorizontal, Star, Zap } from 'lucide-react';
import Dropdown from '../components/Dropdown.jsx';
import MediaImage from '../components/MediaImage.jsx';
import { formatPrice, toFavoritePayload } from '../utils/helpers.js';

const categories = ['All', 'GPU', 'CPU', 'Monitors', 'Keyboards', 'Mice', 'Headsets', 'Accessories'];

export default function Hardware({ hardwareItems, games = [], favorites, onToggleFavorite }) {
  const [budget, setBudget] = useState(4000);
  const [resolution, setResolution] = useState('1440p');
  const [brand, setBrand] = useState('All');
  const [sort, setSort] = useState('Best Match');
  const [category, setCategory] = useState('All');
  const [selectedBuild, setSelectedBuild] = useState(hardwareItems.builds[0]);
  const [setup, setSetup] = useState([]);
  const buildsRailRef = useRef(null);

  const brands = ['All', 'NVIDIA', 'AMD', 'Intel', 'ASUS', 'Corsair', 'Razer', 'SteelSeries'];
  const isFavorite = (id) => favorites.some((favorite) => favorite.id === id && favorite.type === 'hardware');

  const visibleBuilds = useMemo(() => {
    return hardwareItems.builds.filter((build) => build.price <= budget || build.id === selectedBuild.id);
  }, [budget, hardwareItems.builds, selectedBuild.id]);

  const peripherals = useMemo(() => {
    let list = hardwareItems.peripherals.filter((item) => category === 'All' || item.category === category);
    if (brand !== 'All') list = list.filter((item) => item.brand === brand);
    if (sort === 'Price Low') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'Price High') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'Rating') list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [brand, category, hardwareItems.peripherals, sort]);

  const total = selectedBuild.price + setup.reduce((sum, item) => sum + item.price, 0);
  const resolutionFactor = { '1080p': 1.28, '1440p': 1, '4K': 0.68 }[resolution] || 1;
  const selectedExpectedFps = Math.max(45, Math.round(selectedBuild.fps * resolutionFactor));
  const selectedPeakFps = Math.max(selectedExpectedFps + 18, Math.round(selectedBuild.peakFps * resolutionFactor));
  const targetGames = useMemo(() => {
    const preferredIds = ['elden-ring', 'cyberpunk-2077', 'starfield', 'baldurs-gate-3'];
    return preferredIds.map((id) => games.find((game) => game.id === id)).filter(Boolean).slice(0, 3);
  }, [games]);

  const addToSetup = (item) => {
    setSetup((current) => (current.some((entry) => entry.id === item.id) ? current : [...current, item]));
  };
  const removeFromSetup = (id) => {
    setSetup((current) => current.filter((item) => item.id !== id));
  };
  const scrollBuilds = (direction) => {
    buildsRailRef.current?.scrollBy({ left: direction * 340, behavior: 'smooth' });
  };
  const openBuildSource = () => {
    window.open(selectedBuild.productUrl || 'https://nzxt.com/collection/gaming-pcs', '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="page page--hardware">
      <div className="page-title">
        <span>05</span>
        <div>
          <h1>Build Your Perfect Rig</h1>
          <p>Choose a prebuilt system or customize to match your playstyle.</p>
        </div>
      </div>

      <div className="hardware-shell">
        <main>
          <section className="filters-toolbar hardware-filters">
            <label className="budget-control">
              <span>Budget</span>
              <input type="range" min="500" max="4000" step="100" value={budget} onChange={(event) => setBudget(Number(event.target.value))} />
              <strong>{formatPrice(budget)}</strong>
            </label>
            <div className="segmented">
              {['1080p', '1440p', '4K'].map((item) => (
                <button className={resolution === item ? 'is-active' : ''} type="button" key={item} onClick={() => setResolution(item)}>
                  {item}
                </button>
              ))}
            </div>
            <label className="select-field">
              <Dropdown label="Brand" value={brand} options={brands} onChange={setBrand} />
            </label>
            <label className="select-field">
              <SlidersHorizontal size={15} />
              <Dropdown value={sort} options={['Best Match', 'Price Low', 'Price High', 'Rating']} onChange={setSort} ariaLabel="Sort hardware" />
            </label>
          </section>

          <section className="section-block">
            <div className="section-heading section-heading--inline">
              <div>
                <h2><Monitor size={20} /> PC Builds</h2>
                <span>Optimized for {resolution} gaming</span>
              </div>
              <div className="rail-actions" aria-label="Scroll PC builds">
                <button className="icon-button" type="button" onClick={() => scrollBuilds(-1)} aria-label="Previous build">
                  <ArrowLeft size={17} />
                </button>
                <button className="icon-button" type="button" onClick={() => scrollBuilds(1)} aria-label="Next build">
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>
            <div className="hardware-grid hardware-grid--builds" ref={buildsRailRef}>
              {visibleBuilds.map((build) => (
                <article className={`hardware-card ${selectedBuild.id === build.id ? 'is-selected' : ''}`} key={build.id}>
                  <MediaImage src={build.image} alt={build.name} fallbackLabel={build.name} fit="contain" />
                  <div>
                    <h3>{build.name}</h3>
                    <p>{resolution} tuned / {Math.max(45, Math.round(build.fps * resolutionFactor))}+ FPS</p>
                    <div className="spec-pills">
                      {build.specs.slice(0, 3).map((spec) => <span key={spec}>{spec}</span>)}
                    </div>
                  </div>
                  <div className="hardware-card__footer">
                    <strong>{formatPrice(build.price)}</strong>
                    <span>Est. FPS <b>{Math.max(45, Math.round(build.fps * resolutionFactor))}+</b></span>
                  </div>
                  <div className="game-card__actions">
                    <button className="primary-button" type="button" onClick={() => setSelectedBuild(build)}>View Build</button>
                    <button className={`icon-button heart-button ${isFavorite(build.id) ? 'is-active' : ''}`} type="button" onClick={() => onToggleFavorite(toFavoritePayload('hardware', build))}>
                      <Heart size={18} fill={isFavorite(build.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="section-block">
            <div className="section-heading">
              <h2><Cpu size={20} /> Peripherals & Gadgets</h2>
              <span>Complete your setup with premium gear</span>
            </div>
            <div className="chip-row">
              {categories.map((item) => (
                <button className={`chip-button ${category === item ? 'is-active' : ''}`} type="button" key={item} onClick={() => setCategory(item)}>
                  {item}
                </button>
              ))}
            </div>
            <div className="hardware-grid">
              {peripherals.map((item) => (
                <article className="hardware-card hardware-card--small" key={item.id}>
                  <MediaImage src={item.image} alt={item.name} fallbackLabel={item.name} fit="contain" />
                  <small>{item.category}</small>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <div className="hardware-card__footer">
                    <strong>{formatPrice(item.price)}</strong>
                    <span><Star size={14} fill="currentColor" /> {item.rating}</span>
                  </div>
                  <div className="game-card__actions">
                    <button className="icon-button is-active" type="button" onClick={() => addToSetup(item)} aria-label="Add to setup">
                      <ShoppingCart size={18} />
                    </button>
                    <button className={`icon-button heart-button ${isFavorite(item.id) ? 'is-active' : ''}`} type="button" onClick={() => onToggleFavorite(toFavoritePayload('hardware', item))}>
                      <Heart size={18} fill={isFavorite(item.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </main>

        <aside className="selected-build panel">
          <small>Selected Build</small>
          <h2>{selectedBuild.name}</h2>
          <MediaImage src={selectedBuild.image} alt={selectedBuild.name} fallbackLabel={selectedBuild.name} fit="contain" />
          <div className="selected-build__meta" aria-label="Selected build summary">
            <span><Gauge size={15} /> {selectedBuild.target}</span>
            <span><Star size={15} fill="currentColor" /> {selectedBuild.rating}</span>
            <span><Zap size={15} /> {selectedExpectedFps}+ FPS</span>
          </div>
          <div className="target-games">
            {targetGames.map((game) => (
              <article key={game.id}>
                <MediaImage src={game.image} alt={game.title} fallbackLabel={game.title} />
                <span>{game.title}</span>
              </article>
            ))}
            <button className="target-games__more" type="button" onClick={openBuildSource}>+12 More</button>
          </div>
          <div className="metric-cards">
            <article><small>Expected FPS</small><strong>{selectedExpectedFps}+</strong></article>
            <article><small>Peak FPS</small><strong>{selectedPeakFps}+</strong></article>
          </div>
          <div className="component-breakdown">
            <strong>Component breakdown</strong>
            {selectedBuild.specs.map((spec) => (
              <span key={spec}>{spec}</span>
            ))}
          </div>
          <div className="compatibility-grid">
            <span><b>Power</b><em>Stable</em></span>
            <span><b>Cooling</b><em>Excellent</em></span>
            <span><b>Upgrade</b><em>High</em></span>
            <span><b>Noise</b><em>Low</em></span>
          </div>
          <div className="setup-list">
            <strong>Build configurator</strong>
            <span>{selectedBuild.name} <b>{formatPrice(selectedBuild.price)}</b></span>
            {setup.length ? (
              setup.map((item) => (
                <span key={item.id}>
                  {item.name}
                  <b>{formatPrice(item.price)}</b>
                  <button className="text-button" type="button" onClick={() => removeFromSetup(item.id)}>Remove</button>
                </span>
              ))
            ) : (
              <em className="setup-empty">No extra components selected</em>
            )}
          </div>
          <div className="setup-total">
            <span>Estimated Total</span>
            <strong>{formatPrice(total)}</strong>
            <small>{resolution} target / {selectedExpectedFps}+ FPS estimated</small>
          </div>
          <div className="selected-build__assurance">
            <span><ShieldCheck size={15} /> 2 year warranty</span>
            <span><Monitor size={15} /> Ready for {resolution}</span>
            <span><Cpu size={15} /> Balanced parts</span>
          </div>
          <a className="primary-button" href={selectedBuild.productUrl || 'https://www.nvidia.com/en-us/geforce/'} target="_blank" rel="noreferrer">
            Official Product Page <ExternalLink size={16} />
          </a>
        </aside>
      </div>
    </section>
  );
}
