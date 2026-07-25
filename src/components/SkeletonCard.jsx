import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../hooks/useTheme';

/**
 * Loading skeleton placeholder for a single card
 */
export const SkeletonCard = () => {
  const { colors, isDarkMode } = useTheme();
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: true,
        })
      ])
    ).start();
  }, [opacity]);

  return (
    <View style={[
      styles.card, 
      { backgroundColor: colors.surface },
      isDarkMode ? { borderColor: colors.border, borderWidth: 1 } : styles.shadow
    ]}>
      <Animated.View style={[styles.line, { width: '60%', backgroundColor: colors.skeletonBase, opacity }]} />
      <Animated.View style={[styles.line, { width: '80%', backgroundColor: colors.skeletonBase, opacity }]} />
      <Animated.View style={[styles.line, { width: '40%', backgroundColor: colors.skeletonBase, opacity }]} />
    </View>
  );
};

/**
 * Renders multiple skeleton cards for a list
 */
export const SkeletonList = () => {
  return (
    <View>
      {[1, 2, 3, 4].map((key) => (
        <SkeletonCard key={key} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
  },
  line: {
    height: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  }
});
