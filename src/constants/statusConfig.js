/**
 * Status configuration — maps each order status to a color key and icon.
 * Used by Badge, FilterTabs, and status display components.
 */

export const ORDER_STATUSES = ['Pending', 'Processing', 'Delivered', 'Cancelled'];

export const STATUS_CONFIG = {
  Pending: {
    label: 'Pending',
    colorKey: 'pending',
    bgColorKey: 'pendingBg',
    icon: 'clock-outline',
  },
  Processing: {
    label: 'Processing',
    colorKey: 'processing',
    bgColorKey: 'processingBg',
    icon: 'progress-clock',
  },
  Delivered: {
    label: 'Delivered',
    colorKey: 'delivered',
    bgColorKey: 'deliveredBg',
    icon: 'check-circle-outline',
  },
  Cancelled: {
    label: 'Cancelled',
    colorKey: 'cancelled',
    bgColorKey: 'cancelledBg',
    icon: 'close-circle-outline',
  },
};

// Filter options include 'All' plus the four statuses
export const FILTER_OPTIONS = ['All', ...ORDER_STATUSES];
