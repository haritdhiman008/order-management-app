import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { formatPrice } from '../utils/helpers';

/**
 * Single line item in order details.
 * @param {Object} props
 * @param {Object} props.item - The line item object (name, quantity, price).
 * @param {boolean} props.isLast - True if this is the last item in the list.
 */
export const OrderItemRow = ({ item, isLast }) => {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { borderBottomColor: colors.divider },
        !isLast && styles.borderBottom,
      ]}
    >
      <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={[styles.quantity, { color: colors.textSecondary }]}>
        x{item.quantity}
      </Text>
      <Text style={[styles.price, { color: colors.text }]}>
        {formatPrice(item.price)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  borderBottom: {
    borderBottomWidth: 1,
  },
  name: {
    flex: 1,
    fontSize: 14,
    marginRight: 16,
  },
  quantity: {
    fontSize: 14,
    width: 40,
    textAlign: 'center',
    marginRight: 16,
  },
  price: {
    fontSize: 14,
    fontWeight: 'bold',
    minWidth: 60,
    textAlign: 'right',
  },
});
