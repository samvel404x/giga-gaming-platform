import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Copy, CreditCard, ExternalLink, Heart, ShieldCheck, ShoppingCart, Tag, Ticket, Timer } from 'lucide-react';
import Dropdown from '../components/Dropdown.jsx';
import EmptyState from '../components/EmptyState.jsx';
import MediaImage from '../components/MediaImage.jsx';
import { confirmPayment, createOrder, createPaymentIntent, getCardBrand } from '../services/mockBackend.js';
import { formatPrice, normalizeText, toFavoritePayload } from '../utils/helpers.js';

const filters = ['All', 'Games', 'DLC', 'Pre-order', 'Under $10', 'Big Discount', 'Ending Soon'];
const gtaSixDeal = {
  id: 'deal-gta-6-exclusive',
  type: 'Pre-order',
  itemId: null,
  officialUrl: 'https://www.rockstargames.com/VI',
  title: 'Grand Theft Auto VI Watchlist Access',
  platform: 'PS5 / Xbox Series X|S',
  image: 'https://img.youtube.com/vi/QdBZY2fkU-0/maxresdefault.jpg',
  hero: 'https://img.youtube.com/vi/QdBZY2fkU-0/maxresdefault.jpg',
  oldPrice: 79.99,
  newPrice: 69.99,
  discount: 13,
  rating: 4.9,
  endsInHours: 120,
};

const extraGameDeals = [
  {
    id: 'deal-hogwarts-legacy',
    type: 'Games',
    itemId: 'hogwarts-legacy',
    title: 'Hogwarts Legacy',
    platform: 'PC / Steam',
    image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/990080/header.jpg',
    hero: 'https://cdn.cloudflare.steamstatic.com/steam/apps/990080/library_hero.jpg',
    oldPrice: 59.99,
    newPrice: 29.99,
    discount: 50,
    rating: 4.6,
    endsInHours: 22,
  },
  {
    id: 'deal-starfield-premium',
    type: 'Games',
    itemId: 'starfield',
    title: 'Starfield Premium Edition',
    platform: 'PC / Xbox',
    image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1716740/header.jpg',
    hero: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1716740/library_hero.jpg',
    oldPrice: 99.99,
    newPrice: 59.99,
    discount: 40,
    rating: 4.3,
    endsInHours: 30,
  },
  {
    id: 'deal-witcher-complete',
    type: 'Games',
    itemId: 'the-witcher-3',
    title: 'The Witcher 3: Complete Edition',
    platform: 'PC / Steam',
    image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/292030/header.jpg',
    hero: 'https://cdn.cloudflare.steamstatic.com/steam/apps/292030/library_hero.jpg',
    oldPrice: 49.99,
    newPrice: 9.99,
    discount: 80,
    rating: 4.8,
    endsInHours: 16,
  },
  {
    id: 'deal-resident-evil-4',
    type: 'Games',
    itemId: 'resident-evil-4',
    title: 'Resident Evil 4 Remake',
    platform: 'PC / Steam',
    image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/2050650/header.jpg',
    hero: 'https://cdn.cloudflare.steamstatic.com/steam/apps/2050650/library_hero.jpg',
    oldPrice: 59.99,
    newPrice: 24.99,
    discount: 58,
    rating: 4.8,
    endsInHours: 20,
  },
  {
    id: 'deal-ghost-tsushima',
    type: 'Games',
    itemId: 'ghost-of-tsushima',
    title: 'Ghost of Tsushima Director\'s Cut',
    platform: 'PC / PlayStation',
    image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/2215430/header.jpg',
    hero: 'https://cdn.cloudflare.steamstatic.com/steam/apps/2215430/library_hero.jpg',
    oldPrice: 59.99,
    newPrice: 39.99,
    discount: 33,
    rating: 4.8,
    endsInHours: 41,
  },
];

const coupons = [
  { code: 'NIGHT10', discount: '10%', label: 'OFF', minimum: 60 },
  { code: 'RIGBUILD5', discount: '5%', label: 'OFF', minimum: 80 },
  { code: 'BUNDLE20', discount: '$20', label: 'OFF', minimum: 120 },
];

const PAYMENT_CONFIRMATION_CODE = '742913';

export default function Deals({ deals, cart, setCart, orders = [], setOrders, favorites, onNavigate, onToggleFavorite }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('Best Deal');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutDone, setCheckoutDone] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutStatus, setCheckoutStatus] = useState('idle');
  const [activeOrder, setActiveOrder] = useState(null);
  const [activePayment, setActivePayment] = useState(null);
  const [paymentCode, setPaymentCode] = useState('');
  const [checkoutForm, setCheckoutForm] = useState({ email: 'shadowhunter@giga.com', name: 'ShadowHunter', card: '4242 4242 4242 4242', expiry: '12/28', cvc: '424', zip: '90210' });
  const [receiptId, setReceiptId] = useState('');
  const [copiedCoupon, setCopiedCoupon] = useState('');
  const [heroPaused, setHeroPaused] = useState(false);
  const catalogDeals = useMemo(() => {
    const gameDeals = deals.filter((deal) => deal.type !== 'Hardware');
    const existing = new Set(gameDeals.map((deal) => deal.id));
    return [gtaSixDeal, ...gameDeals, ...extraGameDeals.filter((deal) => !existing.has(deal.id))];
  }, [deals]);
  const heroDeals = useMemo(() => {
    const gameDeals = catalogDeals.filter((deal) => deal.type === 'Games' || deal.type === 'Pre-order').slice(0, 6);
    return gameDeals.length ? gameDeals : catalogDeals.slice(0, 6);
  }, [catalogDeals]);
  const [heroIndex, setHeroIndex] = useState(() => Math.max(0, heroDeals.findIndex((deal) => deal.itemId === 'elden-ring')));
  const hero = heroDeals[heroIndex] || heroDeals[0] || deals[0];

  useEffect(() => {
    if (heroPaused || document.documentElement.dataset.motion === 'off' || heroDeals.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setHeroIndex((index) => (index + 1) % heroDeals.length);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [heroDeals.length, heroPaused]);

  const visible = useMemo(() => {
    const query = normalizeText(search);
    return catalogDeals
      .filter((deal) => {
        const filterMatch =
          filter === 'All' ||
          deal.type === filter ||
          (filter === 'Under $10' && deal.newPrice < 10) ||
          (filter === 'Big Discount' && deal.discount >= 40) ||
          (filter === 'Ending Soon' && deal.endsInHours <= 24);
        const searchMatch = !query || normalizeText(`${deal.title} ${deal.type} ${deal.platform}`).includes(query);
        return filterMatch && searchMatch;
      })
      .sort((a, b) => {
        if (sort === 'Price') return a.newPrice - b.newPrice;
        if (sort === 'Ending Soon') return a.endsInHours - b.endsInHours;
        if (sort === 'Rating') return b.rating - a.rating;
        return b.discount - a.discount;
      });
  }, [catalogDeals, filter, search, sort]);

  const dealCounts = useMemo(() => filters.reduce((acc, item) => {
    acc[item] = catalogDeals.filter((deal) => (
      item === 'All' ||
      deal.type === item ||
      (item === 'Under $10' && deal.newPrice < 10) ||
      (item === 'Big Discount' && deal.discount >= 40) ||
      (item === 'Ending Soon' && deal.endsInHours <= 24)
    )).length;
    return acc;
  }, {}), [catalogDeals]);

  const subtotal = cart.reduce((sum, item) => sum + item.newPrice, 0);
  const taxes = subtotal * 0.0825;
  const total = subtotal + taxes;
  const cardDigits = checkoutForm.card.replace(/\D/g, '');
  const cardLast4 = cardDigits.slice(-4) || '4242';
  const currentCardBrand = getCardBrand(cardDigits);
  const checkoutCanVerify = ['verify', 'processing', 'paid'].includes(checkoutStatus);
  const isFavorite = (id) => favorites.some((favorite) => favorite.type === 'deal' && favorite.id === id);
  const addToCart = (deal) => {
    setCart((current) => (current.some((item) => item.id === deal.id) ? current : [...current, deal]));
    setCheckoutDone(false);
    setCheckoutError('');
    setCheckoutStatus('idle');
    setPaymentCode('');
    setCartOpen(true);
  };
  const openDealDetails = (deal) => {
    if (deal.itemId) onNavigate('game', deal.itemId);
    else if (deal.officialUrl) window.open(deal.officialUrl, '_blank', 'noopener,noreferrer');
  };
  const copyCoupon = async (code) => {
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // Clipboard can be unavailable in some local preview contexts; the UI still confirms the selected coupon.
    }
    setCopiedCoupon(code);
    window.setTimeout(() => setCopiedCoupon((current) => (current === code ? '' : current)), 1800);
  };
  const completeCheckout = (event) => {
    event.preventDefault();
    if (checkoutStatus === 'verify') {
      if (paymentCode.trim() !== PAYMENT_CONFIRMATION_CODE) {
        setCheckoutError(`Enter confirmation code ${PAYMENT_CONFIRMATION_CODE}.`);
        return;
      }
      if (!activeOrder || !activePayment) {
        setCheckoutError('Payment session expired. Re-enter card details.');
        setCheckoutStatus('idle');
        return;
      }
      setCheckoutError('');
      setCheckoutStatus('processing');
      window.setTimeout(() => {
        const result = confirmPayment({ order: activeOrder, paymentIntent: activePayment });
        setActiveOrder(result.order);
        setActivePayment(result.payment);
        setOrders?.((current) => [result, ...current].slice(0, 12));
        setReceiptId(result.order.id);
        if (result.payment.status === 'failed') {
          setCheckoutStatus('failed');
          setCheckoutError(result.payment.failureReason);
          return;
        }
        setCheckoutStatus('paid');
        setCheckoutDone(true);
      }, 900);
      return;
    }

    const digits = checkoutForm.card.replace(/\D/g, '');
    if (!checkoutForm.email.includes('@') || checkoutForm.name.trim().length < 2 || digits.length < 12 || checkoutForm.expiry.trim().length < 4 || checkoutForm.cvc.trim().length < 3 || checkoutForm.zip.trim().length < 4) {
      setCheckoutError('Complete email, cardholder, card and billing details.');
      return;
    }
    setCheckoutError('');
    const order = createOrder({
      items: cart,
      customer: { email: checkoutForm.email.trim(), name: checkoutForm.name.trim() },
      totals: { subtotal, taxes, total },
    });
    const paymentIntent = createPaymentIntent({ order, cardDigits: digits });
    setActiveOrder(order);
    setActivePayment(paymentIntent);
    setPaymentCode('');
    setCheckoutStatus('verify');
  };

  return (
    <section className="page page--deals">
      <div className="page-title">
        <span>08</span>
        <div>
          <h1>{cartOpen ? 'Checkout' : 'Deals'}</h1>
          <p>{cartOpen ? 'Review items, confirm local payment details and generate a session receipt.' : 'Exclusive offers on games, DLC, pre-orders and seasonal drops.'}</p>
        </div>
      </div>

      {cartOpen ? (
        <section className="checkout-workspace" aria-label="Checkout workspace">
          <div className="checkout-topline">
            <button className="ghost-button" type="button" onClick={() => setCartOpen(false)}>
              <ArrowLeft size={16} /> Back to deals
            </button>
            <div className="checkout-steps" aria-label="Checkout steps">
              <span className="is-active">Cart</span>
              <span className={cart.length ? 'is-active' : ''}>Details</span>
              <span className={checkoutCanVerify ? 'is-active' : ''}>{checkoutStatus === 'processing' ? 'Authorizing' : 'Verify'}</span>
              <span className={checkoutDone ? 'is-active' : ''}>Receipt</span>
            </div>
          </div>

          {checkoutDone ? (
            <div className="checkout-success-card">
              <CheckCircle2 size={54} />
              <h2>Order confirmed</h2>
              <p>Receipt {receiptId} was generated by the local checkout processor. No real card data was stored.</p>
              {activePayment ? (
                <div className="receipt-grid">
                  <span><small>Payment intent</small><strong>{activePayment.id}</strong></span>
                  <span><small>Transaction</small><strong>{activePayment.transactionId}</strong></span>
                  <span><small>Card</small><strong>{activePayment.brand} ending {activePayment.last4}</strong></span>
                  <span><small>Total</small><strong>{formatPrice(activePayment.amount)}</strong></span>
                </div>
              ) : null}
              <button className="primary-button" type="button" onClick={() => { setCart([]); setCartOpen(false); setCheckoutStatus('idle'); }}>Return to deals</button>
            </div>
          ) : cart.length ? (
            <div className="checkout-layout">
              <section className="checkout-order panel">
                <div className="panel-title">
                  <h2>Order items</h2>
                  <span>{cart.length} selected</span>
                </div>
                <div className="checkout-items">
                  {cart.map((item, index) => (
                    <article key={item.id} style={{ '--row-index': index }}>
                      <MediaImage src={item.image} alt={item.title} fallbackLabel={item.title} />
                      <div>
                        <strong>{item.title}</strong>
                        <small>{item.platform}</small>
                        <em>-{item.discount}% deal</em>
                      </div>
                      <span>{formatPrice(item.newPrice)}</span>
                      <button className="text-danger" type="button" onClick={() => setCart((current) => current.filter((deal) => deal.id !== item.id))}>Remove</button>
                    </article>
                  ))}
                </div>
                <div className="checkout-order-tools">
                  <div className="checkout-coupon">
                    <Tag size={16} />
                    <span>
                      <strong>Coupon ready</strong>
                      <small>NIGHT10 and BUNDLE20 are applied during local demo checkout.</small>
                    </span>
                    <button className="ghost-button" type="button" onClick={() => copyCoupon('NIGHT10')}>{copiedCoupon === 'NIGHT10' ? 'Copied' : 'Copy'}</button>
                  </div>
                  <div className="checkout-delivery-grid">
                    <span><ShieldCheck size={16} /><strong>Local receipt</strong><small>Saved to profile history</small></span>
                    <span><CreditCard size={16} /><strong>Demo cards</strong><small>4242 success / 0000 fail</small></span>
                  </div>
                </div>
              </section>

              <aside className="checkout-payment panel">
                <div className="panel-title">
                  <h2>Payment</h2>
                  <span>Code confirmation</span>
                </div>
                <div className="checkout-card-preview" aria-label="Demo payment card preview">
                  <span><CreditCard size={15} /> GIGA Pay</span>
                  <strong>{currentCardBrand} **** {cardLast4}</strong>
                  <small>{checkoutForm.name || 'Cardholder'} / {checkoutForm.expiry || 'MM/YY'}</small>
                </div>
                <form className="checkout-form" onSubmit={completeCheckout}>
                  <label>
                    Email
                    <input value={checkoutForm.email} onChange={(event) => setCheckoutForm({ ...checkoutForm, email: event.target.value })} />
                  </label>
                  <label>
                    Name on card
                    <input value={checkoutForm.name} onChange={(event) => setCheckoutForm({ ...checkoutForm, name: event.target.value })} />
                  </label>
                  <label className="checkout-form__wide">
                    Card
                    <input value={checkoutForm.card} onChange={(event) => setCheckoutForm({ ...checkoutForm, card: event.target.value })} inputMode="numeric" />
                  </label>
                  <label>
                    Expiry
                    <input value={checkoutForm.expiry} onChange={(event) => setCheckoutForm({ ...checkoutForm, expiry: event.target.value })} placeholder="MM/YY" />
                  </label>
                  <label>
                    CVC
                    <input value={checkoutForm.cvc} onChange={(event) => setCheckoutForm({ ...checkoutForm, cvc: event.target.value })} inputMode="numeric" />
                  </label>
                  <label>
                    ZIP / Postal
                    <input value={checkoutForm.zip} onChange={(event) => setCheckoutForm({ ...checkoutForm, zip: event.target.value })} inputMode="numeric" />
                  </label>
                  {checkoutCanVerify ? (
                    <div className="checkout-code-panel checkout-form__wide">
                      <ShieldCheck size={22} />
                      <span>
                        <strong>Confirmation code sent</strong>
                        <small>Demo code: {PAYMENT_CONFIRMATION_CODE}. No real payment is processed.</small>
                      </span>
                    </div>
                  ) : null}
                  {checkoutStatus === 'verify' ? (
                    <label className="checkout-form__wide">
                      Confirmation code
                      <input value={paymentCode} onChange={(event) => setPaymentCode(event.target.value)} inputMode="numeric" placeholder="Enter 6-digit code" autoFocus />
                    </label>
                  ) : null}
                  <div className="checkout-summary checkout-form__wide">
                    <span>Subtotal <b>{formatPrice(subtotal)}</b></span>
                    <span>Taxes <b>{formatPrice(taxes)}</b></span>
                    <strong>Total <b>{formatPrice(total)}</b></strong>
                  </div>
                  {checkoutError ? <p className="form-error checkout-form__wide">{checkoutError}</p> : null}
                  {activeOrder ? (
                    <div className="checkout-summary checkout-form__wide">
                      <span>Order ID <b>{activeOrder.id}</b></span>
                      <span>Payment Intent <b>{activePayment?.id || 'Creating...'}</b></span>
                      <strong>Status <b>{checkoutStatus}</b></strong>
                    </div>
                  ) : null}
                  <button className="primary-button drawer-wide checkout-form__wide" type="submit" disabled={checkoutStatus === 'processing'}>
                    <CreditCard size={16} /> {checkoutStatus === 'processing' ? 'Authorizing...' : checkoutStatus === 'verify' ? 'Confirm code' : `Continue ${formatPrice(total)}`}
                  </button>
                  <small className="checkout-trust checkout-form__wide"><ShieldCheck size={14} /> Secure local checkout simulation</small>
                </form>
              </aside>
            </div>
          ) : (
            <EmptyState
              title="Your cart is empty"
              text="Add a game deal to start checkout."
              actionLabel="Back to deals"
              onAction={() => setCartOpen(false)}
            />
          )}
          {orders.length ? (
            <section className="panel checkout-history">
              <div className="panel-title">
                <h2>Recent Orders</h2>
                <span>{orders.length} saved locally</span>
              </div>
              <div className="checkout-history__list">
                {orders.slice(0, 5).map(({ order, payment }) => (
                  <article key={order.id}>
                    <span>
                      <strong>{order.id}</strong>
                      <small>{new Date(order.createdAt).toLocaleString('en-US')}</small>
                    </span>
                    <em className={order.status === 'paid' ? 'is-paid' : 'is-failed'}>{order.status}</em>
                    <b>{formatPrice(order.total)}</b>
                    <small className="checkout-card-tail">{payment.brand} •••• {payment.last4}</small>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
        </section>
      ) : (

      <div className="deals-shell">
        <main>
          <div className="filters-toolbar">
            <div className="chip-row">
              {filters.map((item) => (
                <button className={`chip-button ${filter === item ? 'is-active' : ''}`} type="button" key={item} onClick={() => setFilter(item)}>
                  {item} <span>{dealCounts[item] || 0}</span>
                </button>
              ))}
            </div>
            <label className="search-field">
              <Tag size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search deals..." />
            </label>
            <label className="select-field">
              <Dropdown value={sort} options={['Best Deal', 'Price', 'Ending Soon', 'Rating']} onChange={setSort} ariaLabel="Sort deals" />
            </label>
            <button className="icon-button is-active" type="button" onClick={() => setCartOpen(true)}>
              <ShoppingCart size={18} />
              <span>{cart.length}</span>
            </button>
          </div>

          <section className="deal-hero panel" onMouseEnter={() => setHeroPaused(true)} onMouseLeave={() => setHeroPaused(false)}>
            <MediaImage key={hero.id} src={hero.hero || hero.image} alt={hero.title} fallbackLabel={hero.title} />
            <button
              className="hero-arrow hero-arrow--left"
              type="button"
              aria-label="Previous featured deal"
              onClick={() => setHeroIndex((heroIndex - 1 + heroDeals.length) % heroDeals.length)}
            >
              <ArrowLeft size={18} />
            </button>
            <button
              className="hero-arrow hero-arrow--right"
              type="button"
              aria-label="Next featured deal"
              onClick={() => setHeroIndex((heroIndex + 1) % heroDeals.length)}
            >
              <ArrowRight size={18} />
            </button>
            <div className="deal-hero__copy" key={`deal-copy-${hero.id}`}>
              <small>Featured Sale</small>
              <h2>{hero.title}</h2>
              <p>{hero.platform}</p>
              <strong className="price-line">
                <span>-{hero.discount}%</span> {formatPrice(hero.newPrice)} <s>{formatPrice(hero.oldPrice)}</s>
              </strong>
              <em><Timer size={16} /> Ends in {hero.endsInHours}h</em>
              <div className="deal-hero__actions">
                <button className="primary-button" type="button" onClick={() => addToCart(hero)}>Add to Cart</button>
                <button className="ghost-button" type="button" onClick={() => openDealDetails(hero)}>
                  Details {hero.officialUrl ? <ExternalLink size={14} /> : null}
                </button>
              </div>
            </div>
            <div className="deal-hero__award">
              <strong>{hero.rating}/5</strong>
              <span>GIGA deal score</span>
            </div>
            <div className="hero-dots">
              {heroDeals.map((deal, index) => (
                <button
                  className={index === heroIndex ? 'is-active' : ''}
                  type="button"
                  aria-label={`Show ${deal.title} deal`}
                  key={deal.id}
                  onClick={() => setHeroIndex(index)}
                />
              ))}
            </div>
          </section>

          <div className="deal-market-strip" aria-label="Deal market summary">
            <span><b>{catalogDeals.length}</b> live game offers</span>
            <span><b>{dealCounts['Pre-order'] || 0}</b> pre-orders tracked</span>
            <span><b>{dealCounts['Under $10'] || 0}</b> under $10</span>
            <span><b>{dealCounts['Ending Soon'] || 0}</b> ending soon</span>
          </div>

          {visible.length ? (
            <div className="deal-grid">
              {visible.map((deal, index) => (
                <article className="deal-card" key={deal.id} style={{ '--row-index': index }}>
                  <div className="deal-card__media">
                    <MediaImage src={deal.image} alt={deal.title} fallbackLabel={deal.title} />
                    <span className="discount-badge">-{deal.discount}%</span>
                  </div>
                  <div className="deal-card__body">
                    <h3>{deal.title}</h3>
                    <p>{deal.platform}</p>
                    <strong>{formatPrice(deal.newPrice)} <s>{formatPrice(deal.oldPrice)}</s></strong>
                    <small><Timer size={14} /> Ends in {deal.endsInHours}h</small>
                    <div className="game-card__actions">
                      <button className="primary-button" type="button" onClick={() => addToCart(deal)}>Add to Cart</button>
                      <button className="ghost-button" type="button" onClick={() => openDealDetails(deal)}>
                        Details
                      </button>
                      <button className={`icon-button heart-button ${isFavorite(deal.id) ? 'is-active' : ''}`} type="button" onClick={() => onToggleFavorite(toFavoritePayload('deal', deal))}>
                        <Heart size={18} fill={isFavorite(deal.id) ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState title="No deals found" text="Try another category or search term." />
          )}
        </main>

        <aside className="deals-side">
          <section className="panel coupon-panel coupon-panel--premium">
            <div className="panel-title panel-title--premium">
              <span className="panel-title__left"><Ticket size={20} /> <h2>Saved Coupons</h2></span>
              <button className="text-button" type="button">View all</button>
            </div>
            <div className="coupon-stack">
              {coupons.map((coupon) => (
                <article className={copiedCoupon === coupon.code ? 'is-copied' : ''} key={coupon.code}>
                  <span className="coupon-ticket">
                    <strong>{coupon.discount}</strong>
                    <small>{coupon.label}</small>
                  </span>
                  <span className="coupon-copy">
                    <b>{coupon.code}</b>
                    <small>Min. spend ${coupon.minimum}</small>
                  </span>
                  <button className="ghost-button" type="button" onClick={() => copyCoupon(coupon.code)}>
                    <Copy size={16} /> {copiedCoupon === coupon.code ? 'Copied' : 'Copy'}
                  </button>
                </article>
              ))}
            </div>
            <p className="coupon-note"><ShieldCheck size={17} /> Coupons are applied at checkout</p>
          </section>
          <section className="panel">
            <div className="panel-title">
              <h2>Price Alerts</h2>
              <span>Manage alerts</span>
            </div>
            <div className="news-list">
              {catalogDeals.slice(0, 5).map((deal) => (
                <article className="news-list-row" key={deal.id}>
                  <MediaImage src={deal.image} alt={deal.title} fallbackLabel={deal.title} />
                  <span><strong>{deal.title}</strong><small>Target: {formatPrice(deal.newPrice - 5)}</small></span>
                  <em>-{deal.discount}%</em>
                </article>
              ))}
            </div>
          </section>
          <section className="panel">
            <div className="panel-title">
              <h2>Deal Categories</h2>
            </div>
            <div className="category-stats">
              {['New Deals', 'Ending Soon', 'Best Sellers', 'Under $10'].map((item, index) => (
                <span key={item}><Tag size={16} /> {item}<b>{[156, 32, 78, 41][index]}</b></span>
              ))}
            </div>
          </section>
        </aside>
      </div>
      )}
    </section>
  );
}
