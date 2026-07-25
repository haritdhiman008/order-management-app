/**
 * API Service — Axios instance and order API calls.
 *
 * Base URL is configurable for different environments:
 * - Android emulator: http://10.0.2.2:3001
 * - iOS simulator:    http://localhost:3001
 * - Physical device:  http://<your-local-ip>:3001
 */

import axios from 'axios';
import { Platform } from 'react-native';

// Use 10.0.2.2 for Android emulator, localhost for iOS/web
const BASE_URL = Platform.select({
  android: 'http://10.0.2.2:3001',
  ios: 'http://localhost:3001',
  default: 'http://localhost:3001',
});

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // 10 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Fetch all orders from the API.
 * @returns {Promise<Array>} Array of order objects
 */
export async function fetchOrders() {
  const response = await api.get('/orders');
  return response.data;
}

/**
 * Fetch a single order by ID.
 * @param {number} id - Order ID
 * @returns {Promise<Object>} Order object
 */
export async function fetchOrderById(id) {
  const response = await api.get(`/orders/${id}`);
  return response.data;
}

/**
 * Update an order's status.
 * @param {number} id - Order ID
 * @param {string} status - New status (Pending, Processing, Delivered, Cancelled)
 * @returns {Promise<Object>} Updated order object
 */
export async function updateOrderStatus(id, status) {
  const response = await api.patch(`/orders/${id}`, { status });
  return response.data;
}

export default api;
