import React from 'react';
import { Search } from 'lucide-react';
import MediaImage from './MediaImage.jsx';

export default function SearchOverlay({ query, results, onSelect }) {
  if (!query.trim()) return null;

  return (
    <div className="search-overlay" role="listbox" aria-label="Search results">
      {results.length ? (
        results.slice(0, 7).map((result, index) => (
          <button
            className="search-row"
            type="button"
            key={`${result.type}-${result.id}`}
            style={{ '--row-index': index }}
            onClick={() => onSelect(result)}
          >
            {result.image ? (
              <MediaImage src={result.image} alt={result.title} fallbackLabel={result.title} />
            ) : (
              <span className="search-row__icon">
                <Search size={16} />
              </span>
            )}
            <span>
              <strong>{result.title}</strong>
              <small>{result.type} · {result.meta}</small>
            </span>
          </button>
        ))
      ) : (
        <div className="search-empty">
          <Search size={18} />
          <p>No results for “{query}”</p>
        </div>
      )}
    </div>
  );
}
