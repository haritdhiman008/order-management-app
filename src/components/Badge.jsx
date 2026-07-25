import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { STATUS_CONFIG } from '../constants/statusConfig';

/**
 * Status color badge component
 * @param {string} status - Status string like Pending/Processing/Delivered/Cancelled
 * @param {'small' | 'large'} size - Badge size (default 'small')
 */
export const Badge = ({ status, size = 'small' }) => {
  const { colors } = useTheme();
  
  const config = STATUS_CONFIG[status] || {
    label: status,
    colorKey: 'textSecondary',
    bgColorKey: 'surface',
    icon: 'help-circle-outline'
  };

  const textColor = colors[config.colorKey] || colors.text;
  const bgColor = colors[config.bgColorKey] || colors.surface;
  
  if (size === 'large') {
    return (
      <View style={[styles.largeContainer, { backgroundColor: bgColor }]}>
        <MaterialCommunityIcons name={config.icon} size={20} color={textColor} style={styles.icon} />
        <Text style={[styles.largeText, { color: textColor }]}>{config.label}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.smallContainer, { backgroundColor: bgColor }]}>
      <Text style={[styles.smallText, { color: textColor }]}>{config.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  smallContainer: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  smallText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  largeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  largeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  icon: {
    marginRight: 6,
  }
});
