import React from 'react';
import { Sparkles } from 'lucide-react';

export default function EmptyState({ title, text, actionLabel, onAction }) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon">
        <Sparkles size={24} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {actionLabel ? (
        <button className="primary-button" type="button" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
