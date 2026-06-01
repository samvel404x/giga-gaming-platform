import React, { useMemo, useState } from 'react';
import { CheckCircle2, ChevronDown, CreditCard, Headphones, Library, Monitor, Paperclip, Tag, User } from 'lucide-react';
import Dropdown from '../components/Dropdown.jsx';
import { uid } from '../utils/helpers.js';

const supportCategories = [
  { id: 'Account', title: 'Account', icon: User, text: 'Login, 2FA, profile, data and privacy.' },
  { id: 'Payments', title: 'Payments', icon: CreditCard, text: 'Billing, refunds, charges and purchases.' },
  { id: 'Library', title: 'Library', icon: Library, text: 'Game access, activation and purchases.' },
  { id: 'Hardware', title: 'Hardware', icon: Monitor, text: 'PC builds, compatibility and performance.' },
  { id: 'Deals', title: 'Deals', icon: Tag, text: 'Promo codes, discounts and promotions.' },
];

const faqs = [
  ['How do I reset my password?', 'Open Profile or Settings, enter your current local password and save a new one.'],
  ['Where can I check my purchase history?', 'Deals checkout writes local order receipts and Profile shows the latest saved orders.'],
  ["Why can't I download or install a game?", 'GIGA is a frontend product shell. Library state is stored locally as your collection.'],
  ['How do I request a refund?', 'Create a Payments ticket and include the order reference from the checkout receipt.'],
  ['How do I contact live support?', 'Use the floating chat button on the lower right or create a full support ticket.'],
];

export default function Support({ tickets, setTickets }) {
  const [form, setForm] = useState({
    category: 'Game Crashes / Technical',
    priority: 'High',
    subject: '',
    name: 'ShadowHunter',
    email: 'shadowhunter@giga.com',
    message: '',
    agreed: true,
  });
  const [errors, setErrors] = useState({});
  const [created, setCreated] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [filter, setFilter] = useState('All');

  const visibleTickets = useMemo(() => {
    if (filter === 'All') return tickets;
    return tickets.filter((ticket) => ticket.status === filter);
  }, [filter, tickets]);
  const ticketCounts = useMemo(() => ['All', 'Open', 'In Progress', 'Resolved'].reduce((acc, item) => {
    acc[item] = item === 'All' ? tickets.length : tickets.filter((ticket) => ticket.status === item).length;
    return acc;
  }, {}), [tickets]);

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    ['subject', 'name', 'email', 'message'].forEach((field) => {
      if (!form[field].trim()) nextErrors[field] = 'Required';
    });
    if (!form.email.includes('@')) nextErrors.email = 'Valid email required';
    if (!form.agreed) nextErrors.agreed = 'Required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const ticket = {
      id: `GIGA-${Math.floor(80000 + Math.random() * 9999)}`,
      category: form.category,
      priority: form.priority,
      subject: form.subject,
      message: form.message,
      status: 'Open',
      createdAt: new Date().toISOString(),
      updatedAt: 'Just now',
      localId: uid('ticket'),
    };
    setTickets((current) => [ticket, ...current]);
    setCreated(ticket);
    setForm((current) => ({ ...current, subject: '', message: '' }));
  };

  return (
    <section className="page page--support">
      <div className="page-title">
        <span>09</span>
        <div>
          <h1>Support</h1>
          <p>Choose a category or create a ticket to get started.</p>
        </div>
      </div>

      <div className="support-grid">
        <main>
          <div className="support-category-grid">
            {supportCategories.map(({ id, title, icon: Icon, text }) => (
              <article className="support-category" key={id}>
                <Icon size={34} />
                <h3>{title}</h3>
                <p>{text}</p>
                <span>24/7 Support</span>
              </article>
            ))}
          </div>

          <div className="support-form-grid">
            <form className={`panel support-form ${Object.keys(errors).length ? 'has-errors' : ''}`} onSubmit={submit}>
              <div className="panel-title">
                <h2>Create a Support Ticket</h2>
                <small>* Required fields</small>
              </div>
              <div className="form-grid">
                <label>
                  Topic *
                  <Dropdown
                    value={form.category}
                    options={['Game Crashes / Technical', 'Account', 'Payments', 'Library', 'Hardware', 'Deals']}
                    onChange={(category) => setForm({ ...form, category })}
                    ariaLabel="Support topic"
                  />
                </label>
                <label>
                  Priority *
                  <Dropdown
                    value={form.priority}
                    options={['Low', 'Medium', 'High', 'Urgent']}
                    onChange={(priority) => setForm({ ...form, priority })}
                    ariaLabel="Ticket priority"
                  />
                </label>
                <label className={errors.name ? 'is-invalid' : ''}>
                  Your Name *
                  <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                </label>
                <label className={errors.email ? 'is-invalid' : ''}>
                  Email Address *
                  <input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
                </label>
              </div>
              <label className={errors.subject ? 'is-invalid' : ''}>
                Subject *
                <input value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} placeholder="Short summary" />
              </label>
              <label className={errors.message ? 'is-invalid' : ''}>
                Message *
                <textarea value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} maxLength={2000} placeholder="Describe the issue and steps you already tried." />
                <small>{form.message.length}/2000</small>
              </label>
              <div className="attach-row">
                <Paperclip size={18} />
                <span>Drag files here or click to upload</span>
                <em>crash_log.txt / 12 KB</em>
              </div>
              <label className={`checkbox-row ${errors.agreed ? 'is-invalid' : ''}`}>
                <input type="checkbox" checked={form.agreed} onChange={(event) => setForm({ ...form, agreed: event.target.checked })} />
                I agree to the GIGA Support Terms & Privacy Policy
              </label>
              <button className="primary-button" type="submit">Create Ticket</button>
            </form>

            <section className="panel success-panel">
              {created ? (
                <>
                  <CheckCircle2 size={54} />
                  <h2>Ticket Created</h2>
                  <p>Your ticket {created.id} has been created successfully.</p>
                  <div className="ticket-summary">
                    <span>Ticket ID <b>{created.id}</b></span>
                    <span>Topic <b>{created.category}</b></span>
                    <span>Priority <b>{created.priority}</b></span>
                  </div>
                </>
              ) : (
                <>
                  <Headphones size={54} />
                  <h2>Support Ready</h2>
                  <p>Submit a ticket and the confirmation state will appear here immediately.</p>
                </>
              )}
            </section>
          </div>
        </main>

        <aside className="panel tickets-panel">
          <div className="panel-title">
            <h2>Your Tickets</h2>
            <span>{tickets.length} total</span>
          </div>
          <div className="chip-row">
            {['All', 'Open', 'In Progress', 'Resolved'].map((item) => (
              <button className={`chip-button ${filter === item ? 'is-active' : ''}`} type="button" key={item} onClick={() => setFilter(item)}>
                {item} <span>{ticketCounts[item] || 0}</span>
              </button>
            ))}
          </div>
          <div className="ticket-list">
            {visibleTickets.map((ticket, index) => (
              <article key={ticket.id} style={{ '--row-index': index }}>
                <div>
                  <strong>{ticket.subject}</strong>
                  <small>#{ticket.id} / {ticket.updatedAt}</small>
                </div>
                <span className={`status-pill status-pill--${ticket.status.toLowerCase().replace(/\s+/g, '-')}`}>{ticket.status}</span>
                <p>{ticket.message}</p>
              </article>
            ))}
          </div>
        </aside>
      </div>

      <div className="support-bottom">
        <section className="panel status-panel">
          <div className="panel-title">
            <h2>System Status</h2>
            <span>All Systems Operational</span>
          </div>
          <div className="status-grid">
            {['Store & Media CDN', 'Profile Simulator', 'Hardware Lab', 'Support Queue', 'Account Services'].map((item, index) => (
              <article key={item}>
                <CheckCircle2 size={25} />
                <strong>{item}</strong>
                <span>{index === 3 ? 'Low Load' : 'Operational'}</span>
                <div className="progress-track"><i style={{ width: `${index === 3 ? 76 : 100}%` }} /></div>
              </article>
            ))}
          </div>
        </section>

        <section className="panel faq-panel">
          <div className="panel-title">
            <h2>Frequently Asked Questions</h2>
          </div>
          {faqs.map(([question, answer], index) => (
            <button className={`faq-item ${openFaq === index ? 'is-open' : ''}`} type="button" key={question} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>
              <span>{question}<ChevronDown size={16} /></span>
              <p>{answer}</p>
            </button>
          ))}
        </section>
      </div>
    </section>
  );
}
