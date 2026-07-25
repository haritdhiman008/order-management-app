/**
 * Tests for the Orders API Service.
 *
 * Covers:
 * - Successful API calls
 * - Error handling
 * - Request configuration
 */

import axios from 'axios';
import { fetchOrders, fetchOrderById, updateOrderStatus } from '../src/api/ordersApi';

// Mock axios
jest.mock('axios', () => {
  const mockAxios = {
    create: jest.fn(() => mockAxios),
    get: jest.fn(),
    patch: jest.fn(),
    defaults: { headers: { common: {} } },
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };
  return mockAxios;
});

describe('Orders API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ─── fetchOrders ───────────────────────────────────────────

  describe('fetchOrders', () => {
    it('should fetch all orders', async () => {
      const mockData = [
        { id: 1, customerName: 'Test', status: 'Pending' },
        { id: 2, customerName: 'User', status: 'Delivered' },
      ];
      axios.get.mockResolvedValue({ data: mockData });

      const result = await fetchOrders();

      expect(axios.get).toHaveBeenCalledWith('/orders');
      expect(result).toEqual(mockData);
      expect(result).toHaveLength(2);
    });

    it('should throw on network error', async () => {
      axios.get.mockRejectedValue(new Error('Network Error'));

      await expect(fetchOrders()).rejects.toThrow('Network Error');
    });
  });

  // ─── fetchOrderById ────────────────────────────────────────

  describe('fetchOrderById', () => {
    it('should fetch a single order by ID', async () => {
      const mockOrder = { id: 1, customerName: 'Test', status: 'Pending' };
      axios.get.mockResolvedValue({ data: mockOrder });

      const result = await fetchOrderById(1);

      expect(axios.get).toHaveBeenCalledWith('/orders/1');
      expect(result).toEqual(mockOrder);
    });

    it('should throw on 404', async () => {
      axios.get.mockRejectedValue({
        response: { status: 404, data: { error: 'Order not found' } },
      });

      await expect(fetchOrderById(999)).rejects.toBeTruthy();
    });
  });

  // ─── updateOrderStatus ─────────────────────────────────────

  describe('updateOrderStatus', () => {
    it('should update order status', async () => {
      const mockResponse = { id: 1, status: 'Delivered' };
      axios.patch.mockResolvedValue({ data: mockResponse });

      const result = await updateOrderStatus(1, 'Delivered');

      expect(axios.patch).toHaveBeenCalledWith('/orders/1', {
        status: 'Delivered',
      });
      expect(result.status).toBe('Delivered');
    });

    it('should throw on invalid status', async () => {
      axios.patch.mockRejectedValue({
        response: { status: 400, data: { error: 'Invalid status' } },
      });

      await expect(updateOrderStatus(1, 'InvalidStatus')).rejects.toBeTruthy();
    });

    it('should throw on network error', async () => {
      axios.patch.mockRejectedValue(new Error('timeout'));

      await expect(updateOrderStatus(1, 'Delivered')).rejects.toThrow('timeout');
    });
  });
});
