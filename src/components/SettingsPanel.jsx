import React, { useEffect, useMemo, useState } from 'react';
import {
  Brush,
  CreditCard,
  Database,
  Download,
  Gauge,
  Globe2,
  Grid3X3,
  HardDriveDownload,
  Lock,
  Monitor,
  Moon,
  Play,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Sun,
  User,
  X,
} from 'lucide-react';

const accentOptions = [
  { id: 'emerald', label: 'Emerald', color: '#1fd989' },
  { id: 'cyan', label: 'Cyan', color: '#42d8f0' },
  { id: 'violet', label: 'Violet', color: '#8b5cf6' },
  { id: 'lime', label: 'Lime', color: '#a3e635' },
];

const themeIntensityOptions = [
  { id: 'pure', label: 'Pure Black' },
  { id: 'graphite', label: 'Graphite' },
  { id: 'glass', label: 'Glass' },
];

const settingsCopy = {
  EN: {
    title: 'Control Center',
    eyebrow: 'GIGA Settings',
    customize: 'Customize your experience',
    sections: {
      general: 'General',
      appearance: 'Appearance',
      playback: 'Playback',
      account: 'Account',
      language: 'Language',
      privacy: 'Privacy',
      data: 'Data',
    },
    themeMode: 'Theme mode',
    themeIntensity: 'Visual style',
    accentColor: 'Accent color',
    motion: 'Motion',
    cursor: 'Custom cursor',
    cursorDesc: 'Premium cursor ring on pointer devices',
    autoplay: 'Autoplay hero',
    autoplayDesc: 'Rotate hero every 15 seconds',
    trailers: 'Trailer previews',
    trailersDesc: 'Enable lightweight preview overlays',
    soundPreview: 'Sound previews',
    soundPreviewDesc: 'Muted by default for portfolio demo',
    account: 'Account access',
    accountDesc: 'Update local email and password for this browser profile.',
    email: 'Email',
    currentPassword: 'Current password',
    newPassword: 'New password',
    currentPasswordPlaceholder: 'Required for password change',
    newPasswordPlaceholder: 'Leave empty to keep current',
    saveAccount: 'Save account',
    language: 'Language',
    privacy: 'Privacy controls',
    dataReset: 'Data reset',
    dataResetDesc: 'Reset local profile, tickets, favorites, library, cart and settings.',
    reset: 'Reset',
    signedOut: 'Sign in to edit account credentials.',
    invalidEmail: 'Enter a valid email address.',
    shortPassword: 'New password must be at least 6 characters.',
    passwordMismatch: 'Current password does not match this local account.',
    saved: 'Account settings saved locally.',
    cancel: 'Cancel',
    save: 'Save Changes',
    resetDefaults: 'Reset to Defaults',
  },
  RU: {
    title: 'Центр управления',
    eyebrow: 'Настройки GIGA',
    customize: 'Настройте интерфейс под себя',
    sections: {
      general: 'Общее',
      appearance: 'Внешний вид',
      playback: 'Воспроизведение',
      account: 'Аккаунт',
      language: 'Язык',
      privacy: 'Приватность',
      data: 'Данные',
    },
    themeMode: 'Режим темы',
    themeIntensity: 'Визуальный стиль',
    accentColor: 'Акцентный цвет',
    motion: 'Анимации',
    cursor: 'Кастомный курсор',
    cursorDesc: 'Премиальное кольцо курсора для мыши',
    autoplay: 'Автосмена hero',
    autoplayDesc: 'Переключать hero каждые 15 секунд',
    trailers: 'Превью трейлеров',
    trailersDesc: 'Включить легкие preview-оверлеи',
    soundPreview: 'Звуковые превью',
    soundPreviewDesc: 'Отключено по умолчанию для demo',
    account: 'Доступ к аккаунту',
    accountDesc: 'Измените локальный email и пароль этого профиля.',
    email: 'Email',
    currentPassword: 'Текущий пароль',
    newPassword: 'Новый пароль',
    currentPasswordPlaceholder: 'Нужен для смены пароля',
    newPasswordPlaceholder: 'Оставьте пустым, чтобы не менять',
    saveAccount: 'Сохранить аккаунт',
    language: 'Язык',
    privacy: 'Приватность',
    dataReset: 'Сброс данных',
    dataResetDesc: 'Сбросить локальный профиль, тикеты, избранное, библиотеку, корзину и настройки.',
    reset: 'Сбросить',
    signedOut: 'Войдите, чтобы редактировать данные аккаунта.',
    invalidEmail: 'Введите корректный email.',
    shortPassword: 'Новый пароль должен быть не короче 6 символов.',
    passwordMismatch: 'Текущий пароль не совпадает с локальным аккаунтом.',
    saved: 'Настройки аккаунта сохранены локально.',
    cancel: 'Отмена',
    save: 'Сохранить',
    resetDefaults: 'По умолчанию',
  },
  HY: {
    title: 'Կառավարման կենտրոն',
    eyebrow: 'GIGA կարգավորումներ',
    customize: 'Անհատականացրեք փորձառությունը',
    sections: {
      general: 'Ընդհանուր',
      appearance: 'Տեսք',
      playback: 'Նվագարկում',
      account: 'Հաշիվ',
      language: 'Լեզու',
      privacy: 'Գաղտնիություն',
      data: 'Տվյալներ',
    },
    themeMode: 'Թեմայի ռեժիմ',
    themeIntensity: 'Վիզուալ ոճ',
    accentColor: 'Շեշտադրման գույն',
    motion: 'Շարժում',
    cursor: 'Հատուկ կուրսոր',
    cursorDesc: 'Պրեմիում կուրսորի օղակ մկնիկի համար',
    autoplay: 'Hero-ի ավտոմատ փոփոխում',
    autoplayDesc: 'Փոխել hero-ն յուրաքանչյուր 15 վայրկյանը մեկ',
    trailers: 'Թրեյլերների preview',
    trailersDesc: 'Միացնել թեթև preview շերտերը',
    soundPreview: 'Ձայնային preview',
    soundPreviewDesc: 'Demo-ի համար լռեցված է',
    account: 'Հաշվի մուտք',
    accountDesc: 'Փոխեք այս տեղային պրոֆիլի email-ը և գաղտնաբառը:',
    email: 'Email',
    currentPassword: 'Ընթացիկ գաղտնաբառ',
    newPassword: 'Նոր գաղտնաբառ',
    currentPasswordPlaceholder: 'Պահանջվում է գաղտնաբառը փոխելու համար',
    newPasswordPlaceholder: 'Թողեք դատարկ, եթե չեք փոխում',
    saveAccount: 'Պահպանել հաշիվը',
    language: 'Լեզու',
    privacy: 'Գաղտնիության կարգավորումներ',
    dataReset: 'Տվյալների զրոյացում',
    dataResetDesc: 'Զրոյացնել տեղային պրոֆիլը, տոմսերը, ընտրյալները, գրադարանը, զամբյուղը և կարգավորումները:',
    reset: 'Զրոյացնել',
    signedOut: 'Մուտք գործեք հաշվի տվյալները խմբագրելու համար:',
    invalidEmail: 'Մուտքագրեք ճիշտ email:',
    shortPassword: 'Նոր գաղտնաբառը պետք է լինի առնվազն 6 նիշ:',
    passwordMismatch: 'Ընթացիկ գաղտնաբառը չի համապատասխանում այս տեղային հաշվին:',
    saved: 'Հաշվի կարգավորումները պահպանվել են տեղայնորեն:',
    cancel: 'Չեղարկել',
    save: 'Պահպանել',
    resetDefaults: 'Լռելյայն',
  },
};

function Toggle({ checked, onChange, label, description, disabled = false }) {
  return (
    <label className={`settings-toggle ${disabled ? 'is-disabled' : ''}`}>
      <span>
        <strong>{label}</strong>
        <small>{description}</small>
      </span>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
      <i />
    </label>
  );
}

function Card({ icon: Icon, title, text, children, wide = false }) {
  return (
    <section className={`settings-card ${wide ? 'settings-card--wide' : ''}`}>
      <div className="settings-card__title">
        <Icon size={20} />
        <div>
          <h3>{title}</h3>
          {text ? <p>{text}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}

function OptionGrid({ options, value, onChange, columns = 'three' }) {
  return (
    <div className={`option-grid option-grid--${columns}`}>
      {options.map((option) => {
        const Icon = option.icon;
        return (
          <button className={value === option.id ? 'is-active' : ''} type="button" key={option.id} onClick={() => onChange(option.id)}>
            {Icon ? <Icon size={17} /> : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default function SettingsPanel({ open, settings, onChange, onClose, onReset, currentUser, setUsers }) {
  const [accountDraft, setAccountDraft] = useState({ email: '', currentPassword: '', newPassword: '' });
  const [accountMessage, setAccountMessage] = useState('');
  const [accountError, setAccountError] = useState('');
  const [activeSection, setActiveSection] = useState('general');
  const copy = settingsCopy[settings.language] || settingsCopy.EN;

  const navItems = useMemo(() => [
    { id: 'general', icon: SlidersHorizontal },
    { id: 'appearance', icon: Brush },
    { id: 'playback', icon: Download },
    { id: 'account', icon: User },
    { id: 'language', icon: Globe2 },
    { id: 'privacy', icon: Shield },
    { id: 'data', icon: CreditCard },
  ].map((item) => ({ ...item, label: copy.sections[item.id] })), [copy]);

  useEffect(() => {
    setAccountDraft({ email: currentUser?.email || '', currentPassword: '', newPassword: '' });
    setAccountMessage('');
    setAccountError('');
  }, [currentUser?.id, currentUser?.email, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, open]);

  if (!open) return null;

  const set = (key, value) => onChange({ ...settings, [key]: value });
  const resetDefaults = () => onChange({
    ...settings,
    themeMode: 'dark',
    themeIntensity: 'glass',
    accent: 'emerald',
    motion: 'full',
    cursor: true,
    autoplayHero: true,
    autoplayTrailers: true,
    soundPreview: false,
    density: 'comfortable',
  });

  const saveAccount = (event) => {
    event.preventDefault();
    if (!currentUser || !setUsers) {
      setAccountError(copy.signedOut);
      setAccountMessage('');
      return;
    }
    if (!accountDraft.email.includes('@')) {
      setAccountError(copy.invalidEmail);
      setAccountMessage('');
      return;
    }
    if (accountDraft.newPassword && accountDraft.newPassword.length < 6) {
      setAccountError(copy.shortPassword);
      setAccountMessage('');
      return;
    }
    if (accountDraft.newPassword && accountDraft.currentPassword !== currentUser.password) {
      setAccountError(copy.passwordMismatch);
      setAccountMessage('');
      return;
    }
    setUsers((users) => users.map((user) => (
      user.id === currentUser.id
        ? { ...user, email: accountDraft.email.trim(), password: accountDraft.newPassword || user.password }
        : user
    )));
    setAccountDraft((draft) => ({ ...draft, currentPassword: '', newPassword: '' }));
    setAccountError('');
    setAccountMessage(copy.saved);
  };

  const activeNav = navItems.find((item) => item.id === activeSection) || navItems[0];
  const ActiveIcon = activeNav.icon;

  const themeOptions = [
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
    { id: 'light', label: 'Light', icon: Sun },
  ];

  const renderGeneral = () => (
    <div className="settings-card-grid">
      <Card icon={Sun} title={copy.themeMode} text="Choose the site color mode.">
        <OptionGrid options={themeOptions} value={settings.themeMode || 'dark'} onChange={(value) => set('themeMode', value)} />
      </Card>
      <Card icon={Grid3X3} title="Interface Density" text="Adjust compactness of controls.">
        <OptionGrid
          columns="two"
          options={[
            { id: 'comfortable', label: 'Comfortable', icon: Grid3X3 },
            { id: 'compact', label: 'Compact', icon: Grid3X3 },
          ]}
          value={settings.density || 'comfortable'}
          onChange={(value) => set('density', value)}
        />
      </Card>
      <Card icon={Brush} title={copy.accentColor} text="Personalize action states and charts." wide>
        <div className="swatch-row swatch-row--large">
          {accentOptions.map((option) => (
            <button
              className={`swatch ${settings.accent === option.id ? 'is-active' : ''}`}
              type="button"
              aria-label={option.label}
              key={option.id}
              style={{ '--swatch': option.color }}
              onClick={() => set('accent', option.id)}
            />
          ))}
        </div>
      </Card>
      <Card icon={Gauge} title={copy.motion} text="Control animation intensity.">
        <OptionGrid
          options={['full', 'reduced', 'off'].map((option) => ({ id: option, label: option }))}
          value={settings.motion}
          onChange={(value) => set('motion', value)}
        />
      </Card>
      <Card icon={Play} title="Playback" text="Hero and pointer behavior.">
        <Toggle checked={settings.autoplayHero} onChange={(value) => set('autoplayHero', value)} label={copy.autoplay} description={copy.autoplayDesc} />
        <Toggle checked={settings.cursor} onChange={(value) => set('cursor', value)} label={copy.cursor} description={copy.cursorDesc} />
      </Card>
    </div>
  );

  const renderAppearance = () => (
    <div className="settings-card-grid">
      <Card icon={Moon} title={copy.themeMode} text="Dark, light or system-driven appearance.">
        <OptionGrid options={themeOptions} value={settings.themeMode || 'dark'} onChange={(value) => set('themeMode', value)} />
      </Card>
      <Card icon={Brush} title={copy.themeIntensity} text="Surface contrast and glass treatment.">
        <OptionGrid options={themeIntensityOptions} value={settings.themeIntensity || 'glass'} onChange={(value) => set('themeIntensity', value)} />
      </Card>
      <Card icon={Brush} title={copy.accentColor} text="Accent color used by buttons, charts and focus rings." wide>
        <div className="swatch-row swatch-row--large">
          {accentOptions.map((option) => (
            <button
              className={`swatch ${settings.accent === option.id ? 'is-active' : ''}`}
              type="button"
              aria-label={option.label}
              key={option.id}
              style={{ '--swatch': option.color }}
              onClick={() => set('accent', option.id)}
            />
          ))}
        </div>
      </Card>
      <Card icon={Grid3X3} title="Card intensity" text="Tune density without changing layout.">
        <OptionGrid
          columns="two"
          options={[
            { id: 'comfortable', label: 'Comfortable', icon: Grid3X3 },
            { id: 'compact', label: 'Compact', icon: Grid3X3 },
          ]}
          value={settings.density || 'comfortable'}
          onChange={(value) => set('density', value)}
        />
      </Card>
    </div>
  );

  const renderPlayback = () => (
    <div className="settings-card-grid">
      <Card icon={Play} title="Hero playback" text="Control automatic hero and media behavior.">
        <Toggle checked={settings.autoplayHero} onChange={(value) => set('autoplayHero', value)} label={copy.autoplay} description={copy.autoplayDesc} />
        <Toggle checked={settings.autoplayTrailers !== false} onChange={(value) => set('autoplayTrailers', value)} label={copy.trailers} description={copy.trailersDesc} />
      </Card>
      <Card icon={Gauge} title={copy.motion} text="Keep motion premium without hurting performance.">
        <OptionGrid
          options={['full', 'reduced', 'off'].map((option) => ({ id: option, label: option }))}
          value={settings.motion}
          onChange={(value) => set('motion', value)}
        />
      </Card>
      <Card icon={HardDriveDownload} title="Preview behavior" text="Portfolio-safe media defaults." wide>
        <Toggle checked={settings.cursor} onChange={(value) => set('cursor', value)} label={copy.cursor} description={copy.cursorDesc} />
        <Toggle checked={Boolean(settings.soundPreview)} onChange={(value) => set('soundPreview', value)} label={copy.soundPreview} description={copy.soundPreviewDesc} />
      </Card>
    </div>
  );

  const renderAccount = () => (
    <form className="settings-card settings-card--wide settings-account" onSubmit={saveAccount}>
      <div className="settings-card__title"><Lock size={20} /><div><h3>{copy.account}</h3><p>{copy.accountDesc}</p></div></div>
      <div className="settings-account-grid">
        <label>
          {copy.email}
          <input value={accountDraft.email} onChange={(event) => setAccountDraft({ ...accountDraft, email: event.target.value })} disabled={!currentUser} />
        </label>
        <label>
          {copy.currentPassword}
          <input
            type="password"
            value={accountDraft.currentPassword}
            onChange={(event) => setAccountDraft({ ...accountDraft, currentPassword: event.target.value })}
            disabled={!currentUser}
            placeholder={copy.currentPasswordPlaceholder}
          />
        </label>
        <label>
          {copy.newPassword}
          <input
            type="password"
            value={accountDraft.newPassword}
            onChange={(event) => setAccountDraft({ ...accountDraft, newPassword: event.target.value })}
            disabled={!currentUser}
            placeholder={copy.newPasswordPlaceholder}
          />
        </label>
      </div>
      {accountError ? <p className="form-error">{accountError}</p> : null}
      {accountMessage ? <p className="form-success">{accountMessage}</p> : null}
      <button className="ghost-button" type="submit">{copy.saveAccount}</button>
    </form>
  );

  const renderLanguage = () => (
    <div className="settings-card-grid">
      <Card icon={Globe2} title={copy.language} text="Choose the language used by GIGA chrome and supported panels." wide>
        <OptionGrid
          options={[
            { id: 'EN', label: 'English' },
            { id: 'RU', label: 'Русский' },
            { id: 'HY', label: 'Հայերեն' },
          ]}
          value={settings.language}
          onChange={(value) => set('language', value)}
        />
      </Card>
      <Card icon={Monitor} title="Regional format" text="Dates and prices stay portfolio-demo friendly.">
        <div className="settings-info-list">
          <span><strong>Currency</strong><em>USD demo pricing</em></span>
          <span><strong>Dates</strong><em>Local browser format</em></span>
          <span><strong>Content</strong><em>Game data remains source-language accurate</em></span>
        </div>
      </Card>
    </div>
  );

  const renderPrivacy = () => (
    <div className="settings-card-grid">
      <Card icon={Shield} title={copy.privacy} text="This demo stores state locally in your browser.">
        <div className="settings-info-list">
          <span><strong>Profile</strong><em>Local user/session data</em></span>
          <span><strong>Favorites</strong><em>Saved in localStorage</em></span>
          <span><strong>Orders</strong><em>Only masked card last4 is stored</em></span>
        </div>
      </Card>
      <Card icon={Lock} title="Session controls" text="Keep the portfolio demo predictable.">
        <Toggle checked={settings.notifications !== false} onChange={(value) => set('notifications', value)} label="Notifications" description="Topbar notification feed and local alerts" />
        <Toggle checked={settings.profileVisible !== false} onChange={(value) => set('profileVisible', value)} label="Profile visibility" description="Show local profile statistics in widgets" />
      </Card>
    </div>
  );

  const renderData = () => (
    <div className="settings-card-grid">
      <Card icon={Database} title="Local data" text="Export and cleanup actions for this local demo.">
        <div className="settings-info-list">
          <span><strong>Storage</strong><em>localStorage only</em></span>
          <span><strong>Backend</strong><em>Mock services in React state</em></span>
          <span><strong>Safety</strong><em>No full card numbers saved</em></span>
        </div>
      </Card>
      <div className="danger-panel settings-card--wide">
        <Database size={20} />
        <div>
          <strong>{copy.dataReset}</strong>
          <p>{copy.dataResetDesc}</p>
        </div>
        <button className="danger-button" type="button" onClick={onReset}>
          <RotateCcw size={16} /> {copy.reset}
        </button>
      </div>
    </div>
  );

  const sectionContent = {
    general: renderGeneral,
    appearance: renderAppearance,
    playback: renderPlayback,
    account: renderAccount,
    language: renderLanguage,
    privacy: renderPrivacy,
    data: renderData,
  };
  const CurrentSection = sectionContent[activeSection] || renderGeneral;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="settings-panel settings-panel--shell" role="dialog" aria-modal="true" aria-label={copy.title} onMouseDown={(event) => event.stopPropagation()}>
        <aside className="settings-sidebar">
          <div className="settings-brand">
            <span>GIGA</span>
            <strong>{copy.title}</strong>
            <small>{copy.customize}</small>
          </div>
          <nav className="settings-nav" aria-label="Settings sections">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button className={activeSection === item.id ? 'is-active' : ''} type="button" key={item.id} onClick={() => setActiveSection(item.id)}>
                  <Icon size={19} /> {item.label}
                </button>
              );
            })}
          </nav>
          <div className="settings-user-card">
            <span>{currentUser?.username?.slice(0, 1) || 'G'}</span>
            <div>
              <strong>{currentUser?.username || 'Guest'}</strong>
              <small>{currentUser?.email || copy.signedOut}</small>
            </div>
          </div>
        </aside>

        <div className="settings-content">
          <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Close settings">
            <X size={18} />
          </button>

          <header className="settings-content__header">
            <ActiveIcon size={24} />
            <div>
              <h2>{activeNav.label}</h2>
              <p>{copy.eyebrow}</p>
            </div>
          </header>

          <div className="settings-section" key={activeSection}>
            <CurrentSection />
          </div>

          <footer className="settings-save-bar">
            <button className="ghost-button" type="button" onClick={onClose}>{copy.cancel}</button>
            <button className="ghost-button" type="button" onClick={resetDefaults}>{copy.resetDefaults}</button>
            <button className="primary-button" type="button" onClick={onClose}>{copy.save}</button>
          </footer>
        </div>
      </section>
    </div>
  );
}
