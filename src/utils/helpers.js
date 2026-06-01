export const uid = (prefix = 'id') =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const formatPrice = (value) => {
  if (value === 0) return 'Free';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
};

export const formatPlayers = (value) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 2)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}K`;
  return String(value);
};

export const getGameById = (games, id) => games.find((game) => game.id === id) || games[0];

export const normalizeText = (value) => String(value || '').toLowerCase().trim();

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const toggleFavorite = (favorites, item) => {
  const key = `${item.type}:${item.id}`;
  const exists = favorites.some((favorite) => `${favorite.type}:${favorite.id}` === key);
  if (exists) {
    return favorites.filter((favorite) => `${favorite.type}:${favorite.id}` !== key);
  }
  return [
    {
      ...item,
      addedAt: new Date().toISOString(),
    },
    ...favorites,
  ];
};

export const addToLibrary = (library, game, overrides = {}) => {
  if (library.some((entry) => entry.id === game.id)) return library;
  return [
    {
      id: game.id,
      title: game.title,
      genre: game.genres?.[0] || game.genre || 'Game',
      platform: game.platform,
      store: game.store || game.platform,
      rating: game.rating,
      image: game.image,
      cover: game.cover || game.image,
      description: game.description,
      status: 'Playing Now',
      progress: 18,
      hours: 0,
      lastPlayed: 'Just added',
      addedAt: new Date().toISOString(),
      ...overrides,
    },
    ...library,
  ];
};

export const buildSparklinePath = (values, width = 120, height = 36) => {
  const points = Array.isArray(values) && values.length ? values : [0.35, 0.42, 0.39, 0.52, 0.61, 0.58, 0.72];
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  return points
    .map((value, index) => {
      const x = (index / Math.max(points.length - 1, 1)) * width;
      const y = height - ((value - min) / range) * height;
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');
};

export const fallbackImage = (label, accent = '1fd989') => {
  const safeLabel = String(label || 'GIGA')
    .slice(0, 22)
    .replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]);
  const safeAccent = String(accent || '1fd989').replace(/[^a-fA-F0-9]/g, '').slice(0, 6) || '1fd989';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
      <defs>
        <radialGradient id="g" cx="60%" cy="20%" r="70%">
          <stop offset="0" stop-color="#${safeAccent}" stop-opacity=".32"/>
          <stop offset=".45" stop-color="#101619"/>
          <stop offset="1" stop-color="#050708"/>
        </radialGradient>
        <linearGradient id="line" x1="0" x2="1">
          <stop stop-color="#${safeAccent}"/>
          <stop offset="1" stop-color="#78f0b4"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="675" fill="url(#g)"/>
      <path d="M80 520C260 420 430 555 610 420s335-73 510-215" fill="none" stroke="url(#line)" stroke-width="2" opacity=".55"/>
      <path d="M0 610H1200" stroke="#ffffff" stroke-opacity=".08"/>
      <circle cx="922" cy="146" r="128" fill="none" stroke="#${safeAccent}" stroke-opacity=".16" stroke-width="34"/>
      <text x="74" y="560" fill="#d9e7e1" font-family="Arial, Helvetica, sans-serif" font-size="58" font-weight="800">${safeLabel}</text>
      <text x="78" y="604" fill="#7b8582" font-family="Arial, Helvetica, sans-serif" font-size="22" letter-spacing="4">GIGA MEDIA</text>
    </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const toFavoritePayload = (type, item) => ({
  type,
  id: item.id,
  title: item.title || item.name,
  genre: item.genre || item.genres?.[0] || item.category || item.type,
  rating: item.rating,
  image: item.image || item.logoUrl || item.logo || item.cover,
  description: item.description || item.summary || item.short,
  meta: item.platform || item.brand || item.country || item.platforms?.join(', '),
});
