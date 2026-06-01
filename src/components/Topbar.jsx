import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Gamepad2,
  Heart,
  Headphones,
  Home,
  Library,
  Menu,
  Monitor,
  Newspaper,
  Search,
  Settings,
  Shield,
  Tag,
  Trophy,
  User,
  X,
} from 'lucide-react';
import SearchOverlay from './SearchOverlay.jsx';

const navItems = [
  { id: 'home', icon: Home },
  { id: 'top100', icon: Trophy },
  { id: 'library', icon: Library },
  { id: 'hardware', icon: Monitor },
  { id: 'companies', icon: Shield },
  { id: 'news', icon: Newspaper },
  { id: 'deals', icon: Tag },
  { id: 'support', icon: Headphones },
];

const topbarCopy = {
  EN: {
    nav: {
      home: 'Home',
      top100: 'Top 100',
      library: 'Library',
      hardware: 'Hardware',
      companies: 'Companies',
      news: 'News',
      deals: 'Deals',
      support: 'Support',
      profile: 'Profile',
    },
    search: 'Search games, hardware, news...',
    level: 'Level',
    signIn: 'Sign in',
    guest: 'Guest',
  },
  RU: {
    nav: {
      home: 'Главная',
      top100: 'Топ 100',
      library: 'Библиотека',
      hardware: 'Железо',
      companies: 'Компании',
      news: 'Новости',
      deals: 'Скидки',
      support: 'Поддержка',
      profile: 'Профиль',
    },
    search: 'Поиск игр, железа, новостей...',
    level: 'Уровень',
    signIn: 'Войти',
    guest: 'Гость',
  },
  HY: {
    nav: {
      home: 'Գլխավոր',
      top100: 'Թոփ 100',
      library: 'Գրադարան',
      hardware: 'Սարքավորում',
      companies: 'Ընկերություններ',
      news: 'Նորություններ',
      deals: 'Զեղչեր',
      support: 'Աջակցություն',
      profile: 'Պրոֆիլ',
    },
    search: 'Որոնել խաղեր, սարքավորում, նորություններ...',
    level: 'Մակարդակ',
    signIn: 'Մուտք',
    guest: 'Հյուր',
  },
};

function MascotMark() {
  return (
    <svg className="mascot-mark" viewBox="0 0 48 28" aria-hidden="true">
      <path d="M5 19C13 5 28 5 37 14C42 18 39 25 31 22C23 19 16 20 9 25" />
      <circle cx="31" cy="12" r="2.4" />
      <path d="M15 12L9 7M19 9L16 3M25 9L29 3M30 17L38 21" />
    </svg>
  );
}

export default function Topbar({
  active,
  onNavigate,
  onSettingsOpen,
  onFavoritesOpen,
  favoritesCount,
  user,
  searchIndex,
  language = 'EN',
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [hoveredNav, setHoveredNav] = useState(null);
  const navRef = useRef(null);
  const linkRefs = useRef(new Map());
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false });
  const copy = topbarCopy[language] || topbarCopy.EN;

  const results = useMemo(() => {
    const normalized = query.toLowerCase().trim();
    if (!normalized) return [];
    return searchIndex.filter((item) => `${item.title} ${item.meta} ${item.type}`.toLowerCase().includes(normalized));
  }, [query, searchIndex]);

  useEffect(() => {
    const updateIndicator = () => {
      const nav = navRef.current;
      const activeNode = linkRefs.current.get(hoveredNav || active);
      if (!nav || !activeNode) {
        setIndicator((current) => ({ ...current, visible: false }));
        return;
      }
      setIndicator({
        left: activeNode.offsetLeft,
        width: activeNode.offsetWidth,
        visible: true,
      });
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [active, hoveredNav]);

  const navigate = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const handleSearchSelect = (result) => {
    setQuery('');
    if (result.type === 'game') onNavigate('game', result.id);
    else onNavigate(result.route || result.type);
  };

  return (
    <header className="topbar">
      <button className="brand" type="button" onClick={() => navigate('home')} aria-label="GIGA Home">
        <span>GIGA</span>
        <MascotMark />
      </button>

      <nav className="topbar__nav" aria-label="Primary navigation" ref={navRef}>
        <span
          className="nav-indicator"
          style={{
            opacity: indicator.visible ? 1 : 0,
            transform: `translateX(${indicator.left}px)`,
            width: indicator.width,
          }}
        />
        {navItems.map(({ id, icon: Icon }) => (
          <button
            className={`nav-link ${active === id ? 'is-active' : ''}`}
            type="button"
            key={id}
            ref={(node) => {
              if (node) linkRefs.current.set(id, node);
              else linkRefs.current.delete(id);
            }}
            onClick={() => navigate(id)}
            onMouseEnter={() => setHoveredNav(id)}
            onMouseLeave={() => setHoveredNav(null)}
            onFocus={() => setHoveredNav(id)}
            onBlur={() => setHoveredNav(null)}
          >
            <Icon size={16} />
            {copy.nav[id]}
          </button>
        ))}
      </nav>

      <div className="topbar__search">
        <Search size={16} />
        <input
          type="search"
          placeholder={copy.search}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Global search"
        />
        <kbd>Ctrl K</kbd>
        <SearchOverlay query={query} results={results} onSelect={handleSearchSelect} />
      </div>

      <div className="topbar__actions">
        <button className="icon-button" type="button" aria-label="Open favorites drawer" onClick={onFavoritesOpen}>
          <Heart size={18} />
          <span>{favoritesCount}</span>
        </button>
        <button className="icon-button" type="button" aria-label="Open settings" onClick={onSettingsOpen}>
          <Settings size={18} />
        </button>
        <button className="profile-chip" type="button" onClick={() => navigate('profile')} aria-label={copy.nav.profile}>
          <span className={`avatar-mini ${user?.avatar ? 'avatar-mini--photo' : ''}`}>
            {user?.avatar ? <img src={user.avatar} alt="" /> : user?.username?.slice(0, 1) || <User size={16} />}
          </span>
          <span>
            <strong>{user?.username || copy.guest}</strong>
            <small>{user ? `${copy.level} ${user.level}` : copy.signIn}</small>
          </span>
        </button>
        <button className="icon-button mobile-menu-button" type="button" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
          <Menu size={20} />
        </button>
      </div>

      <div className={`mobile-drawer ${mobileOpen ? 'is-open' : ''}`}>
        <button className="icon-button mobile-drawer__close" type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)}>
          <X size={20} />
        </button>
        <div className="mobile-drawer__brand">
          <Gamepad2 size={22} /> GIGA
        </div>
        {navItems.map(({ id, icon: Icon }) => (
          <button
            className={`mobile-nav-link ${active === id ? 'is-active' : ''}`}
            type="button"
            key={id}
            onClick={() => navigate(id)}
          >
            <Icon size={18} />
            {copy.nav[id]}
          </button>
        ))}
        <button className="mobile-nav-link" type="button" onClick={() => navigate('profile')}>
          <User size={18} /> {copy.nav.profile}
        </button>
      </div>
    </header>
  );
}
