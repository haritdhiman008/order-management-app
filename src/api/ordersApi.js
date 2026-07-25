/**
 * API Service — Axios instance and order API calls.
 *
 * Base URL configuration:
 * - Production/Submission: Uses the deployed Render backend URL
 * - Local development:     Uncomment the Platform.select block below
 *                          and comment out the production URL
 */

import axios from 'axios';
// import { Platform } from 'react-native';

// ── Production URL (Render deployment) ──────────────────────
const BASE_URL = 'https://order-management-app-vda9.onrender.com';

// ── Local Development URL (uncomment for local backend) ─────
// const BASE_URL = Platform.select({
//   android: 'http://10.0.2.2:3001',
//   ios: 'http://localhost:3001',
//   default: 'http://localhost:3001',
// });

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
