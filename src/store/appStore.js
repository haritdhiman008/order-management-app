/**
 * App Store — Manages connectivity status and app settings.
 *
 * Persists dark mode preference to AsyncStorage using Zustand's persist middleware.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useAppStore = create(
  persist(
    (set) => ({
      // ─── State ────────────────────────────────────────────────
      isOnline: true,
      isDarkMode: false,

      // ─── Actions ──────────────────────────────────────────────

      /** Update network connectivity status */
      setOnline: (isOnline) => set({ isOnline }),

      /** Toggle dark mode on/off */
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
    }),
    {
      name: '@appSettings',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist the dark mode preference, not connectivity status
      partialize: (state) => ({ isDarkMode: state.isDarkMode }),
    },
  ),
);
