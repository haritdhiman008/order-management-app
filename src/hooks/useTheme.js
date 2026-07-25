/**
 * Theme hook — provides the current color palette based on dark mode setting.
 * Reads from appStore (Zustand) to determine which palette to use.
 */

import { useMemo } from 'react';
import { lightColors, darkColors } from '../constants/colors';
import { useAppStore } from '../store/appStore';

export function useTheme() {
  const isDarkMode = useAppStore((state) => state.isDarkMode);

  const colors = useMemo(() => {
    return isDarkMode ? darkColors : lightColors;
  }, [isDarkMode]);

  return { colors, isDarkMode };
}
