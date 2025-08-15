const express = require('express');
const {
  createReview,
  getServiceReviews,
  getMyReviews,
  updateReview,
  deleteReview
} = require('../controllers/reviewController');
const { authenticate, authorize } = require('../middlewares/auth');

const router = express.Router();

// Public routes
router.get('/services/:id/reviews', getServiceReviews);

// Protected routes - client only
router.post('/', authenticate, authorize('client'), createReview);
router.get('/my-reviews', authenticate, authorize('client'), getMyReviews);
router.patch('/:id', authenticate, authorize('client'), updateReview);
router.delete('/:id', authenticate, authorize('client'), deleteReview);

module.exports = router;
