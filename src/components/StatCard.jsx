import React, { useEffect, useMemo, useState } from 'react';

export default function StatCard({ icon: Icon, label, value, suffix = '', delta, compact = false }) {
  const numeric = typeof value === 'number' ? value : null;
  const [count, setCount] = useState(numeric ? 0 : value);
  const target = useMemo(() => numeric || 0, [numeric]);

  useEffect(() => {
    if (!numeric || document.documentElement.dataset.motion === 'off') {
      setCount(value);
      return undefined;
    }
    let frame = 0;
    const total = 26;
    const timer = window.setInterval(() => {
      frame += 1;
      const eased = 1 - Math.pow(1 - frame / total, 3);
      setCount(Math.round(target * eased));
      if (frame >= total) window.clearInterval(timer);
    }, 22);
    return () => window.clearInterval(timer);
  }, [numeric, target, value]);

  return (
    <article className={`stat-card ${compact ? 'stat-card--compact' : ''}`}>
      {Icon ? (
        <span className="stat-card__icon" aria-hidden="true">
          <Icon size={20} />
        </span>
      ) : null}
      <div>
        <p>{label}</p>
        <strong>
          {typeof count === 'number' ? count.toLocaleString('en-US') : count}
          {suffix}
        </strong>
        {delta ? <span>{delta}</span> : null}
      </div>
    </article>
  );
}
