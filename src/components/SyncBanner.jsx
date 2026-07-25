import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, Platform } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

/**
 * Synchronizing status banner.
 * @param {Object} props
 * @param {boolean} props.visible - Whether the banner is visible.
 */
export const SyncBanner = ({ visible }) => {
  const { colors } = useTheme();
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: visible ? 0 : -100,
      duration: 300,
      useNativeDriver: true,
    }).start();

    let loop;
    if (visible) {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 0.4,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      loop.start();
    } else {
      opacity.setValue(1);
    }

    return () => {
      if (loop) loop.stop();
    };
  }, [visible, translateY, opacity]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: colors.syncBanner,
          transform: [{ translateY }],
        },
      ]}
    >
      <Animated.View style={{ opacity }}>
        <MaterialCommunityIcons name="cloud-sync-outline" size={18} color={colors.syncBannerText} />
      </Animated.View>
      <Text style={[styles.text, { color: colors.syncBannerText }]}>
        Synchronizing...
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
