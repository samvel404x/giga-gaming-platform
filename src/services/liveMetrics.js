const buildSeries = (tick, length, base, amplitude, drift = 0) =>
  Array.from({ length }, (_, index) => {
    const wave = Math.sin((index + tick) * 0.72) * amplitude;
    const micro = Math.cos((index * 1.34 + tick) * 0.38) * amplitude * 0.32;
    return Math.max(0, base + index * drift + wave + micro);
  });

const createMetrics = (tick = 0) => {
  const pulse = Math.sin(tick * 0.64);
  const trend = buildSeries(tick, 16, 0.36, 0.12, 0.078);
  const activityTrend = buildSeries(tick, 12, 18, 6.4, 6.9);

  return {
    tick,
    updatedAt: new Date(),
    peakPlayers: Math.round(4_820_000 + pulse * 46_000 + tick * 900),
    activeUsers: Math.round(1_340_000 + Math.cos(tick * 0.42) * 22_000 + tick * 650),
    newTitles: 18 + (tick % 4),
    dealsLive: 26 + (tick % 6),
    onlineNow: Math.round(318_000 + Math.sin(tick * 0.52) * 11_000),
    momentum: 14.6 + Math.sin(tick * 0.5) * 1.8,
    alerts: 5 + (tick % 3),
    trend,
    activityTrend,
    miniTrend: buildSeries(tick, 9, 0.2, 0.08, 0.08),
  };
};

let state = createMetrics();
let timer = 0;
const subscribers = new Set();

const emit = () => {
  subscribers.forEach((subscriber) => subscriber(state));
};

const start = () => {
  if (timer) return;
  timer = window.setInterval(() => {
    state = createMetrics(state.tick + 1);
    emit();
  }, 3600);
};

const stop = () => {
  if (!timer || subscribers.size) return;
  window.clearInterval(timer);
  timer = 0;
};

export const getLiveMetrics = () => state;

export const subscribeLiveMetrics = (subscriber) => {
  subscribers.add(subscriber);
  subscriber(state);
  start();
  return () => {
    subscribers.delete(subscriber);
    stop();
  };
};
