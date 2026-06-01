import { useEffect, useState } from 'react';
import { getLiveMetrics, subscribeLiveMetrics } from '../services/liveMetrics.js';

export default function useLiveMetrics() {
  const [metrics, setMetrics] = useState(() => getLiveMetrics());

  useEffect(() => subscribeLiveMetrics(setMetrics), []);

  return metrics;
}
