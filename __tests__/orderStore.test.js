/**
 * Tests for the Order Store — state management and offline-first logic.
 *
 * Covers:
 * - Fetching orders (online and offline)
 * - Updating order status
 * - Sync queue management
 * - Store state transitions
 */

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  multiRemove: jest.fn(() => Promise.resolve()),
}));

// Mock the API
jest.mock('../src/api/ordersApi', () => ({
  fetchOrders: jest.fn(),
  fetchOrderById: jest.fn(),
  updateOrderStatus: jest.fn(),
}));

// Mock NetInfo
jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
  fetch: jest.fn(() => Promise.resolve({ isConnected: true })),
}));

import { useOrderStore } from '../src/store/orderStore';
import { useAppStore } from '../src/store/appStore';
import {
  fetchOrders as apiFetchOrders,
  updateOrderStatus as apiUpdateOrderStatus,
} from '../src/api/ordersApi';

const mockOrders = [
  {
    id: 1,
    customerName: 'Test User',
    phone: '+1234567890',
    address: '123 Test St',
    items: [{ name: 'Item 1', quantity: 1, price: 10 }],
    price: 10,
    status: 'Pending',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 2,
    customerName: 'User Two',
    phone: '+0987654321',
    address: '456 Test Ave',
    items: [{ name: 'Item 2', quantity: 2, price: 20 }],
    price: 40,
    status: 'Processing',
    createdAt: '2026-01-02T00:00:00.000Z',
  },
];

describe('Order Store', () => {
  beforeEach(() => {
    // Reset stores to initial state
    useOrderStore.setState({
      orders: [],
      isLoading: false,
      error: null,
      syncQueue: [],
      isSyncing: false,
    });
    useAppStore.setState({ isOnline: true, isDarkMode: false });
    jest.clearAllMocks();
  });

  // ─── Fetch Orders ──────────────────────────────────────────

  describe('fetchOrders', () => {
    it('should fetch orders from API when online', async () => {
      apiFetchOrders.mockResolvedValue(mockOrders);
      useAppStore.setState({ isOnline: true });

      await useOrderStore.getState().fetchOrders();

      const state = useOrderStore.getState();
      expect(state.orders).toHaveLength(2);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });

    it('should set loading state during fetch', async () => {
      let resolvePromise;
      apiFetchOrders.mockReturnValue(
        new Promise((resolve) => {
          resolvePromise = resolve;
        }),
      );

      const fetchPromise = useOrderStore.getState().fetchOrders();

      // Check loading state is set
      expect(useOrderStore.getState().isLoading).toBe(true);

      resolvePromise(mockOrders);
      await fetchPromise;

      expect(useOrderStore.getState().isLoading).toBe(false);
    });

    it('should set error state when API fails and no cache', async () => {
      apiFetchOrders.mockRejectedValue(new Error('Network error'));
      useAppStore.setState({ isOnline: true });

      await useOrderStore.getState().fetchOrders();

      const state = useOrderStore.getState();
      expect(state.error).toBeTruthy();
      expect(state.orders).toHaveLength(0);
    });
  });

  // ─── Update Status ─────────────────────────────────────────

  describe('updateStatus', () => {
    it('should update order status locally (optimistic update)', async () => {
      useOrderStore.setState({ orders: mockOrders });
      apiUpdateOrderStatus.mockResolvedValue({ id: 1, status: 'Delivered' });
      useAppStore.setState({ isOnline: true });

      await useOrderStore.getState().updateStatus(1, 'Delivered');

      const updatedOrder = useOrderStore
        .getState()
        .orders.find((o) => o.id === 1);
      expect(updatedOrder.status).toBe('Delivered');
    });

    it('should add to sync queue when offline', async () => {
      useOrderStore.setState({ orders: mockOrders });
      useAppStore.setState({ isOnline: false });

      await useOrderStore.getState().updateStatus(1, 'Delivered');

      const state = useOrderStore.getState();
      expect(state.syncQueue).toHaveLength(1);
      expect(state.syncQueue[0].orderId).toBe(1);
      expect(state.syncQueue[0].newStatus).toBe('Delivered');
    });

    it('should add to sync queue when API fails', async () => {
      useOrderStore.setState({ orders: mockOrders });
      useAppStore.setState({ isOnline: true });
      apiUpdateOrderStatus.mockRejectedValue(new Error('Server error'));

      await useOrderStore.getState().updateStatus(1, 'Delivered');

      const state = useOrderStore.getState();
      expect(state.syncQueue).toHaveLength(1);
    });
  });

  // ─── Sync Queue ────────────────────────────────────────────

  describe('syncQueue', () => {
    it('should add items to sync queue', async () => {
      await useOrderStore.getState().addToSyncQueue(1, 'Delivered');

      const state = useOrderStore.getState();
      expect(state.syncQueue).toHaveLength(1);
      expect(state.syncQueue[0]).toMatchObject({
        orderId: 1,
        newStatus: 'Delivered',
        retryCount: 0,
      });
      expect(state.syncQueue[0].id).toBeTruthy();
      expect(state.syncQueue[0].timestamp).toBeTruthy();
    });

    it('should accumulate multiple queue items', async () => {
      await useOrderStore.getState().addToSyncQueue(1, 'Delivered');
      await useOrderStore.getState().addToSyncQueue(2, 'Cancelled');

      expect(useOrderStore.getState().syncQueue).toHaveLength(2);
    });

    it('should process queue successfully', async () => {
      useOrderStore.setState({
        syncQueue: [
          {
            id: 'q1',
            orderId: 1,
            newStatus: 'Delivered',
            timestamp: 1000,
            retryCount: 0,
          },
        ],
      });
      apiUpdateOrderStatus.mockResolvedValue({ id: 1, status: 'Delivered' });

      await useOrderStore.getState().processSyncQueue();

      const state = useOrderStore.getState();
      expect(state.syncQueue).toHaveLength(0);
      expect(state.isSyncing).toBe(false);
    });

    it('should not process empty queue', async () => {
      useOrderStore.setState({ syncQueue: [] });

      await useOrderStore.getState().processSyncQueue();

      expect(apiUpdateOrderStatus).not.toHaveBeenCalled();
    });

    it('should keep failed items in queue with incremented retry count', async () => {
      useOrderStore.setState({
        syncQueue: [
          {
            id: 'q1',
            orderId: 1,
            newStatus: 'Delivered',
            timestamp: 1000,
            retryCount: 0,
          },
        ],
      });
      apiUpdateOrderStatus.mockRejectedValue(new Error('Network error'));

      await useOrderStore.getState().processSyncQueue();

      const state = useOrderStore.getState();
      expect(state.syncQueue).toHaveLength(1);
      expect(state.syncQueue[0].retryCount).toBe(1);
    });

    it('should drop items that exceed max retries', async () => {
      useOrderStore.setState({
        syncQueue: [
          {
            id: 'q1',
            orderId: 1,
            newStatus: 'Delivered',
            timestamp: 1000,
            retryCount: 3, // Already at max
          },
        ],
      });
      apiUpdateOrderStatus.mockRejectedValue(new Error('Network error'));

      await useOrderStore.getState().processSyncQueue();

      const state = useOrderStore.getState();
      expect(state.syncQueue).toHaveLength(0); // Dropped
    });
  });

  // ─── getOrderById ──────────────────────────────────────────

  describe('getOrderById', () => {
    it('should return order by ID', () => {
      useOrderStore.setState({ orders: mockOrders });
      const order = useOrderStore.getState().getOrderById(1);
      expect(order).toBeTruthy();
      expect(order.customerName).toBe('Test User');
    });

    it('should return null for non-existent order', () => {
      useOrderStore.setState({ orders: mockOrders });
      const order = useOrderStore.getState().getOrderById(999);
      expect(order).toBeNull();
    });
  });

  // ─── clearStore ────────────────────────────────────────────

  describe('clearStore', () => {
    it('should reset all state', () => {
      useOrderStore.setState({
        orders: mockOrders,
        syncQueue: [{ id: 'q1' }],
        error: 'some error',
        isLoading: true,
      });

      useOrderStore.getState().clearStore();

      const state = useOrderStore.getState();
      expect(state.orders).toHaveLength(0);
      expect(state.syncQueue).toHaveLength(0);
      expect(state.error).toBeNull();
      expect(state.isLoading).toBe(false);
    });
  });
});
