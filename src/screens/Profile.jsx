import React, { useMemo, useState } from 'react';
import { Award, Clock, Edit3, Eye, EyeOff, Gamepad2, Heart, LogOut, RefreshCw, Save, Star, User } from 'lucide-react';
import MediaImage from '../components/MediaImage.jsx';
import StatCard from '../components/StatCard.jsx';

export default function Profile({
  users,
  setUsers,
  session,
  setSession,
  library,
  favorites,
  tickets,
  activity,
  orders = [],
  onSettingsOpen,
}) {
  const currentUser = users.find((item) => item.id === session?.userId);
  const [mode, setMode] = useState('login');
  const [auth, setAuth] = useState({ username: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [captcha, setCaptcha] = useState(() => ({ a: 4, b: 7 }));
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(currentUser || {});

  const profileStats = useMemo(() => ({
    games: library.length,
    achievements: 1248,
    hours: library.reduce((sum, game) => sum + (game.hours || 0), 0),
    reviews: 38,
    favorites: favorites.length,
  }), [favorites.length, library]);
  const initials = (currentUser?.username || 'GIGA')
    .split(/\s+/)
    .map((part) => part.slice(0, 1))
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const hasCustomAvatar = Boolean(currentUser?.avatar);
  const heroArtwork = library[0]?.cover || library[0]?.image || favorites[0]?.image || currentUser.avatar;

  const refreshCaptcha = () => {
    setCaptcha({
      a: 2 + Math.floor(Math.random() * 8),
      b: 2 + Math.floor(Math.random() * 8),
    });
    setCaptchaAnswer('');
  };

  const captchaValid = () => Number(captchaAnswer) === captcha.a + captcha.b;

  const failAuth = (message) => {
    setAuthError(message);
    setAuthNotice('');
    refreshCaptcha();
  };

  const login = (event) => {
    event.preventDefault();
    if (!captchaValid()) {
      failAuth('Captcha answer is incorrect.');
      return;
    }
    const user = users.find((item) => item.email === auth.email && item.password === auth.password);
    if (!user) {
      failAuth('Invalid local email or password.');
      return;
    }
    setSession({ userId: user.id });
    setAuthError('');
    setAuthNotice('');
  };

  const register = (event) => {
    event.preventDefault();
    if (!captchaValid()) {
      failAuth('Captcha answer is incorrect.');
      return;
    }
    if (!termsAccepted) {
      setAuthError('Accept the local account terms to continue.');
      setAuthNotice('');
      return;
    }
    if (!auth.username.trim() || !auth.email.includes('@') || auth.password.length < 6) {
      failAuth('Username, valid email and 6+ character password are required.');
      return;
    }
    if (users.some((item) => item.email === auth.email)) {
      failAuth('A local user with this email already exists.');
      return;
    }
    const user = {
      id: `user-${Date.now()}`,
      username: auth.username.trim(),
      email: auth.email.trim(),
      password: auth.password,
      avatar: '',
      bio: 'New GIGA player.',
      region: 'United States',
      level: 1,
      xp: 0,
      nextLevelXp: 1000,
      memberSince: 'Today',
    };
    setUsers((current) => [user, ...current]);
    setSession({ userId: user.id });
    setAuthError('');
    setAuthNotice('');
  };

  const forgotPassword = () => {
    const user = users.find((item) => item.email === auth.email);
    setAuthError('');
    setAuthNotice(user ? `Local recovery code generated: GIGA-${String(user.id).slice(-4).toUpperCase()}-${captcha.a}${captcha.b}. Sign in and change password in Settings.` : 'Enter a registered local email to recover the password.');
  };

  const saveProfile = () => {
    setUsers((current) => current.map((item) => (item.id === currentUser.id ? { ...item, ...draft } : item)));
    setEditing(false);
  };

  if (!currentUser) {
    return (
      <section className="page page--profile">
        <div className="auth-panel panel">
          <div className="page-title">
            <span>10</span>
            <div>
              <h1>{mode === 'login' ? 'Login' : 'Register'}</h1>
              <p>Sign in to your local GIGA account and keep your profile on this device.</p>
            </div>
            <div className="auth-side-bullets" aria-label="Account features">
              <span>Local profile session</span>
              <span>Library, favorites and tickets sync on this device</span>
              <span>Captcha and consent validation enabled</span>
            </div>
            <div className="auth-preview-card" aria-label="GIGA profile preview">
              <span>Portfolio-ready auth shell</span>
              <strong>Local account, profile, tickets, orders</strong>
              <small>No backend credentials are sent from this demo.</small>
            </div>
          </div>
          <form onSubmit={mode === 'login' ? login : register}>
            <div className="auth-form-head">
              <strong>{mode === 'login' ? 'Welcome back' : 'Create your profile'}</strong>
              <span>{mode === 'login' ? 'Use your local email and password.' : 'Register a browser-local GIGA identity.'}</span>
            </div>
            {mode === 'register' ? (
              <label>
                Username
                <input value={auth.username} onChange={(event) => setAuth({ ...auth, username: event.target.value })} />
              </label>
            ) : null}
            <label>
              Email
              <input value={auth.email} onChange={(event) => setAuth({ ...auth, email: event.target.value })} />
            </label>
            <label>
              Password
              <span className="password-field">
                <input type={showPassword ? 'text' : 'password'} value={auth.password} onChange={(event) => setAuth({ ...auth, password: event.target.value })} />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
            </label>
            <label className="captcha-field">
              Captcha
              <span>
                <b>{captcha.a} + {captcha.b}</b>
                <input value={captchaAnswer} onChange={(event) => setCaptchaAnswer(event.target.value)} inputMode="numeric" placeholder="Answer" />
                <button className="icon-button" type="button" onClick={refreshCaptcha} aria-label="Refresh captcha">
                  <RefreshCw size={15} />
                </button>
              </span>
            </label>
            {mode === 'register' ? (
              <label className="checkbox-row auth-consent">
                <input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} />
                I agree to store this local profile data on this device.
              </label>
            ) : null}
            {authError ? <p className="form-error">{authError}</p> : null}
            {authNotice ? <p className="form-success">{authNotice}</p> : null}
            <button className="primary-button" type="submit">{mode === 'login' ? 'Login' : 'Create Account'}</button>
            {mode === 'login' ? (
              <button className="text-button" type="button" onClick={forgotPassword}>
                Forgot password?
              </button>
            ) : null}
            <button className="ghost-button" type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
              {mode === 'login' ? 'Register instead' : 'Login instead'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="page page--profile">
      <div className="page-title">
        <span>10</span>
        <div>
          <h1>Profile</h1>
          <p>Your gaming identity, stats and preferences.</p>
        </div>
      </div>

      <div className="profile-shell">
        <main>
          <section className="profile-hero panel" style={{ '--profile-cover': `url("${heroArtwork}")` }}>
            <div className="profile-avatar">
              {hasCustomAvatar ? (
                <MediaImage src={currentUser.avatar} alt={currentUser.username} fallbackLabel={initials} />
              ) : (
                <span className="profile-avatar__initials">{initials}</span>
              )}
              <span />
            </div>
            <div className="profile-copy">
              {editing ? (
                <div className="profile-edit-grid">
                  <input value={draft.username || ''} onChange={(event) => setDraft({ ...draft, username: event.target.value })} />
                  <input value={draft.avatar || ''} onChange={(event) => setDraft({ ...draft, avatar: event.target.value })} placeholder="Avatar URL" />
                  <input value={draft.region || ''} onChange={(event) => setDraft({ ...draft, region: event.target.value })} />
                  <textarea value={draft.bio || ''} onChange={(event) => setDraft({ ...draft, bio: event.target.value })} />
                </div>
              ) : (
                <>
                  <h2>{currentUser.username}</h2>
                  <strong>Elite Explorer</strong>
                  <p>{currentUser.bio}</p>
                  <span className="profile-xp-clean">Level {currentUser.level} / {currentUser.xp.toLocaleString('en-US')} / {currentUser.nextLevelXp.toLocaleString('en-US')} XP</span>
                  <div className="progress-track xp-track"><i style={{ width: `${(currentUser.xp / currentUser.nextLevelXp) * 100}%` }} /></div>
                </>
              )}
            </div>
            <div className="profile-actions">
              {editing ? (
                <button className="primary-button" type="button" onClick={saveProfile}><Save size={16} /> Save</button>
              ) : (
                <button className="ghost-button" type="button" onClick={() => { setDraft(currentUser); setEditing(true); }}><Edit3 size={16} /> Edit Profile</button>
              )}
              <button className="ghost-button" type="button" onClick={onSettingsOpen}>Settings</button>
              <button className="danger-button" type="button" onClick={() => setSession(null)}><LogOut size={16} /> Logout</button>
            </div>
          </section>

          <div className="profile-stats">
            <StatCard icon={Gamepad2} label="Games Owned" value={profileStats.games} delta="+6 this month" />
            <StatCard icon={Clock} label="Hours Played" value={profileStats.hours} suffix="h" delta="18.6h this week" />
            <StatCard icon={Award} label="Achievements" value={profileStats.achievements} delta="64 unlocked" />
            <StatCard icon={Star} label="Reviews" value={profileStats.reviews} delta="12 helpful votes" />
            <StatCard icon={Heart} label="Favorites" value={profileStats.favorites} delta="View all" />
          </div>

          <div className="profile-columns">
            <section className="panel activity-panel">
              <div className="panel-title">
                <h2>Recent Activity</h2>
              </div>
              {activity.map((item) => (
                <article key={item.id}>
                  <MediaImage src={item.image} alt={item.title} fallbackLabel={item.title} />
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.detail}</p>
                  </div>
                  <span>{item.time}</span>
                </article>
              ))}
            </section>
            <section className="panel">
              <div className="panel-title">
                <h2>Achievement Highlights</h2>
              </div>
              <div className="achievement-grid">
                {['Elden Lord', 'City Legend', 'Foebreaker', 'Tactician'].map((item, index) => (
                  <article key={item}>
                    <span>{index === 0 ? <Award size={18} /> : index === 1 ? <Star size={18} /> : index === 2 ? <Gamepad2 size={18} /> : <Heart size={18} />}</span>
                    <strong>{item}</strong>
                    <small>Unlocked</small>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </main>

        <aside className="profile-side">
          <section className="panel">
            <div className="panel-title">
              <h2>Account Summary</h2>
            </div>
            <div className="settings-list">
              <span>Member Since <b>{currentUser.memberSince}</b></span>
              <span>Status <b>Active</b></span>
              <span>Region <b>{currentUser.region}</b></span>
              <span>Email <b>{currentUser.email}</b></span>
            </div>
          </section>
          <section className="panel">
            <div className="panel-title">
              <h2>My Tickets</h2>
            </div>
            <div className="ticket-list ticket-list--compact">
              {tickets.slice(0, 3).map((ticket) => (
                <article key={ticket.id}>
                  <strong>{ticket.subject}</strong>
                  <span className={`status-pill status-pill--${ticket.status.toLowerCase().replace(/\s+/g, '-')}`}>{ticket.status}</span>
                </article>
              ))}
            </div>
          </section>
          {orders.length ? (
            <section className="panel">
              <div className="panel-title">
                <h2>Recent Orders</h2>
                <span>{orders.length} saved</span>
              </div>
              <div className="settings-list settings-list--orders">
                {orders.slice(0, 4).map(({ order, payment }) => (
                  <span key={order.id}>
                    {order.id}
                    <b>{order.status} / {payment.brand} {payment.last4}</b>
                  </span>
                ))}
              </div>
            </section>
          ) : null}
        </aside>
      </div>
    </section>
  );
}
