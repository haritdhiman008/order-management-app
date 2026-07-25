/**
 * Sync Service — Processes the offline sync queue.
 *
 * When the user updates an order status while offline, the update is queued.
 * This service processes the queue when connectivity is restored.
 *
 * Conflict Resolution: Last Write Wins (LWW)
 * - If multiple updates exist for the same order, only the latest is sent.
 * - The timestamp on each queue item determines which update wins.
 */

import { updateOrderStatus } from '../api/ordersApi';

/**
 * Deduplicate queue items using Last Write Wins.
 * For each orderId, keeps only the item with the latest timestamp.
 *
 * @param {Array} queue - Array of sync queue items
 * @returns {Array} Deduplicated queue
 */
export function deduplicateQueue(queue) {
  const latestByOrder = {};

  queue.forEach((item) => {
    const existing = latestByOrder[item.orderId];
    if (!existing || item.timestamp > existing.timestamp) {
      latestByOrder[item.orderId] = item;
    }
  });

  return Object.values(latestByOrder);
}

/**
 * Process all items in the sync queue.
 * Sends each update to the API, retries on failure.
 *
 * @param {Array} queue - Current sync queue
 * @param {Function} onSuccess - Called with item ID when sync succeeds
 * @param {Function} onFailure - Called with item ID and error on failure
 * @returns {Promise<{synced: Array, failed: Array}>} Results
 */
export async function processQueue(queue, onSuccess, onFailure) {
  // Deduplicate before processing — Last Write Wins
  const deduplicated = deduplicateQueue(queue);

  const synced = [];
  const failed = [];

  for (const item of deduplicated) {
    try {
      await updateOrderStatus(item.orderId, item.newStatus);
      synced.push(item.id);
      if (onSuccess) onSuccess(item.id);
    } catch (error) {
      failed.push(item.id);
      if (onFailure) onFailure(item.id, error);
    }
  }

  return { synced, failed };
}
