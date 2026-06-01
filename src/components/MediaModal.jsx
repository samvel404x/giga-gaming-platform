import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Play, X } from 'lucide-react';
import MediaImage from './MediaImage.jsx';

const getYouTubeEmbedUrl = (url) => {
  const value = String(url || '');
  const match = value.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?]+)/);
  return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0&modestbranding=1` : '';
};

export default function MediaModal({ item, mode = 'image', items = [], index = 0, onClose, onSelect }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (items.length > 1 && event.key === 'ArrowRight') onSelect?.((index + 1) % items.length);
      if (items.length > 1 && event.key === 'ArrowLeft') onSelect?.((index - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [index, items.length, onClose, onSelect]);

  if (!item) return null;
  const sourceUrl = item.sourceUrl || item.source || item.src || item.image || item.hero;
  const youtubeEmbedUrl = getYouTubeEmbedUrl(item.sourceUrl || item.source);
  const canNavigate = items.length > 1 && onSelect;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="media-modal"
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'video' ? 'Trailer player' : 'Media viewer'}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Close media">
          <X size={18} />
        </button>
        {canNavigate ? (
          <>
            <button className="icon-button media-modal__arrow media-modal__arrow--left" type="button" onClick={() => onSelect((index - 1 + items.length) % items.length)} aria-label="Previous media">
              <ChevronLeft size={18} />
            </button>
            <button className="icon-button media-modal__arrow media-modal__arrow--right" type="button" onClick={() => onSelect((index + 1) % items.length)} aria-label="Next media">
              <ChevronRight size={18} />
            </button>
          </>
        ) : null}
        <div className="media-modal__stage">
          <MediaImage src={item.src || item.image || item.hero} alt={item.title || 'Media'} fit={mode === 'video' ? 'cover' : 'contain'} />
          {mode === 'video' ? (
            youtubeEmbedUrl ? (
              <iframe
                className="media-modal__video"
                src={youtubeEmbedUrl}
                title={item.title || 'Official trailer'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : item.mp4 || item.webm ? (
              <video className="media-modal__video" controls autoPlay playsInline poster={item.src || item.image || item.hero}>
                {item.webm ? <source src={item.webm} type="video/webm" /> : null}
                {item.mp4 ? <source src={item.mp4} type="video/mp4" /> : null}
              </video>
            ) : (
              <div className="media-modal__video-overlay">
                <span className="play-orb">
                  <Play fill="currentColor" size={34} />
                </span>
                <p>Official trailer preview</p>
                <small>Open source to watch the full video from the publisher channel.</small>
              </div>
            )
          ) : null}
        </div>
        <div className="media-modal__footer">
          <div>
            <strong>{item.title || 'GIGA media'}</strong>
            <p>{item.description || 'High-resolution media from the selected official asset set.'}</p>
          </div>
          <a className="ghost-button" href={sourceUrl} target="_blank" rel="noreferrer">
            Source <ExternalLink size={15} />
          </a>
        </div>
        {canNavigate ? (
          <div className="media-modal__thumbs">
            {items.map((entry, entryIndex) => (
              <button
                className={entryIndex === index ? 'is-active' : ''}
                type="button"
                key={`${entry.src}-${entryIndex}`}
                onClick={() => onSelect(entryIndex)}
                aria-label={`Open media ${entryIndex + 1}`}
              >
                <MediaImage src={entry.src || entry.image || entry.hero} alt={entry.title || 'Media thumbnail'} fallbackLabel={entry.title || 'GIGA'} />
                {entry.type === 'video' ? <span><Play size={11} fill="currentColor" /></span> : null}
              </button>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
