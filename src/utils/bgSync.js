/**
 * bgSync – Background Sync utility for DataSmart
 *
 * When a purchase request fails due to network, queue it safely.
 * When network returns, replay from queue automatically.
 *
 * Usage:
 *   import { withBgSync } from '../utils/bgSync';
 *   const result = await withBgSync(axiosInstance.post, '/data/purchase', payload, {
 *     label: 'Data Purchase',
 *     redirectUrl: '/app',
 *   });
 */

const QUEUE_KEY = 'datasmart-sync-queue';

export function getQueue() {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveQueue(queue) {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export function addToQueue(item) {
  const queue = getQueue();
  const entry = {
    id: Math.random().toString(36).slice(2),
    timestamp: Date.now(),
    ...item,
  };
  queue.push(entry);
  saveQueue(queue);

  // Try to register background sync
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: 'QUEUE_REQUEST',
      payload: entry,
    });
  }

  // Register sync event
  navigator.serviceWorker?.ready
    .then((reg) => reg.sync?.register('datasmart-bg-sync'))
    .catch(() => {});

  return entry;
}

export function removeFromQueue(id) {
  const queue = getQueue().filter((item) => item.id !== id);
  saveQueue(queue);
}

export function clearQueue() {
  localStorage.removeItem(QUEUE_KEY);
}

/**
 * Replay queued requests when back online.
 * Calls the provided axiosInstance for each queued item.
 */
export async function replayQueue(axiosInstance, onSuccess, onFail) {
  const queue = getQueue();
  if (!queue.length) return;

  const remaining = [];

  for (const item of queue) {
    try {
      const response = await axiosInstance({
        method: item.method || 'POST',
        url: item.url,
        data: item.data,
        headers: item.headers,
      });
      onSuccess?.(item, response);
    } catch (err) {
      // If network error, keep in queue. If server error, remove.
      if (!err.response) {
        remaining.push(item);
      } else {
        onFail?.(item, err);
      }
    }
  }

  saveQueue(remaining);
}

/**
 * withBgSync – wraps an API call with offline queueing.
 *
 * If online: calls normally.
 * If offline: queues the request and throws a special error.
 */
export async function withBgSync(apiCall, url, data, options = {}) {
  if (navigator.onLine) {
    return apiCall(url, data);
  }

  // Offline — queue it
  const entry = addToQueue({
    url,
    method: options.method || 'POST',
    data,
    headers: options.headers || {},
    label: options.label || 'Purchase',
    redirectUrl: options.redirectUrl || '/app',
  });

  const error = new Error('QUEUED_FOR_SYNC');
  error.queued = true;
  error.queueEntry = entry;
  throw error;
}

/**
 * isQueuedError – check if an error was queued (not a real failure)
 */
export function isQueuedError(err) {
  return err?.queued === true;
}
