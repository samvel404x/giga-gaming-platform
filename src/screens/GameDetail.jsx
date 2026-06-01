import React, { useMemo, useState } from 'react';
import { Bookmark, Check, ExternalLink, Heart, MessageCircle, Play, Share2, Star, ThumbsUp } from 'lucide-react';
import GameCard from '../components/GameCard.jsx';
import MediaImage from '../components/MediaImage.jsx';
import MediaModal from '../components/MediaModal.jsx';
import { formatPlayers, toFavoritePayload, uid } from '../utils/helpers.js';

const tabs = ['Overview', 'Media', 'Reviews', 'Requirements', 'Related'];
const starSymbol = '\u2605';

export default function GameDetail({
  game,
  games,
  library,
  favorites,
  onNavigate,
  onAddLibrary,
  onToggleFavorite,
}) {
  const [tab, setTab] = useState('Overview');
  const [selectedMedia, setSelectedMedia] = useState(0);
  const [modal, setModal] = useState(null);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewFilter, setReviewFilter] = useState('All');
  const [shareCopied, setShareCopied] = useState(false);
  const [reviews, setReviews] = useState([
    { id: 'r1', user: 'AbyssWalker', rating: 5, body: 'A masterpiece. The world, the lore and the combat loop still feel handcrafted after dozens of hours.', time: '2 days ago', likes: 128, playtime: '126h', badge: 'Verified Owner' },
    { id: 'r2', user: 'LoneSeeker', rating: 5, body: 'The pacing is confident and the world rewards patience. It is demanding, but never feels empty.', time: '5 days ago', likes: 91, playtime: '84h', badge: 'Played 80h+' },
    { id: 'r3', user: 'GrimTarnished', rating: 4, body: 'The scale is insane. Some late-game difficulty spikes are rough, but the exploration carries it.', time: '1 week ago', likes: 17, playtime: '58h', badge: 'Community' },
    { id: 'r4', user: 'PatchRunner', rating: 5, body: 'Performance is much better with current patches and the visual direction still looks premium.', time: '1 week ago', likes: 44, playtime: '72h', badge: 'Verified Owner' },
    { id: 'r5', user: 'Nocturne', rating: 4, body: 'Strong build variety and memorable encounters. I wish onboarding explained a few systems better.', time: '2 weeks ago', likes: 26, playtime: '39h', badge: 'Played 30h+' },
    { id: 'r6', user: 'GlassMage', rating: 5, body: 'A rare game where screenshots, music and mechanics all support the same mood. Easy recommendation.', time: '3 weeks ago', likes: 63, playtime: '103h', badge: 'Verified Owner' },
  ]);

  const detail = useMemo(() => ({
    features: game.features || ['Single Player', 'Cloud Saves', 'Achievements', 'Controller Support'],
    requirements: game.requirements || {
      minimum: ['Windows 10', 'Core i5', '8 GB RAM', 'GTX 1060', '60 GB SSD'],
      recommended: ['Windows 11', 'Core i7', '16 GB RAM', 'RTX 3060', '80 GB SSD'],
    },
    reviewDistribution: game.reviewDistribution || [70, 16, 7, 4, 3],
  }), [game]);

  const screenshots = (game.screenshots?.length ? game.screenshots : [game.hero, game.image, game.cover]).filter(Boolean);
  const trailer = game.movies?.[0] || null;
  const storeUrl = game.steamAppId
    ? `https://store.steampowered.com/app/${game.steamAppId}`
    : `https://store.steampowered.com/search/?term=${encodeURIComponent(game.title)}`;
  const detailedDescription = game.longDescription || [
    game.description,
    `${game.title} combines ${game.genres?.slice(0, 3).join(', ') || 'premium game systems'} with publisher media, current player signals, requirements, community reviews and related recommendations. Use this detail page to inspect the game before adding it to your library or favorites.`,
  ].filter(Boolean).join(' ');
  const mediaItems = [
    ...(trailer?.thumbnail
      ? [{
          type: 'video',
          src: trailer.thumbnail,
          mp4: trailer.mp4,
          webm: trailer.webm,
          sourceUrl: trailer.sourceUrl || trailer.source || trailer.mp4 || trailer.webm,
          title: trailer.name || `${game.title} trailer`,
          description: detailedDescription,
        }]
      : []),
    ...screenshots.map((src, index) => ({ type: 'image', src, title: `${game.title} screenshot ${index + 1}` })),
  ];
  const selectedItem = mediaItems[selectedMedia] || mediaItems[0] || { type: 'image', src: game.hero || game.image, title: game.title };
  const selectedIsVideo = selectedItem.type === 'video';
  const visibleMedia = mediaItems.slice(0, 6);
  const extraMediaCount = Math.max(0, mediaItems.length - visibleMedia.length);
  const isFavorite = favorites.some((favorite) => favorite.type === 'game' && favorite.id === game.id);
  const inLibrary = library.some((item) => item.id === game.id);
  const related = games.filter((item) => item.id !== game.id && item.genres?.some((genre) => game.genres?.includes(genre))).slice(0, 4);
  const reviewFilters = ['All', 'Positive', 'Critical', 'Recent', 'Most Helpful'];
  const visibleReviews = reviews
    .filter((review) => {
      if (reviewFilter === 'Positive') return review.rating >= 4;
      if (reviewFilter === 'Critical') return review.rating <= 3;
      return true;
    })
    .sort((a, b) => {
      if (reviewFilter === 'Most Helpful') return b.likes - a.likes;
      if (reviewFilter === 'Recent') return a.id.startsWith('review') ? -1 : 0;
      return 0;
    });

  const openMedia = (item, index = selectedMedia) => {
    const current = item || selectedItem;
    setModal({
      mode: current.type === 'video' ? 'video' : 'image',
      index: Math.max(0, index),
      item: {
        ...current,
        title: current.title || game.title,
        description: current.description || detailedDescription,
      },
    });
  };

  const shareGame = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: game.title, text: game.description, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 1400);
    } catch {
      setShareCopied(false);
    }
  };

  const handleLibraryAction = () => {
    if (inLibrary) {
      onNavigate('library');
      return;
    }
    onAddLibrary(game);
  };

  const submitReview = (event) => {
    event.preventDefault();
    if (!reviewText.trim()) return;
    setReviews((current) => [
      { id: uid('review'), user: 'ShadowHunter', rating: reviewRating, body: reviewText.trim(), time: 'Just now', likes: 0, playtime: '86h', badge: 'Local Review' },
      ...current,
    ]);
    setReviewText('');
    setReviewRating(5);
  };

  return (
    <section className="page page--detail">
      {modal ? (
        <MediaModal
          item={modal.item}
          mode={modal.mode}
          items={mediaItems}
          index={modal.index}
          onClose={() => setModal(null)}
          onSelect={(nextIndex) => {
            const nextItem = mediaItems[nextIndex];
            if (!nextItem) return;
            setModal({
              mode: nextItem.type === 'video' ? 'video' : 'image',
              index: nextIndex,
              item: {
                ...nextItem,
                title: nextItem.title || game.title,
                description: nextItem.description || detailedDescription,
              },
            });
          }}
        />
      ) : null}
      <div className="detail-hero">
        <aside className="detail-summary">
          <div className="page-title page-title--compact">
            <span>04</span>
            <div>
              <h1>Game Detail</h1>
              <p>{game.publisher || 'GIGA'} / {game.releaseDate || 'Available now'}</p>
            </div>
          </div>
          <h2>{game.title}</h2>
          <div className="chip-row">
            {(game.genres || [game.genre]).slice(0, 4).map((genre) => (
              <span className="chip" key={genre}>
                {genre}
              </span>
            ))}
          </div>
          <div className="detail-rating">
            <strong>{game.rating}</strong>
            <span>
              {Array.from({ length: 5 }, (_, index) => (
                <Star key={index} size={18} fill={index < Math.round(game.rating || 4) ? 'currentColor' : 'none'} />
              ))}
            </span>
            <small>{(game.reviews || 10000).toLocaleString('en-US')} reviews</small>
          </div>
          <div className="detail-facts">
            <span>
              <small>Developer</small>
              <strong>{game.developer || 'Independent Studio'}</strong>
            </span>
            <span>
              <small>Publisher</small>
              <strong>{game.publisher || 'Global Publisher'}</strong>
            </span>
            <span>
              <small>Release Date</small>
              <strong>{game.releaseDate || 'TBA'}</strong>
            </span>
          </div>
          <p>{detailedDescription}</p>
          <div className="hero-actions">
            <a className="primary-button" href={storeUrl} target="_blank" rel="noreferrer">
              <ExternalLink size={18} /> Open Store
            </a>
            <button className="ghost-button" type="button" onClick={handleLibraryAction}>
              <Bookmark size={17} /> {inLibrary ? 'Open Library' : 'Add to Library'}
            </button>
            <button className={`icon-button heart-button ${isFavorite ? 'is-active' : ''}`} type="button" onClick={() => onToggleFavorite(toFavoritePayload('game', game))}>
              <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
            <button className={`icon-button ${shareCopied ? 'is-success' : ''}`} type="button" onClick={shareGame} aria-label="Share game">
              {shareCopied ? <Check size={18} /> : <Share2 size={18} />}
            </button>
          </div>
        </aside>

        <div className="detail-media">
          <div
            className={`detail-media__stage ${selectedIsVideo ? 'is-video' : 'is-image'}`}
            role="button"
            tabIndex={0}
            onClick={() => openMedia(selectedItem, selectedMedia)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') openMedia(selectedItem, selectedMedia);
            }}
          >
            <MediaImage src={selectedItem.src} alt={selectedItem.title || game.title} fallbackLabel={game.title} />
            {selectedIsVideo ? (
              <button
                className="play-orb detail-play"
                type="button"
                aria-label="Open trailer"
                onClick={(event) => {
                  event.stopPropagation();
                  openMedia(selectedItem, selectedMedia);
                }}
              >
                <Play fill="currentColor" size={32} />
              </button>
            ) : null}
            <span className="duration-pill">{selectedIsVideo ? 'Trailer' : 'Screenshot'}</span>
          </div>
          <div className="screenshot-strip">
            {visibleMedia.map((item, index) => (
              <button className={selectedMedia === index ? 'is-active' : ''} type="button" key={`${item.src}-${index}`} onClick={() => setSelectedMedia(index)}>
                <MediaImage src={item.src} alt={item.title || `${game.title} media ${index + 1}`} fallbackLabel={game.title} />
                {item.type === 'video' ? <span className="play-orb play-orb--tiny"><Play size={12} fill="currentColor" /></span> : null}
              </button>
            ))}
            <button
              className="more-tile"
              type="button"
              onClick={() => openMedia(mediaItems[visibleMedia.length] || selectedItem, Math.min(visibleMedia.length, Math.max(0, mediaItems.length - 1)))}
            >
              {extraMediaCount ? `+${extraMediaCount}` : 'All'}
              <small>Media</small>
            </button>
          </div>
        </div>
      </div>

      <div className="tabs" role="tablist">
        {tabs.map((item) => (
          <button className={tab === item ? 'is-active' : ''} type="button" role="tab" key={item} onClick={() => setTab(item)}>
            {item}
          </button>
        ))}
      </div>

      <div className="tab-stage" key={tab}>
        {tab === 'Overview' ? (
          <div className="dashboard-grid dashboard-grid--detail">
            <section className="panel">
              <div className="panel-title">
                <h2>Game Overview</h2>
              </div>
              <div className="metric-cards">
                <article><small>Players Online</small><strong>{formatPlayers(game.players || 0)}</strong></article>
                <article><small>Peak 24h</small><strong>{formatPlayers(game.peak || game.players || 0)}</strong></article>
                <article><small>You Played</small><strong>86h</strong></article>
                <article><small>Achievements</small><strong>42/42</strong></article>
              </div>
              <div className="feature-grid">
                {detail.features.map((feature) => (
                  <span key={feature}>{feature}</span>
                ))}
              </div>
              <div className="external-links">
                <a href={`https://store.steampowered.com/search/?term=${encodeURIComponent(game.title)}`} target="_blank" rel="noreferrer">
                  Official Store <ExternalLink size={15} />
                </a>
                <button type="button">Community Hub</button>
              </div>
            </section>
            <section className="panel">
              <div className="panel-title">
                <h2>About this game</h2>
              </div>
              <p className="body-copy">{detailedDescription}</p>
              <div className="chip-row">
                {(game.tags || game.genres || []).map((tag) => (
                  <span className="chip" key={tag}>{tag}</span>
                ))}
              </div>
              <div className="detail-spec-grid">
                <span><small>Developer</small><strong>{game.developer || 'Verified studio'}</strong></span>
                <span><small>Publisher</small><strong>{game.publisher || 'Official publisher'}</strong></span>
                <span><small>Release</small><strong>{game.releaseDate || 'Available now'}</strong></span>
                <span><small>Platform</small><strong>{game.platform || 'PC'}</strong></span>
                <span><small>Library State</small><strong>{inLibrary ? 'Added' : 'Ready'}</strong></span>
                <span><small>Community</small><strong>{formatPlayers(game.players || 0)} online</strong></span>
              </div>
            </section>
          </div>
        ) : null}

        {tab === 'Media' ? (
          <section className="panel">
            <div className="media-grid">
              {mediaItems.slice(0, 12).map((item, index) => (
                <button type="button" key={`${item.src}-${index}`} onClick={() => openMedia(item, index)}>
                  <MediaImage src={item.src} alt={item.title || `${game.title} media ${index + 1}`} fallbackLabel={game.title} />
                  {item.type === 'video' ? <span className="play-orb play-orb--small"><Play size={16} fill="currentColor" /></span> : null}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {tab === 'Reviews' ? (
          <div className="reviews-layout">
            <section className="panel">
              <div className="review-summary">
                <div className="review-score">
                  <strong>{game.rating}</strong>
                  <span>
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star key={index} size={18} fill={index < Math.round(game.rating || 4) ? 'currentColor' : 'none'} />
                    ))}
                  </span>
                  <small>{(game.reviews || 10000).toLocaleString('en-US')} reviews</small>
                </div>
                <div>
                  <b>{Math.round(detail.reviewDistribution[0] + detail.reviewDistribution[1])}% positive</b>
                  <small>Based on current store and GIGA community signals.</small>
                </div>
              </div>
              <div className="rating-bars rating-bars--clean">
                {detail.reviewDistribution.map((value, index) => (
                  <span key={index}>{5 - index}{starSymbol} <i style={{ width: `${value}%` }} /> {value}%</span>
                ))}
              </div>
              <form className="review-form" onSubmit={submitReview}>
                <label>
                  Your rating
                  <span className="star-selector" role="radiogroup" aria-label="Review rating">
                    {[1, 2, 3, 4, 5].map((score) => (
                      <button
                        className={score <= reviewRating ? 'is-active' : ''}
                        type="button"
                        role="radio"
                        aria-checked={score === reviewRating}
                        key={score}
                        onClick={() => setReviewRating(score)}
                      >
                        <Star size={20} fill={score <= reviewRating ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                  </span>
                </label>
                <textarea value={reviewText} onChange={(event) => setReviewText(event.target.value)} placeholder="What did you think of the game?" maxLength={1000} />
                <button className="primary-button" type="submit">Submit Review</button>
              </form>
            </section>
            <section className="panel">
              <div className="review-filter-row">
                {reviewFilters.map((item) => (
                  <button className={reviewFilter === item ? 'is-active' : ''} type="button" key={item} onClick={() => setReviewFilter(item)}>
                    {item}
                  </button>
                ))}
              </div>
              <div className="comments-list">
                {visibleReviews.map((review, index) => (
                  <article key={review.id} style={{ '--row-index': index }}>
                    <div className="avatar-mini">{review.user.slice(0, 1)}</div>
                    <div>
                      <header>
                        <strong>{review.user}</strong>
                        <small>{review.badge} / {review.playtime}</small>
                      </header>
                      <span className="review-stars">{starSymbol.repeat(review.rating)} / {review.time}</span>
                      <p>{review.body}</p>
                      <button type="button"><ThumbsUp size={14} /> Helpful ({review.likes})</button>
                      <button type="button"><MessageCircle size={14} /> Reply</button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        ) : null}

        {tab === 'Requirements' ? (
          <section className="panel requirements-panel">
            {['minimum', 'recommended'].map((tier) => (
              <div key={tier}>
                <h3>{tier}</h3>
                {detail.requirements[tier].map((spec) => (
                  <span key={spec}>{spec}</span>
                ))}
              </div>
            ))}
          </section>
        ) : null}

        {tab === 'Related' ? (
          <div className="cards-grid cards-grid--related">
            {(related.length ? related : games.slice(0, 4)).map((item) => (
              <GameCard key={item.id} game={item} onView={(id) => onNavigate('game', id)} onFavorite={(favorite) => onToggleFavorite(toFavoritePayload('game', favorite))} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
