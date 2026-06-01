import React, { useEffect, useMemo, useRef, useState } from 'react';
import Topbar from './components/Topbar.jsx';
import Intro from './components/Intro.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import FavoritesDrawer from './components/FavoritesDrawer.jsx';
import LiveSupportBubble from './components/LiveSupportBubble.jsx';
import Home from './screens/Home.jsx';
import Top100 from './screens/Top100.jsx';
import Library from './screens/Library.jsx';
import GameDetail from './screens/GameDetail.jsx';
import Hardware from './screens/Hardware.jsx';
import Companies from './screens/Companies.jsx';
import News from './screens/News.jsx';
import Deals from './screens/Deals.jsx';
import Support from './screens/Support.jsx';
import Profile from './screens/Profile.jsx';
import Favorites from './screens/Favorites.jsx';
import {
  companies,
  deals,
  defaultActivity,
  defaultFavorites,
  defaultLibrary,
  defaultSettings,
  defaultTickets,
  defaultUser,
  games,
  hardwareItems,
  news,
  topGames,
} from './data/index.js';
import { addToLibrary, getGameById, toFavoritePayload, toggleFavorite } from './utils/helpers.js';
import { storageKeys, useLocalStorage } from './utils/storage.js';

const accentMap = {
  emerald: '#1fd989',
  cyan: '#42d8f0',
  violet: '#8b5cf6',
  lime: '#a3e635',
};

function CustomCursor({ enabled }) {
  const cursorRef = useRef(null);
  const stateRef = useRef({
    x: -100,
    y: -100,
    frame: 0,
    visible: false,
    interactive: false,
    target: null,
  });

  useEffect(() => {
    if (!enabled || window.matchMedia('(pointer: coarse)').matches) {
      cursorRef.current?.classList.remove('is-visible', 'is-interactive');
      document.documentElement.classList.remove('giga-custom-cursor');
      return undefined;
    }

    const interactiveSelector =
      'button, a, [role="button"], .game-card, .hardware-card, .company-card, .deal-card, .news-card, .ranking-row';
    const state = stateRef.current;

    const applyCursor = () => {
      state.frame = 0;
      const cursor = cursorRef.current;
      if (!cursor) return;

      const scale = state.interactive ? 1.28 : 1;
      cursor.style.transform = `translate3d(${state.x - 9}px, ${state.y - 9}px, 0) scale(${scale})`;
      cursor.classList.toggle('is-visible', state.visible);
      cursor.classList.toggle('is-interactive', state.interactive);
    };

    const schedule = () => {
      if (!state.frame) state.frame = window.requestAnimationFrame(applyCursor);
    };

    const hide = () => {
      state.visible = false;
      state.interactive = false;
      state.target = null;
      window.clearTimeout(state.idleTimer);
      schedule();
    };

    const move = (event) => {
      state.x = event.clientX;
      state.y = event.clientY;
      state.visible = true;
      if (state.target !== event.target) {
        state.target = event.target;
        state.interactive = Boolean(event.target?.closest?.(interactiveSelector));
      }
      schedule();
    };

    document.documentElement.classList.add('giga-custom-cursor');
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);

    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      if (state.frame) window.cancelAnimationFrame(state.frame);
      state.frame = 0;
      cursorRef.current?.classList.remove('is-visible', 'is-interactive');
      document.documentElement.classList.remove('giga-custom-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={cursorRef} className="custom-cursor" />;
}

export default function App() {
  const [settings, setSettings] = useLocalStorage(storageKeys.settings, defaultSettings);
  const [favorites, setFavorites] = useLocalStorage(storageKeys.favorites, defaultFavorites);
  const [library, setLibrary] = useLocalStorage(storageKeys.library, defaultLibrary);
  const [tickets, setTickets] = useLocalStorage(storageKeys.tickets, defaultTickets);
  const [users, setUsers] = useLocalStorage(storageKeys.users, [defaultUser]);
  const [session, setSession] = useLocalStorage(storageKeys.session, { userId: defaultUser.id });
  const [activity, setActivity] = useLocalStorage(storageKeys.activity, defaultActivity);
  const [cart, setCart] = useLocalStorage(storageKeys.cart, []);
  const [orders, setOrders] = useLocalStorage(storageKeys.orders, []);
  const [route, setRoute] = useState({ name: 'home', gameId: games[0].id });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [introVisible, setIntroVisible] = useState(() => {
    try {
      return window.localStorage.getItem(storageKeys.intro) !== 'true';
    } catch {
      return true;
    }
  });

  const currentUser = users.find((user) => user.id === session?.userId) || null;
  const effectiveSettings = useMemo(() => ({ ...defaultSettings, ...settings }), [settings]);

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    try {
      if (window.localStorage.getItem('giga.librarySeed.v3') === 'true') return;
      setLibrary((current) => {
        if (!Array.isArray(current) || current.length >= 30) return current;
        const existingIds = new Set(current.map((item) => item.id));
        const missingSeed = defaultLibrary.filter((item) => !existingIds.has(item.id));
        return [...current, ...missingSeed].slice(0, Math.max(30, current.length));
      });
      window.localStorage.setItem('giga.librarySeed.v3', 'true');
    } catch {
      // Keep the existing library state if storage migration cannot be persisted.
    }
  }, [setLibrary]);

  useEffect(() => {
    try {
      if (window.localStorage.getItem('giga.profileAvatar.v3') === 'true') return;
      setUsers((current) =>
        current.map((user) => {
          const isSeedUser =
            user.id === defaultUser.id ||
            user.email === defaultUser.email ||
            user.username === defaultUser.username;
          const canMigrateAvatar =
            isSeedUser &&
            (!user.avatar || (typeof user.avatar === 'string' && user.avatar.startsWith('data:image/svg')));
          return canMigrateAvatar ? { ...user, avatar: defaultUser.avatar } : user;
        }),
      );
      window.localStorage.setItem('giga.profileAvatar.v3', 'true');
    } catch {
      // Profile avatar migration is cosmetic; keep the existing local state if storage is unavailable.
    }
  }, [setUsers]);

  useEffect(() => {
    const resolvedMode =
      effectiveSettings.themeMode === 'system'
        ? (window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
        : effectiveSettings.themeMode || 'dark';
    document.documentElement.dataset.mode = resolvedMode;
    document.documentElement.dataset.theme = effectiveSettings.themeIntensity;
    document.documentElement.dataset.motion = effectiveSettings.motion;
    document.documentElement.dataset.density = effectiveSettings.density || 'comfortable';
    document.documentElement.lang = ({ RU: 'ru', HY: 'hy', EN: 'en' }[effectiveSettings.language] || 'en');
    document.documentElement.style.setProperty('--accent', accentMap[effectiveSettings.accent] || accentMap.emerald);
  }, [effectiveSettings]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: effectiveSettings.motion === 'off' ? 'auto' : 'smooth' });
  }, [route.name, route.gameId, effectiveSettings.motion]);

  const allGameRecords = useMemo(() => {
    const byId = new Map();
    [...topGames, ...games].forEach((game) => byId.set(game.id, { ...byId.get(game.id), ...game }));
    return Array.from(byId.values());
  }, []);

  const searchIndex = useMemo(() => {
    const hardware = [...hardwareItems.builds, ...hardwareItems.peripherals].map((item) => ({
      id: item.id,
      type: 'hardware',
      route: 'hardware',
      title: item.name,
      meta: `${item.brand} / ${item.category}`,
      image: item.image,
    }));
    const companyRows = companies.map((company) => ({
      id: company.id,
      type: 'companies',
      route: 'companies',
      title: company.name,
      meta: `${company.type} / ${company.country}`,
      image: company.logoUrl,
    }));
    const newsRows = news.map((article) => ({
      id: article.id,
      type: 'news',
      route: 'news',
      title: article.title,
      meta: article.category,
      image: article.image,
    }));
    const gameRows = allGameRecords.map((game) => ({
      id: game.id,
      type: 'game',
      title: game.title,
      meta: game.genre || game.genres?.join(', '),
      image: game.image,
    }));
    return [...gameRows, ...hardware, ...companyRows, ...newsRows];
  }, [allGameRecords]);

  const navigate = (name, gameId) => {
    if (name === 'game') setRoute({ name: 'game', gameId: gameId || route.gameId });
    else setRoute({ name, gameId: gameId || route.gameId });
  };

  const handleEnterIntro = () => {
    try {
      window.localStorage.setItem(storageKeys.intro, 'true');
    } catch {
      // Keep state-only fallback.
    }
    setIntroVisible(false);
  };

  const addActivity = (title, detail, image) => {
    setActivity((current) => [
      { id: `activity-${Date.now()}`, type: 'Action', title, detail, time: 'Just now', image },
      ...current.slice(0, 9),
    ]);
  };

  const handleAddLibrary = (game) => {
    setLibrary((current) => addToLibrary(current, game));
    addActivity('Added game', `${game.title} was added to Library`, game.image);
  };

  const handleToggleFavorite = (item) => {
    setFavorites((current) => toggleFavorite(current, item));
    addActivity('Favorite updated', item.title, item.image);
  };

  const handleRemoveFavorite = (item) => {
    setFavorites((current) => current.filter((favorite) => `${favorite.type}:${favorite.id}` !== `${item.type}:${item.id}`));
  };

  const handleRemoveLibrary = (id) => {
    setLibrary((current) => current.filter((item) => item.id !== id));
  };

  const handleMarkCompleted = (id) => {
    setLibrary((current) => current.map((item) => (item.id === id ? { ...item, status: 'Completed', progress: 100 } : item)));
  };

  const handleStatusChange = (id, status) => {
    setLibrary((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  const resetData = () => {
    if (!window.confirm('Reset all GIGA local data?')) return;
    Object.values(storageKeys).forEach((key) => window.localStorage.removeItem(key));
    setSettings(defaultSettings);
    setFavorites(defaultFavorites);
    setLibrary(defaultLibrary);
    setTickets(defaultTickets);
    setUsers([defaultUser]);
    setSession({ userId: defaultUser.id });
    setActivity(defaultActivity);
    setCart([]);
    setOrders([]);
    setIntroVisible(false);
    setSettingsOpen(false);
  };

  const activeGame = getGameById(allGameRecords, route.gameId);

  const renderScreen = () => {
    if (route.name === 'top100') {
      return (
        <Top100
          topGames={topGames}
          library={library}
          favorites={favorites}
          onNavigate={navigate}
          onAddLibrary={handleAddLibrary}
          onToggleFavorite={handleToggleFavorite}
        />
      );
    }
    if (route.name === 'library') {
      return (
        <Library
          library={library}
          favorites={favorites}
          onNavigate={navigate}
          onToggleFavorite={handleToggleFavorite}
          onRemoveLibrary={handleRemoveLibrary}
          onMarkCompleted={handleMarkCompleted}
          onStatusChange={handleStatusChange}
        />
      );
    }
    if (route.name === 'game') {
      return (
        <GameDetail
          game={activeGame}
          games={games}
          library={library}
          favorites={favorites}
          onNavigate={navigate}
          onAddLibrary={handleAddLibrary}
          onToggleFavorite={handleToggleFavorite}
        />
      );
    }
    if (route.name === 'hardware') {
      return <Hardware hardwareItems={hardwareItems} games={games} favorites={favorites} onToggleFavorite={handleToggleFavorite} />;
    }
    if (route.name === 'companies') {
      return <Companies companies={companies} games={allGameRecords} favorites={favorites} onNavigate={navigate} onToggleFavorite={handleToggleFavorite} />;
    }
    if (route.name === 'news') return <News news={news} />;
    if (route.name === 'deals') {
      return (
        <Deals
          deals={deals}
          cart={cart}
          setCart={setCart}
          orders={orders}
          setOrders={setOrders}
          favorites={favorites}
          onNavigate={navigate}
          onToggleFavorite={handleToggleFavorite}
        />
      );
    }
    if (route.name === 'support') return <Support tickets={tickets} setTickets={setTickets} />;
    if (route.name === 'profile') {
      return (
        <Profile
          users={users}
          setUsers={setUsers}
          session={session}
          setSession={setSession}
          library={library}
          favorites={favorites}
          tickets={tickets}
          activity={activity}
          orders={orders}
          onSettingsOpen={() => setSettingsOpen(true)}
        />
      );
    }
    if (route.name === 'favorites') return <Favorites favorites={favorites} onRemove={handleRemoveFavorite} onNavigate={navigate} />;
    return (
      <Home
        games={games}
        news={news}
        deals={deals}
        library={library}
        favorites={favorites}
        settings={effectiveSettings}
        onNavigate={navigate}
        onAddLibrary={handleAddLibrary}
        onToggleFavorite={handleToggleFavorite}
      />
    );
  };

  const activeNav = ['home', 'top100', 'library', 'hardware', 'companies', 'news', 'deals', 'support'].includes(route.name)
    ? route.name
    : '';

  return (
    <>
      <CustomCursor enabled={effectiveSettings.cursor && effectiveSettings.motion !== 'off'} />
      {introVisible ? <Intro onEnter={handleEnterIntro} /> : null}
      <div className="app-shell" aria-hidden={introVisible ? 'true' : undefined}>
        <Topbar
          active={activeNav}
          onNavigate={navigate}
          onSettingsOpen={() => setSettingsOpen(true)}
          onFavoritesOpen={() => setFavoritesOpen(true)}
          favoritesCount={favorites.length}
          user={currentUser}
          searchIndex={searchIndex}
          language={effectiveSettings.language}
        />
        <main className="screen-frame">{renderScreen()}</main>
      </div>
      <LiveSupportBubble ticketsCount={tickets.length} onNavigate={navigate} hidden={route.name === 'support'} />
      <SettingsPanel
        open={settingsOpen}
        settings={effectiveSettings}
        onChange={setSettings}
        onClose={() => setSettingsOpen(false)}
        onReset={resetData}
        currentUser={currentUser}
        setUsers={setUsers}
      />
      <FavoritesDrawer
        open={favoritesOpen}
        favorites={favorites}
        onClose={() => setFavoritesOpen(false)}
        onRemove={handleRemoveFavorite}
        onNavigate={(favorite) => {
          setFavoritesOpen(false);
          if (favorite.type === 'game') navigate('game', favorite.id);
          else if (favorite.type === 'favorites') navigate('favorites');
          else navigate(favorite.type === 'deal' ? 'deals' : favorite.type === 'company' ? 'companies' : favorite.type);
        }}
      />
    </>
  );
}
