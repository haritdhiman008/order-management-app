/**
 * Screen 2 — Order Details
 *
 * Displays complete order information including customer details,
 * ordered items, pricing, and current status.
 * Includes an "Update Status" button to navigate to Screen 3.
 */

import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useOrderStore } from '../store/orderStore';
import { useTheme } from '../hooks/useTheme';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { OrderItemRow } from '../components/OrderItemRow';
import { formatDateTime, formatPrice, formatOrderId } from '../utils/helpers';

export function OrderDetailsScreen({ route, navigation }) {
  const { orderId } = route.params;
  const { colors } = useTheme();

  const order = useOrderStore((state) =>
    state.orders.find((o) => o.id === orderId),
  );

  // Calculate items subtotal for verification display
  const itemsTotal = useMemo(() => {
    if (!order) return 0;
    return order.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
  }, [order]);

  if (!order) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <MaterialCommunityIcons
          name="alert-circle-outline"
          size={64}
          color={colors.textTertiary}
        />
        <Text style={[styles.notFoundText, { color: colors.textSecondary }]}>
          Order not found
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Order ID & Status */}
      <Card style={styles.section}>
        <View style={styles.headerRow}>
          <Text style={[styles.orderId, { color: colors.primary }]}>
            {formatOrderId(order.id)}
          </Text>
          <Badge status={order.status} size="large" />
        </View>
        <Text style={[styles.dateText, { color: colors.textSecondary }]}>
          {formatDateTime(order.createdAt)}
        </Text>
      </Card>

      {/* Customer Information */}
      <Card style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Customer Information
        </Text>

        <View style={styles.infoRow}>
          <MaterialCommunityIcons
            name="account-outline"
            size={20}
            color={colors.textSecondary}
          />
          <Text style={[styles.infoText, { color: colors.text }]}>
            {order.customerName}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <MaterialCommunityIcons
            name="phone-outline"
            size={20}
            color={colors.textSecondary}
          />
          <Text style={[styles.infoText, { color: colors.text }]}>
            {order.phone}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <MaterialCommunityIcons
            name="map-marker-outline"
            size={20}
            color={colors.textSecondary}
          />
          <Text style={[styles.infoText, { color: colors.text }]}>
            {order.address}
          </Text>
        </View>
      </Card>

      {/* Ordered Items */}
      <Card style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Ordered Items
        </Text>

        {order.items.map((item, index) => (
          <OrderItemRow
            key={index}
            item={item}
            isLast={index === order.items.length - 1}
          />
        ))}

        {/* Total */}
        <View style={[styles.totalRow, { borderTopColor: colors.border }]}>
          <Text style={[styles.totalLabel, { color: colors.text }]}>Total</Text>
          <Text style={[styles.totalPrice, { color: colors.primary }]}>
            {formatPrice(order.price)}
          </Text>
        </View>
      </Card>

      {/* Update Status Button */}
      <TouchableOpacity
        style={[styles.updateButton, { backgroundColor: colors.primary }]}
        activeOpacity={0.8}
        onPress={() =>
          navigation.navigate('UpdateStatus', {
            orderId: order.id,
            currentStatus: order.status,
          })
        }
      >
        <MaterialCommunityIcons name="pencil-outline" size={20} color="#FFFFFF" />
        <Text style={styles.updateButtonText}>Update Status</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundText: {
    fontSize: 16,
    marginTop: 12,
  },
  section: {
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderId: {
    fontSize: 20,
    fontWeight: '700',
  },
  dateText: {
    fontSize: 13,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  infoText: {
    fontSize: 15,
    flex: 1,
    lineHeight: 22,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    marginTop: 4,
    borderTopWidth: 1,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: '700',
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  updateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
