/**
 * BackgroundSyncListener
 *
 * Runs invisibly in the app.
 * When the user comes back online, replays any queued purchase requests.
 * Shows toast notifications on success/failure.
 */

import { useEffect, useRef } from 'react';
import { usePWA } from '../../context/PWAContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import axiosInstance from '../../api/utilities.jsx';
import { replayQueue, getQueue } from '../../utils/bgSync.js';

export default function BackgroundSyncListener() {
  const { network } = usePWA();
  const { isOnline } = network;
  const toast = useToast();
  const prevOnline = useRef(isOnline);

  useEffect(() => {
    if (!isOnline || prevOnline.current === true) {
      prevOnline.current = isOnline;
      return;
    }

    // Just came back online
    prevOnline.current = true;
    const queue = getQueue();
    if (!queue.length) return;

    toast.info(null, `Replaying ${queue.length} queued request${queue.length > 1 ? 's' : ''}…`);

    replayQueue(
      axiosInstance,
      (item) => {
        toast.success(null, `✅ ${item.label || 'Request'} completed successfully!`);
      },
      (item) => {
        toast.error(null, `❌ ${item.label || 'Request'} failed. Please try again.`);
      }
    );
  }, [isOnline]); // eslint-disable-line

  // Also listen for SW sync success messages
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    const handleMessage = (event) => {
      if (event.data?.type === 'SYNC_SUCCESS') {
        const { item } = event.data;
        toast.success(null, `✅ ${item?.label || 'Request'} completed in background!`);
      }
    };

    navigator.serviceWorker.addEventListener('message', handleMessage);
    return () => navigator.serviceWorker.removeEventListener('message', handleMessage);
  }, []); // eslint-disable-line

  return null;
}