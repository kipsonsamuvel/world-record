import { useEffect, useState } from 'react';

/**
 * Delays updating a rapidly changing value (e.g., search queries)
 * to keep filtering smooth on Android devices.
 */
export function useDebounce<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
