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

router.use(authenticate);

router.post('/', authorize('client'), createOrder);

router.get('/', getOrders);
router.get('/:id', getOrderById);

router.get('/freelancer/orders', authorize('freelancer'), getFreelancerOrders);
router.patch('/:id/status', authorize('freelancer'), updateOrderStatus);

module.exports = router;
