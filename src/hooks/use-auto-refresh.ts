import { useEffect, useRef } from 'react';

export function useAutoRefresh(
  callback: () => Promise<void> | void,
  intervalMs: number,
  enabled: boolean,
) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const timer = setInterval(() => {
      void callbackRef.current();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [enabled, intervalMs]);
}
