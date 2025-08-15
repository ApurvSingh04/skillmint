const express = require('express');
const {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService
} = require('../controllers/serviceController');
const { authenticate, authorize } = require('../middlewares/auth');

const router = express.Router();

// Public routes
router.get('/', getServices);
router.get('/:id', getServiceById);

// Protected routes - freelancer only
router.post('/', authenticate, authorize('freelancer'), createService);
router.patch('/:id', authenticate, authorize('freelancer'), updateService);
router.delete('/:id', authenticate, authorize('freelancer'), deleteService);

module.exports = router;
