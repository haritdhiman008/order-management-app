/**
 * Order routes — REST endpoints for order management.
 *
 * GET    /orders      → Returns all orders
 * GET    /orders/:id  → Returns a single order by ID
 * PATCH  /orders/:id  → Updates order status
 */

const express = require('express');
const router = express.Router();

module.exports = function createOrderRoutes(orders) {
  // GET /orders — Return all orders
  router.get('/', (req, res) => {
    res.json(orders);
  });

  // GET /orders/:id — Return a single order
  router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const order = orders.find((o) => o.id === id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  });

  // PATCH /orders/:id — Update order status
  router.patch('/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const { status } = req.body;

    const validStatuses = ['Pending', 'Processing', 'Delivered', 'Cancelled'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        error: 'Invalid status. Must be one of: Pending, Processing, Delivered, Cancelled',
      });
    }

    const orderIndex = orders.findIndex((o) => o.id === id);

    if (orderIndex === -1) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Last Write Wins — simply overwrite the status
    orders[orderIndex].status = status;

    res.json(orders[orderIndex]);
  });

  return router;
};
