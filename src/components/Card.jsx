import React from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useTheme } from '../hooks/useTheme';

/**
 * Reusable rounded card wrapper
 * @param {React.ReactNode} children - Card content
 * @param {object} style - Optional extra styles
 * @param {function} onPress - Optional press handler
 */
export const Card = ({ children, style, onPress }) => {
  const { colors, isDarkMode } = useTheme();

  const cardStyle = [
    styles.card,
    { backgroundColor: colors.surface },
    isDarkMode ? { borderColor: colors.border, borderWidth: 1 } : styles.shadow,
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={cardStyle}>
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyle}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
  },
  shadow: {
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  }
});
