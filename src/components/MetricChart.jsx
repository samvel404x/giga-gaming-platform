import { buildSparklinePath } from '../utils/helpers.js';
import React, { useId } from 'react';

export default function MetricChart({ values, label = 'Weekly trend', large = false }) {
  const width = large ? 360 : 160;
  const height = large ? 120 : 56;
  const path = buildSparklinePath(values, width, height);
  const chartId = useId().replace(/:/g, '');
  const pointMatches = [...path.matchAll(/[ML]([\d.-]+),([\d.-]+)/g)];
  const lastMatch = pointMatches.at(-1);
  const lastPoint = lastMatch ? [Number(lastMatch[1]), Number(lastMatch[2])] : [width, height / 2];

  return (
    <div className={`metric-chart ${large ? 'metric-chart--large' : ''}`} aria-label={label}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img">
        <defs>
          <linearGradient id={`chart-fill-${chartId}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.42" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`chart-line-${chartId}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.58" />
            <stop offset="58%" stopColor="var(--accent-2)" />
            <stop offset="100%" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
        {large ? (
          <g className="metric-chart__grid">
            {[0.25, 0.5, 0.75].map((step) => <line key={step} x1="0" x2={width} y1={height * step} y2={height * step} />)}
          </g>
        ) : null}
        <path className="metric-chart__area" fill={`url(#chart-fill-${chartId})`} d={`${path} L${width},${height} L0,${height} Z`} />
        <path className="metric-chart__line" stroke={`url(#chart-line-${chartId})`} d={path} />
        {large ? <circle className="metric-chart__dot" cx={lastPoint[0]} cy={lastPoint[1]} r="3.5" /> : null}
      </svg>
    </div>
  );
}
