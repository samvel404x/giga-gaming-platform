import React from 'react';
import { X } from 'lucide-react';
import MediaImage from './MediaImage.jsx';

export default function FavoritesDrawer({ open, favorites, onClose, onNavigate, onRemove }) {
  return (
    <div className={`drawer-layer ${open ? 'is-open' : ''}`} role="presentation" onMouseDown={onClose}>
      <aside className="favorites-drawer" role="dialog" aria-modal="true" aria-label="Favorites drawer" onMouseDown={(event) => event.stopPropagation()}>
        <div className="panel-header">
          <div>
            <small>Saved across GIGA</small>
            <h2>Favorites</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close favorites drawer">
            <X size={18} />
          </button>
        </div>
        <div className="drawer-list">
          {favorites.length ? (
            favorites.slice(0, 10).map((favorite, index) => (
              <article className="drawer-item" key={`${favorite.type}-${favorite.id}`} style={{ '--row-index': index }}>
                <MediaImage src={favorite.image} alt={favorite.title} fallbackLabel={favorite.title} />
                <button type="button" onClick={() => onNavigate(favorite)}>
                  <strong>{favorite.title}</strong>
                  <span>{favorite.genre} / {favorite.meta}</span>
                </button>
                <button className="text-danger" type="button" onClick={() => onRemove(favorite)}>
                  Remove
                </button>
              </article>
            ))
          ) : (
            <div className="empty-state empty-state--small">
              <strong>No favorites yet</strong>
              <p>Use the heart button on games, deals, hardware and companies.</p>
            </div>
          )}
        </div>
        <button className="primary-button drawer-wide" type="button" onClick={() => onNavigate({ type: 'favorites' })}>
          Open Favorites
        </button>
      </aside>
    </div>
  );
}
