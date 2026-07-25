import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { Card } from './Card';
import { Badge } from './Badge';
import { formatDate, formatPrice, formatOrderId } from '../utils/helpers';

/**
 * Order list item card.
 * @param {Object} props
 * @param {Object} props.order - The order object.
 * @param {Function} props.onPress - Callback when the card is pressed.
 */
export const OrderCard = ({ order, onPress }) => {
  const { colors } = useTheme();

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.touchable}>
      <Card style={styles.card}>
        <View style={styles.topRow}>
          <Text style={[styles.orderId, { color: colors.primary }]}>
            {formatOrderId(order.id)}
          </Text>
          <Badge status={order.status} />
        </View>
        
        <View style={styles.middleRow}>
          <Text style={[styles.customerName, { color: colors.text }]}>
            {order.customerName}
          </Text>
        </View>
        
        <View style={styles.bottomRow}>
          <Text style={[styles.price, { color: colors.text }]}>
            {formatPrice(order.price)}
          </Text>
          <Text style={[styles.date, { color: colors.textSecondary }]}>
            {formatDate(order.createdAt)}
          </Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  touchable: {
    marginBottom: 12,
  },
  card: {
    padding: 16,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderId: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  middleRow: {
    marginBottom: 12,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  date: {
    fontSize: 14,
  },
});
