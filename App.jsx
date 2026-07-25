/**
 * App Root — Entry point for the Order Management App.
 *
 * Initializes:
 * - Network connectivity listener (via useConnectivity hook)
 * - Sync queue loading from AsyncStorage
 * - Navigation with theme support
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppNavigator } from './src/navigation/AppNavigator';
import { useConnectivity } from './src/hooks/useConnectivity';
import { useOrderStore } from './src/store/orderStore';
import { useAppStore } from './src/store/appStore';

export default function App() {
  // Initialize connectivity listener
  useConnectivity();

  const loadSyncQueue = useOrderStore((state) => state.loadSyncQueue);
  const isDarkMode = useAppStore((state) => state.isDarkMode);

  // Load any pending sync queue items from AsyncStorage on app start
  useEffect(() => {
    loadSyncQueue();
  }, [loadSyncQueue]);

  return (
    <>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <AppNavigator />
    </>
  );
}
