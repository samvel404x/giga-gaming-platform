import { useEffect, useRef, useState } from 'react';

const easeOutCubic = (value) => 1 - Math.pow(1 - value, 3);

export default function useAnimatedNumber(value, { duration = 720, disabled = false } = {}) {
  const numericValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [displayValue, setDisplayValue] = useState(numericValue);
  const previousRef = useRef(numericValue);

  useEffect(() => {
    const reduceMotion =
      disabled ||
      document.documentElement.dataset.motion === 'off' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      previousRef.current = numericValue;
      setDisplayValue(numericValue);
      return undefined;
    }

    const from = previousRef.current;
    const change = numericValue - from;
    const startedAt = performance.now();
    let frameId = 0;

    const tick = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      setDisplayValue(from + change * easeOutCubic(progress));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        previousRef.current = numericValue;
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [disabled, duration, numericValue]);

  return displayValue;
}
