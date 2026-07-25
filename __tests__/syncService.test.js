/**
 * Tests for the Sync Service — queue processing and Last Write Wins logic.
 *
 * Covers:
 * - Queue deduplication (Last Write Wins)
 * - Queue processing with success/failure callbacks
 * - Handling API failures during sync
 * - Empty queue handling
 */

import { deduplicateQueue, processQueue } from '../src/services/syncService';

// Mock the API module
jest.mock('../src/api/ordersApi', () => ({
  updateOrderStatus: jest.fn(),
}));

const { updateOrderStatus } = require('../src/api/ordersApi');

describe('Sync Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ─── Deduplication (Last Write Wins) ────────────────────────

  describe('deduplicateQueue', () => {
    it('should return empty array for empty queue', () => {
      expect(deduplicateQueue([])).toEqual([]);
    });

    it('should keep single item unchanged', () => {
      const queue = [
        { id: '1', orderId: 5, newStatus: 'Delivered', timestamp: 1000, retryCount: 0 },
      ];
      const result = deduplicateQueue(queue);
      expect(result).toHaveLength(1);
      expect(result[0].orderId).toBe(5);
    });

    it('should keep only the latest update per order (Last Write Wins)', () => {
      const queue = [
        { id: '1', orderId: 5, newStatus: 'Processing', timestamp: 1000, retryCount: 0 },
        { id: '2', orderId: 5, newStatus: 'Delivered', timestamp: 2000, retryCount: 0 },
        { id: '3', orderId: 5, newStatus: 'Cancelled', timestamp: 3000, retryCount: 0 },
      ];
      const result = deduplicateQueue(queue);
      expect(result).toHaveLength(1);
      expect(result[0].newStatus).toBe('Cancelled');
      expect(result[0].timestamp).toBe(3000);
    });

    it('should deduplicate multiple orders independently', () => {
      const queue = [
        { id: '1', orderId: 1, newStatus: 'Processing', timestamp: 1000, retryCount: 0 },
        { id: '2', orderId: 2, newStatus: 'Delivered', timestamp: 1500, retryCount: 0 },
        { id: '3', orderId: 1, newStatus: 'Delivered', timestamp: 2000, retryCount: 0 },
        { id: '4', orderId: 2, newStatus: 'Cancelled', timestamp: 2500, retryCount: 0 },
      ];
      const result = deduplicateQueue(queue);
      expect(result).toHaveLength(2);

      const order1 = result.find((item) => item.orderId === 1);
      const order2 = result.find((item) => item.orderId === 2);
      expect(order1.newStatus).toBe('Delivered');
      expect(order2.newStatus).toBe('Cancelled');
    });

    it('should keep items for different orders without deduplication', () => {
      const queue = [
        { id: '1', orderId: 1, newStatus: 'Delivered', timestamp: 1000, retryCount: 0 },
        { id: '2', orderId: 2, newStatus: 'Processing', timestamp: 1000, retryCount: 0 },
        { id: '3', orderId: 3, newStatus: 'Cancelled', timestamp: 1000, retryCount: 0 },
      ];
      const result = deduplicateQueue(queue);
      expect(result).toHaveLength(3);
    });
  });

  // ─── Queue Processing ──────────────────────────────────────

  describe('processQueue', () => {
    it('should return empty arrays for empty queue', async () => {
      const result = await processQueue([], null, null);
      expect(result.synced).toEqual([]);
      expect(result.failed).toEqual([]);
    });

    it('should sync all items when API succeeds', async () => {
      updateOrderStatus.mockResolvedValue({ id: 1, status: 'Delivered' });

      const queue = [
        { id: '1', orderId: 1, newStatus: 'Delivered', timestamp: 1000, retryCount: 0 },
        { id: '2', orderId: 2, newStatus: 'Processing', timestamp: 2000, retryCount: 0 },
      ];

      const onSuccess = jest.fn();
      const result = await processQueue(queue, onSuccess, null);

      expect(result.synced).toHaveLength(2);
      expect(result.failed).toHaveLength(0);
      expect(onSuccess).toHaveBeenCalledTimes(2);
      expect(updateOrderStatus).toHaveBeenCalledWith(1, 'Delivered');
      expect(updateOrderStatus).toHaveBeenCalledWith(2, 'Processing');
    });

    it('should handle API failures', async () => {
      updateOrderStatus.mockRejectedValue(new Error('Network error'));

      const queue = [
        { id: '1', orderId: 1, newStatus: 'Delivered', timestamp: 1000, retryCount: 0 },
      ];

      const onFailure = jest.fn();
      const result = await processQueue(queue, null, onFailure);

      expect(result.synced).toHaveLength(0);
      expect(result.failed).toHaveLength(1);
      expect(onFailure).toHaveBeenCalledTimes(1);
    });

    it('should handle mixed success and failure', async () => {
      updateOrderStatus
        .mockResolvedValueOnce({ id: 1, status: 'Delivered' })
        .mockRejectedValueOnce(new Error('Network error'));

      const queue = [
        { id: '1', orderId: 1, newStatus: 'Delivered', timestamp: 1000, retryCount: 0 },
        { id: '2', orderId: 2, newStatus: 'Processing', timestamp: 2000, retryCount: 0 },
      ];

      const result = await processQueue(queue, null, null);

      expect(result.synced).toHaveLength(1);
      expect(result.failed).toHaveLength(1);
      expect(result.synced).toContain('1');
      expect(result.failed).toContain('2');
    });

    it('should deduplicate before processing', async () => {
      updateOrderStatus.mockResolvedValue({ id: 1, status: 'Cancelled' });

      const queue = [
        { id: '1', orderId: 1, newStatus: 'Processing', timestamp: 1000, retryCount: 0 },
        { id: '2', orderId: 1, newStatus: 'Cancelled', timestamp: 2000, retryCount: 0 },
      ];

      await processQueue(queue, null, null);

      // Should only call API once (deduplicated)
      expect(updateOrderStatus).toHaveBeenCalledTimes(1);
      expect(updateOrderStatus).toHaveBeenCalledWith(1, 'Cancelled');
    });
  });
});
