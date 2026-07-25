/**
 * Order Store — Manages orders, offline sync queue, and all order-related actions.
 *
 * This is the main store for the app. It handles:
 * - Fetching orders (from API or AsyncStorage when offline)
 * - Updating order status (optimistic local update + API sync or queue)
 * - Managing the sync queue for offline updates
 * - Processing the queue when connectivity is restored
 */

import { create } from 'zustand';
import { fetchOrders as apiFetchOrders, updateOrderStatus as apiUpdateOrderStatus } from '../api/ordersApi';
import { saveOrders, loadOrders, saveSyncQueue, loadSyncQueue } from '../services/storageService';
import { deduplicateQueue } from '../services/syncService';
import { generateId } from '../utils/helpers';
import { useAppStore } from './appStore';

export const useOrderStore = create((set, get) => ({
  // ─── State ────────────────────────────────────────────────────
  orders: [],
  isLoading: false,
  error: null,
  syncQueue: [],
  isSyncing: false,

  // ─── Actions ──────────────────────────────────────────────────

  /**
   * Fetch orders — tries API first, falls back to AsyncStorage.
   * Always saves fresh API data to local storage for offline use.
   */
  fetchOrders: async () => {
    set({ isLoading: true, error: null });

    try {
      const isOnline = useAppStore.getState().isOnline;

      if (isOnline) {
        // Online: fetch from API and cache locally
        const orders = await apiFetchOrders();
        await saveOrders(orders);
        set({ orders, isLoading: false });
      } else {
        // Offline: load from local storage
        const cachedOrders = await loadOrders();
        if (cachedOrders) {
          set({ orders: cachedOrders, isLoading: false });
        } else {
          set({
            orders: [],
            isLoading: false,
            error: 'No cached data available. Connect to the internet to load orders.',
          });
        }
      }
    } catch (error) {
      // API failed — try loading from cache
      const cachedOrders = await loadOrders();
      if (cachedOrders) {
        set({ orders: cachedOrders, isLoading: false });
      } else {
        set({
          orders: [],
          isLoading: false,
          error: 'Failed to load orders. Please try again.',
        });
      }
    }
  },

  /**
   * Get a single order by ID from the local store.
   */
  getOrderById: (id) => {
    return get().orders.find((order) => order.id === id) || null;
  },

  /**
   * Update order status — offline-first approach:
   * 1. Update local state immediately (optimistic update)
   * 2. Persist to AsyncStorage
   * 3. If online → sync to API
   * 4. If offline → add to sync queue
   */
  updateStatus: async (orderId, newStatus) => {
    const { orders } = get();

    // 1. Optimistic local update
    const updatedOrders = orders.map((order) =>
      order.id === orderId ? { ...order, status: newStatus } : order,
    );
    set({ orders: updatedOrders });

    // 2. Persist updated orders to AsyncStorage
    await saveOrders(updatedOrders);

    // 3. Check connectivity and sync or queue
    const isOnline = useAppStore.getState().isOnline;

    if (isOnline) {
      try {
        await apiUpdateOrderStatus(orderId, newStatus);
      } catch (error) {
        // API call failed — queue the update for retry
        get().addToSyncQueue(orderId, newStatus);
      }
    } else {
      // Offline — queue the update
      get().addToSyncQueue(orderId, newStatus);
    }
  },

  /**
   * Add a status update to the sync queue.
   * Queue is persisted to AsyncStorage so it survives app restarts.
   */
  addToSyncQueue: async (orderId, newStatus) => {
    const queueItem = {
      id: generateId(),
      orderId,
      newStatus,
      timestamp: Date.now(),
      retryCount: 0,
    };

    const updatedQueue = [...get().syncQueue, queueItem];
    set({ syncQueue: updatedQueue });
    await saveSyncQueue(updatedQueue);
  },

  /**
   * Process all pending sync queue items.
   * Uses Last Write Wins — deduplicates by orderId, keeping latest timestamp.
   * Called automatically when connectivity is restored.
   */
  processSyncQueue: async () => {
    const { syncQueue } = get();
    if (syncQueue.length === 0 || get().isSyncing) return;

    set({ isSyncing: true });

    // Deduplicate: only send the latest update per order (Last Write Wins)
    const deduplicated = deduplicateQueue(syncQueue);
    const remainingQueue = [];

    for (const item of deduplicated) {
      try {
        await apiUpdateOrderStatus(item.orderId, item.newStatus);
        // Success — this item is removed (not added to remainingQueue)
      } catch (error) {
        // Failed — keep in queue with incremented retry count
        if (item.retryCount < 3) {
          remainingQueue.push({ ...item, retryCount: item.retryCount + 1 });
        }
        // Items that exceed max retries (3) are dropped
      }
    }

    set({ syncQueue: remainingQueue, isSyncing: false });
    await saveSyncQueue(remainingQueue);
  },

  /**
   * Initialize sync queue from AsyncStorage on app start.
   */
  loadSyncQueue: async () => {
    const queue = await loadSyncQueue();
    set({ syncQueue: queue });
  },

  /**
   * Clear all store data (used by Logout).
   */
  clearStore: () => {
    set({ orders: [], syncQueue: [], isLoading: false, error: null, isSyncing: false });
  },
}));
