/**
 * Screen 1 — Orders List
 *
 * Displays all orders with search, status filtering, pull-to-refresh,
 * and skeleton loading. Handles empty, error, and loading states.
 */

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useOrderStore } from '../store/orderStore';
import { useAppStore } from '../store/appStore';
import { useTheme } from '../hooks/useTheme';
import { OrderCard } from '../components/OrderCard';
import { SearchBar } from '../components/SearchBar';
import { FilterTabs } from '../components/FilterTabs';
import { SkeletonList } from '../components/SkeletonCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { OfflineBanner } from '../components/OfflineBanner';
import { SyncBanner } from '../components/SyncBanner';

export function OrdersListScreen({ navigation }) {
  const { colors, isDarkMode } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const orders = useOrderStore((state) => state.orders);
  const isLoading = useOrderStore((state) => state.isLoading);
  const error = useOrderStore((state) => state.error);
  const fetchOrders = useOrderStore((state) => state.fetchOrders);
  const isSyncing = useOrderStore((state) => state.isSyncing);
  const syncQueue = useOrderStore((state) => state.syncQueue);
  const isOnline = useAppStore((state) => state.isOnline);

  // Fetch orders on mount
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Reload orders when coming back online
  useEffect(() => {
    if (isOnline) {
      fetchOrders();
    }
  }, [isOnline, fetchOrders]);

  // Pull to refresh
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  }, [fetchOrders]);

  // Filter and search orders
  const filteredOrders = useMemo(() => {
    let result = orders;

    // Apply status filter
    if (activeFilter !== 'All') {
      result = result.filter((order) => order.status === activeFilter);
    }

    // Apply search (searches customer name and order ID)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (order) =>
          order.customerName.toLowerCase().includes(query) ||
          String(order.id).includes(query),
      );
    }

    return result;
  }, [orders, activeFilter, searchQuery]);

  const handleOrderPress = useCallback(
    (order) => {
      navigation.navigate('OrderDetails', { orderId: order.id });
    },
    [navigation],
  );

  const renderOrder = useCallback(
    ({ item }) => <OrderCard order={item} onPress={() => handleOrderPress(item)} />,
    [handleOrderPress],
  );

  const keyExtractor = useCallback((item) => String(item.id), []);

  // ─── Render ──────────────────────────────────────────────────

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.surface}
      />

      {/* Connectivity Banners */}
      <OfflineBanner visible={!isOnline} />
      <SyncBanner visible={isSyncing} />

      {/* Search and Filters */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search orders..."
        />
        <FilterTabs activeFilter={activeFilter} onFilterChange={setActiveFilter} />
      </View>

      {/* Content */}
      {isLoading && orders.length === 0 ? (
        <SkeletonList />
      ) : error && orders.length === 0 ? (
        <ErrorState message={error} onRetry={fetchOrders} />
      ) : (
        <FlatList
          data={filteredOrders}
          renderItem={renderOrder}
          keyExtractor={keyExtractor}
          contentContainerStyle={[
            styles.list,
            filteredOrders.length === 0 && styles.emptyList,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="package-variant"
              title="No Orders Found"
              message={
                searchQuery || activeFilter !== 'All'
                  ? 'Try adjusting your search or filters.'
                  : 'No orders available yet.'
              }
            />
          }
        />
      )}

      {/* Offline queue indicator */}
      {syncQueue.length > 0 && !isSyncing && (
        <View style={[styles.queueBadge, { backgroundColor: colors.pending }]}>
          <View style={styles.queueBadgeInner}>
            <MaterialCommunityIcons name="cloud-upload-outline" size={14} color="#FFF" />
            <Text style={styles.queueText}>
              {syncQueue.length} pending sync
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  list: {
    padding: 16,
    paddingTop: 8,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  queueBadge: {
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  queueBadgeInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  queueText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
