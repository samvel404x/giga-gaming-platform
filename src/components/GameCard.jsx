import React from 'react';
import { Bookmark, CheckCircle2, Clock, Heart, MoreHorizontal, Play, Star, Trash2 } from 'lucide-react';
import Dropdown from './Dropdown.jsx';
import MediaImage from './MediaImage.jsx';

export default function GameCard({
  game,
  variant = 'default',
  isFavorite = false,
  inLibrary = false,
  onView,
  onFavorite,
  onAddLibrary,
  onRemoveLibrary,
  onMarkCompleted,
  onStatusChange,
}) {
  const title = game.title || game.name;
  const genre = game.genre || game.genres?.[0] || 'Game';

  return (
    <article className={`game-card game-card--${variant}`}>
      <div className="game-card__media">
        <MediaImage src={game.image || game.hero || game.cover} alt={title} fallbackLabel={title} fit="cover" />
        <div className="shine" />
        {game.status ? <span className="game-card__status">{game.status}</span> : null}
        {variant === 'library' && game.status === 'Playing Now' ? (
          <span className="play-orb play-orb--small">
            <Play fill="currentColor" size={18} />
          </span>
        ) : null}
      </div>
      <div className="game-card__body">
        <div className="game-card__title-row">
          <div>
            <h3>{title}</h3>
            <p>
              {genre}
              {game.store ? ` / ${game.store}` : ''}
            </p>
          </div>
          {variant === 'compact' ? <MoreHorizontal size={18} /> : null}
        </div>
        <div className="game-card__meta">
          <span>
            <Star size={15} fill="currentColor" /> {game.rating?.toFixed ? game.rating.toFixed(1) : game.rating}
          </span>
          {game.lastPlayed ? (
            <span>
              <Clock size={14} /> {game.lastPlayed}
            </span>
          ) : null}
          {typeof game.progress === 'number' ? <span>{game.progress}%</span> : null}
        </div>
        {typeof game.progress === 'number' ? (
          <div className="progress-track" aria-label={`${title} progress`}>
            <span style={{ width: `${game.progress}%` }} />
          </div>
        ) : null}
        {variant === 'library' && onStatusChange ? (
          <Dropdown
            className="status-select"
            value={game.status || 'Recently Added'}
            onChange={(nextStatus) => onStatusChange(game.id, nextStatus)}
            ariaLabel={`Change ${title} status`}
            options={['Recently Added', 'Playing Now', 'Completed', 'Wishlist']}
          />
        ) : null}
        <div className="game-card__actions">
          <button className="ghost-button ghost-button--accent" type="button" onClick={() => onView?.(game.id)}>
            {variant === 'library' ? 'More Info' : 'View Game'}
          </button>
          {onAddLibrary ? (
            <button
              className={`icon-button ${inLibrary ? 'is-active' : ''}`}
              type="button"
              aria-label={inLibrary ? 'In library' : 'Add to library'}
              onClick={() => onAddLibrary(game)}
            >
              {inLibrary ? <CheckCircle2 size={18} /> : <Bookmark size={18} />}
            </button>
          ) : null}
          {onMarkCompleted ? (
            <button className="icon-button" type="button" aria-label="Mark completed" onClick={() => onMarkCompleted(game.id)}>
              <CheckCircle2 size={18} />
            </button>
          ) : null}
          {onRemoveLibrary ? (
            <button className="icon-button danger" type="button" aria-label="Remove from library" onClick={() => onRemoveLibrary(game.id)}>
              <Trash2 size={18} />
            </button>
          ) : null}
          {onFavorite ? (
            <button
              className={`icon-button heart-button ${isFavorite ? 'is-active' : ''}`}
              type="button"
              aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'}
              onClick={() => onFavorite(game)}
            >
              <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
