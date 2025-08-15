const express = require('express');
const {
  createOrder,
  getOrders,
  getFreelancerOrders,
  updateOrderStatus,
  getOrderById
} = require('../controllers/orderController');
const { authenticate, authorize } = require('../middlewares/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Client routes
router.post('/', authorize('client'), createOrder);

// Routes for both client and freelancer
router.get('/', getOrders);
router.get('/:id', getOrderById);

// Freelancer specific routes
router.get('/freelancer/orders', authorize('freelancer'), getFreelancerOrders);
router.patch('/:id/status', authorize('freelancer'), updateOrderStatus);

module.exports = router;
