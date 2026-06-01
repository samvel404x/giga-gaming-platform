import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

function normalizeOptions(options) {
  return options.map((option) => (
    typeof option === 'object'
      ? option
      : { value: option, label: String(option) }
  ));
}

export default function Dropdown({ options, value, onChange, label, ariaLabel, className = '' }) {
  const id = useId();
  const rootRef = useRef(null);
  const optionRefs = useRef([]);
  const normalizedOptions = useMemo(() => normalizeOptions(options), [options]);
  const selectedIndex = Math.max(0, normalizedOptions.findIndex((option) => option.value === value));
  const selected = normalizedOptions[selectedIndex] || normalizedOptions[0];
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  useEffect(() => {
    if (!open) return undefined;

    const closeOnPointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    window.addEventListener('pointerdown', closeOnPointer);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('pointerdown', closeOnPointer);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  useEffect(() => {
    setActiveIndex(selectedIndex);
  }, [selectedIndex]);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const commit = (option) => {
    onChange(option.value);
    setOpen(false);
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.min(normalizedOptions.length - 1, index + 1));
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.max(0, index - 1));
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (open) commit(normalizedOptions[activeIndex]);
      else setOpen(true);
    }
  };

  return (
    <div className={`giga-dropdown ${open ? 'is-open' : ''} ${className}`} ref={rootRef}>
      {label ? <span className="giga-dropdown__label">{label}</span> : null}
      <button
        className="giga-dropdown__button"
        type="button"
        aria-label={ariaLabel || label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={onKeyDown}
      >
        <span>{selected?.label}</span>
        <ChevronDown size={16} />
      </button>
      <div className="giga-dropdown__menu-wrap">
        <div className="giga-dropdown__menu" id={`${id}-listbox`} role="listbox" aria-label={ariaLabel || label}>
          {normalizedOptions.map((option, index) => (
            <button
              className={`giga-dropdown__option ${option.value === value ? 'is-selected' : ''} ${index === activeIndex ? 'is-active' : ''}`}
              type="button"
              role="option"
              aria-selected={option.value === value}
              key={option.value}
              ref={(node) => {
                optionRefs.current[index] = node;
              }}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => commit(option)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
