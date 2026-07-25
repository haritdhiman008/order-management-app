/**
 * Screen 3 — Update Order Status
 *
 * Allows the user to select a new status for an order.
 * Implements offline-first: updates local storage immediately,
 * syncs to API if online, or queues for sync if offline.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useOrderStore } from '../store/orderStore';
import { useAppStore } from '../store/appStore';
import { useTheme } from '../hooks/useTheme';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { ORDER_STATUSES, STATUS_CONFIG } from '../constants/statusConfig';
import { formatOrderId } from '../utils/helpers';

export function UpdateStatusScreen({ route, navigation }) {
  const { orderId, currentStatus } = route.params;
  const { colors } = useTheme();
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const [isUpdating, setIsUpdating] = useState(false);

  const updateStatus = useOrderStore((state) => state.updateStatus);
  const isOnline = useAppStore((state) => state.isOnline);

  const handleUpdate = async () => {
    if (selectedStatus === currentStatus) {
      navigation.goBack();
      return;
    }

    setIsUpdating(true);

    try {
      await updateStatus(orderId, selectedStatus);

      Alert.alert(
        'Status Updated',
        isOnline
          ? `Order ${formatOrderId(orderId)} status changed to ${selectedStatus}.`
          : `Order ${formatOrderId(orderId)} status changed to ${selectedStatus}.\n\nYou are offline — this update will sync when you reconnect.`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ],
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to update status. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Current Status Display */}
      <Card style={styles.currentStatusCard}>
        <Text style={[styles.orderIdText, { color: colors.primary }]}>
          {formatOrderId(orderId)}
        </Text>
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Current Status
        </Text>
        <Badge status={currentStatus} size="large" />
      </Card>

      {/* Status Options */}
      <Text style={[styles.selectLabel, { color: colors.text }]}>
        Select New Status
      </Text>

      {ORDER_STATUSES.map((status) => {
        const config = STATUS_CONFIG[status];
        const isSelected = selectedStatus === status;
        const isCurrent = currentStatus === status;

        return (
          <TouchableOpacity
            key={status}
            activeOpacity={0.7}
            onPress={() => setSelectedStatus(status)}
            style={[
              styles.statusOption,
              {
                backgroundColor: isSelected
                  ? colors[config.bgColorKey]
                  : colors.surface,
                borderColor: isSelected
                  ? colors[config.colorKey]
                  : colors.border,
              },
            ]}
          >
            <View style={styles.statusLeft}>
              <MaterialCommunityIcons
                name={config.icon}
                size={24}
                color={colors[config.colorKey]}
              />
              <Text
                style={[
                  styles.statusText,
                  {
                    color: isSelected
                      ? colors[config.colorKey]
                      : colors.text,
                    fontWeight: isSelected ? '600' : '400',
                  },
                ]}
              >
                {config.label}
              </Text>
              {isCurrent && (
                <Text style={[styles.currentBadge, { color: colors.textTertiary }]}>
                  (current)
                </Text>
              )}
            </View>

            {isSelected && (
              <MaterialCommunityIcons
                name="check-circle"
                size={24}
                color={colors[config.colorKey]}
              />
            )}
          </TouchableOpacity>
        );
      })}

      {/* Offline Warning */}
      {!isOnline && (
        <View style={[styles.offlineNote, { backgroundColor: colors.pendingBg }]}>
          <MaterialCommunityIcons
            name="wifi-off"
            size={16}
            color={colors.pending}
          />
          <Text style={[styles.offlineNoteText, { color: colors.pending }]}>
            You are offline. This update will sync when you reconnect.
          </Text>
        </View>
      )}

      {/* Confirm Button */}
      <TouchableOpacity
        style={[
          styles.confirmButton,
          { backgroundColor: colors.primary },
          isUpdating && styles.confirmButtonDisabled,
        ]}
        activeOpacity={0.8}
        onPress={handleUpdate}
        disabled={isUpdating}
      >
        <MaterialCommunityIcons
          name={isUpdating ? 'loading' : 'check'}
          size={20}
          color="#FFFFFF"
        />
        <Text style={styles.confirmButtonText}>
          {isUpdating ? 'Updating...' : 'Confirm Update'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  currentStatusCard: {
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 20,
  },
  orderIdText: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    marginBottom: 8,
  },
  selectLabel: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    marginBottom: 10,
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusText: {
    fontSize: 16,
  },
  currentBadge: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  offlineNote: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    gap: 8,
  },
  offlineNoteText: {
    fontSize: 13,
    flex: 1,
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 'auto',
    marginBottom: 16,
  },
  confirmButtonDisabled: {
    opacity: 0.7,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
