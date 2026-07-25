/**
 * Mock API Server for Order Management App.
 *
 * Endpoints:
 *   GET    /orders      — List all orders
 *   GET    /orders/:id  — Get order by ID
 *   PATCH  /orders/:id  — Update order status
 *
 * Run:
 *   npm start       (production)
 *   npm run dev     (auto-restart on file changes)
 */

const express = require('express');
const cors = require('cors');
const orders = require('./data/orders');
const createOrderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} | ${req.method} ${req.url}`);
  next();
});

// Routes
app.use('/orders', createOrderRoutes(orders));

// Health check
app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Order Management API',
    endpoints: {
      'GET /orders': 'List all orders',
      'GET /orders/:id': 'Get order by ID',
      'PATCH /orders/:id': 'Update order status',
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Order Management API running on http://localhost:${PORT}`);
  console.log(`📦 Loaded ${orders.length} orders\n`);
});
