import React from 'react';
import useAnimatedNumber from '../hooks/useAnimatedNumber.js';

const formatCompact = (value, decimals = 1) => {
  const absolute = Math.abs(value);
  if (absolute >= 1_000_000) return `${(value / 1_000_000).toFixed(decimals)}M`;
  if (absolute >= 1_000) return `${Math.round(value / 1_000)}K`;
  return Math.round(value).toLocaleString('en-US');
};

const formatValue = (value, { format = 'integer', decimals = 0, prefix = '', suffix = '' }) => {
  if (format === 'compact') return `${prefix}${formatCompact(value, decimals)}${suffix}`;
  if (format === 'percent') return `${prefix}${value.toFixed(decimals)}%${suffix}`;
  if (format === 'decimal') return `${prefix}${value.toFixed(decimals)}${suffix}`;
  return `${prefix}${Math.round(value).toLocaleString('en-US')}${suffix}`;
};

export default function AnimatedNumber({ value, format, decimals, prefix, suffix, className }) {
  const animated = useAnimatedNumber(value);
  return <span className={className}>{formatValue(animated, { format, decimals, prefix, suffix })}</span>;
}
