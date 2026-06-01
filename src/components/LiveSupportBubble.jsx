import React, { useState } from 'react';
import { Headphones, MessageCircle, Send, X } from 'lucide-react';

export default function LiveSupportBubble({ ticketsCount = 0, onNavigate, hidden = false }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { id: 'm1', from: 'agent', text: 'Hi, GIGA support is online. Send a message or open a full ticket.' },
  ]);

  const sendMessage = (event) => {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    setMessages((current) => [
      ...current,
      { id: `m-${Date.now()}`, from: 'user', text },
      { id: `a-${Date.now()}`, from: 'agent', text: 'Received. I can route this into Support with your current session context.' },
    ]);
    setMessage('');
  };

  if (hidden) return null;

  return (
    <div className={`live-support-bubble ${open ? 'is-open' : ''}`}>
      {open ? (
        <section className="live-support-card panel" aria-label="Live support">
          <div className="panel-title">
            <span>
              <Headphones size={18} />
              <strong>Live Support</strong>
            </span>
            <button className="icon-button" type="button" aria-label="Close live support" onClick={() => setOpen(false)}>
              <X size={17} />
            </button>
          </div>
          <p>Agents online. Average response 2m 34s.</p>
          <div className="support-agent-row">
            {['L', 'N', 'M'].map((item) => (
              <span className="avatar-mini" key={item}>{item}</span>
            ))}
            <small>{ticketsCount} saved tickets</small>
          </div>
          <div className="live-support-messages" aria-live="polite">
            {messages.slice(-4).map((item) => (
              <span className={`live-support-message live-support-message--${item.from}`} key={item.id}>{item.text}</span>
            ))}
          </div>
          <form className="live-support-form" onSubmit={sendMessage}>
            <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask support..." />
            <button className="icon-button" type="submit" aria-label="Send live message">
              <Send size={16} />
            </button>
          </form>
          <div className="live-support-actions">
            <button className="primary-button" type="button" onClick={() => onNavigate('support')}>
              <Send size={16} /> Open Support
            </button>
            <button className="ghost-button" type="button" onClick={() => setOpen(false)}>
              Minimize
            </button>
          </div>
        </section>
      ) : null}
      <button className="live-support-fab" type="button" aria-label="Open live support" onClick={() => setOpen((value) => !value)}>
        <MessageCircle size={22} />
        <span />
      </button>
    </div>
  );
}
