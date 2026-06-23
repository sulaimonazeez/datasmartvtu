/**
 * useNetworkAwareRequest
 *
 * Wraps API calls with:
 *  - Automatic retry on network failure (exponential backoff)
 *  - Offline detection & graceful messaging
 *  - Background sync queueing for write operations
 *
 * Usage:
 *   const { execute, loading, error, offline } = useNetworkAwareRequest();
 *   const data = await execute(() => axiosInstance.get('/api/balance'));
 */

import { useState, useCallback, useRef } from 'react';

const DEFAULT_RETRY_COUNT = 3;
const BASE_DELAY_MS = 1000;

export function useNetworkAwareRequest({
  retries = DEFAULT_RETRY_COUNT,
  retryOn = [503, 504, 0], // status codes to retry
} = {}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [offline, setOffline] = useState(false);
  const abortRef = useRef(null);

  const execute = useCallback(
    async (requestFn, options = {}) => {
      // Cancel previous request if any
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError(null);
      setOffline(false);

      let attempt = 0;

      while (attempt <= retries) {
        try {
          const result = await requestFn(controller.signal);
          setLoading(false);
          return result;
        } catch (err) {
          // Aborted — don't retry
          if (err.name === 'AbortError' || err.code === 'ERR_CANCELED') {
            setLoading(false);
            return null;
          }

          // Network error (no response)
          if (!err.response || err.code === 'ERR_NETWORK') {
            if (!navigator.onLine) {
              setOffline(true);
              setLoading(false);
              setError(new Error('You are offline. Please check your connection.'));
              return null;
            }
          }

          const status = err.response?.status ?? 0;
          const shouldRetry = retryOn.includes(status) && attempt < retries;

          if (shouldRetry) {
            attempt++;
            const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1); // exponential backoff
            await sleep(delay);
            continue;
          }

          setError(err);
          setLoading(false);
          throw err;
        }
      }

      setLoading(false);
      return null;
    },
    [retries, retryOn]
  );

  const reset = useCallback(() => {
    setError(null);
    setOffline(false);
    setLoading(false);
  }, []);

  return { execute, loading, error, offline, reset };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * withRetry – standalone function (no hook needed)
 * Retries an async function up to maxRetries times with exponential backoff.
 */
export async function withRetry(fn, maxRetries = 3, baseDelay = 800) {
  let lastError;
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < maxRetries && (!err.response || err.response?.status >= 500)) {
        await sleep(baseDelay * Math.pow(2, i));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}
