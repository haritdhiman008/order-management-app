import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, Platform } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

/**
 * Offline status banner.
 * @param {Object} props
 * @param {boolean} props.visible - Whether the banner is visible.
 */
export const OfflineBanner = ({ visible }) => {
  const { colors } = useTheme();
  const translateY = useRef(new Animated.Value(-100)).current;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: visible ? 0 : -100,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [visible, translateY]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: colors.offlineBanner,
          transform: [{ translateY }],
        },
      ]}
    >
      <MaterialCommunityIcons name="wifi-off" size={18} color={colors.offlineBannerText} />
      <Text style={[styles.text, { color: colors.offlineBannerText }]}>
        No Internet Connection
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: Platform.OS === 'ios' ? 44 : 24,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});
