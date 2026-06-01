import { useEffect, useState } from 'react';

const readStoredValue = (key, initialValue) => {
  if (typeof window === 'undefined') return typeof initialValue === 'function' ? initialValue() : initialValue;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return typeof initialValue === 'function' ? initialValue() : initialValue;
    return JSON.parse(raw);
  } catch {
    return typeof initialValue === 'function' ? initialValue() : initialValue;
  }
};

export const useLocalStorage = (key, initialValue) => {
  const [value, setValue] = useState(() => readStoredValue(key, initialValue));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be unavailable in private contexts. The in-memory state still works.
    }
  }, [key, value]);

  return [value, setValue];
};

export const storageKeys = {
  intro: 'giga.introSkipped',
  settings: 'giga.settings',
  favorites: 'giga.favorites',
  library: 'giga.library',
  tickets: 'giga.tickets',
  users: 'giga.users',
  session: 'giga.session',
  activity: 'giga.activity',
  cart: 'giga.cart',
  orders: 'giga.orders',
};
