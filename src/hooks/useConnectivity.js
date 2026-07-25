/**
 * Connectivity hook — listens to network state changes using NetInfo.
 * Updates the appStore when connectivity changes and triggers sync if needed.
 */

import { useEffect, useRef } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useAppStore } from '../store/appStore';
import { useOrderStore } from '../store/orderStore';

export function useConnectivity() {
  const setOnline = useAppStore((state) => state.setOnline);
  const isOnline = useAppStore((state) => state.isOnline);
  const processSyncQueue = useOrderStore((state) => state.processSyncQueue);
  const wasOffline = useRef(false);

  useEffect(() => {
    // Subscribe to network state changes
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = state.isConnected && state.isInternetReachable !== false;
      setOnline(connected);

      // If we just came back online, process any pending sync queue items
      if (connected && wasOffline.current) {
        processSyncQueue();
      }

      wasOffline.current = !connected;
    });

    return () => unsubscribe();
  }, [setOnline, processSyncQueue]);

  return { isOnline };
}
