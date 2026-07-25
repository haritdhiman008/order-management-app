/**
 * Storage Service — AsyncStorage wrapper for persisting orders and sync queue.
 *
 * Keys:
 *   @orders     — Cached order data
 *   @syncQueue  — Pending status updates to sync
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  ORDERS: '@orders',
  SYNC_QUEUE: '@syncQueue',
};

// ─── Orders ──────────────────────────────────────────────────────────

/**
 * Save orders array to local storage.
 */
export async function saveOrders(orders) {
  try {
    await AsyncStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
  } catch (error) {
    console.error('Failed to save orders:', error);
  }
}

/**
 * Load orders from local storage.
 * @returns {Promise<Array|null>} Orders array or null if not cached
 */
export async function loadOrders() {
  try {
    const data = await AsyncStorage.getItem(KEYS.ORDERS);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Failed to load orders:', error);
    return null;
  }
}

// ─── Sync Queue ──────────────────────────────────────────────────────

/**
 * Save the sync queue to local storage.
 */
export async function saveSyncQueue(queue) {
  try {
    await AsyncStorage.setItem(KEYS.SYNC_QUEUE, JSON.stringify(queue));
  } catch (error) {
    console.error('Failed to save sync queue:', error);
  }
}

/**
 * Load the sync queue from local storage.
 * @returns {Promise<Array>} Queue array (empty array if none)
 */
export async function loadSyncQueue() {
  try {
    const data = await AsyncStorage.getItem(KEYS.SYNC_QUEUE);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load sync queue:', error);
    return [];
  }
}

/**
 * Clear all app data from local storage (used by Logout).
 */
export async function clearAllData() {
  try {
    await AsyncStorage.multiRemove([KEYS.ORDERS, KEYS.SYNC_QUEUE]);
  } catch (error) {
    console.error('Failed to clear data:', error);
  }
}
