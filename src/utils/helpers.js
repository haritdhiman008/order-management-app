/**
 * Utility helpers for date formatting, price formatting, and ID generation.
 */

/**
 * Formats an ISO date string into a human-readable format.
 * Example: "2026-07-20T14:30:00.000Z" → "Jul 20, 2026"
 */
export function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Formats an ISO date string with time.
 * Example: "2026-07-20T14:30:00.000Z" → "Jul 20, 2026 at 2:30 PM"
 */
export function formatDateTime(isoString) {
  const date = new Date(isoString);
  const dateStr = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timeStr = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${dateStr} at ${timeStr}`;
}

/**
 * Formats a number as USD currency.
 * Example: 105.97 → "$105.97"
 */
export function formatPrice(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

/**
 * Generates a simple unique ID for sync queue items.
 * Uses timestamp + random suffix for uniqueness.
 */
export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Formats an order ID for display.
 * Example: 1 → "#ORD-001"
 */
export function formatOrderId(id) {
  return `#ORD-${String(id).padStart(3, '0')}`;
}
