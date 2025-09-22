import { useState, useEffect } from 'react';

export const useDebounce = (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export const useThrottle = (value, delay = 300) => {
  const [throttledValue, setThrottledValue] = useState(value);
  const [lastExecuted, setLastExecuted] = useState(0);

  useEffect(() => {
    const now = Date.now();
    const timeElapsed = now - lastExecuted;

    if (timeElapsed >= delay) {
      setThrottledValue(value);
      setLastExecuted(now);
    } else {
      const timeoutId = setTimeout(() => {
        setThrottledValue(value);
        setLastExecuted(now);
      }, delay - timeElapsed);

      return () => clearTimeout(timeoutId);
    }
  }, [value, delay, lastExecuted]);

  return throttledValue;
};

export default useDebounce;