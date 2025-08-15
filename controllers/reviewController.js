const { PrismaClient } = require('@prisma/client');
const { reviewSchema } = require('../utils/validation');
const { asyncHandler } = require('../middlewares/errorHandler');

const prisma = new PrismaClient();

const createReview = asyncHandler(async (req, res) => {
  const validatedData = reviewSchema.parse(req.body);
  const { rating, comment, orderId } = validatedData;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      service: {
        select: {
          id: true,
          title: true
        }
      },
      review: true
    }
  });

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    });
  }

  if (order.clientId !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only review your own orders'
    });
  }

  if (order.status !== 'completed') {
    return res.status(400).json({
      success: false,
      message: 'You can only review completed orders'
    });
  }

  if (order.review) {
    return res.status(409).json({
      success: false,
      message: 'Review already exists for this order'
    });
  }

  const review = await prisma.review.create({
    data: {
      rating,
      comment,
      serviceId: order.service.id,
      clientId: req.user.id,
      orderId
    },
    include: {
      client: {
        select: {
          id: true,
          name: true
        }
      },
      service: {
        select: {
          id: true,
          title: true
        }
      }
    }
  });

  res.status(201).json({
    success: true,
    message: 'Review created successfully',
    data: { review }
  });
});

const getServiceReviews = asyncHandler(async (req, res) => {
  const { id } = req.params; 

  const service = await prisma.service.findUnique({
    where: { id },
    select: { id: true, title: true }
  });

  if (!service) {
    return res.status(404).json({
      success: false,
      message: 'Service not found'
    });
  }

  const reviews = await prisma.review.findMany({
    where: { serviceId: id },
    include: {
      client: {
        select: {
          id: true,
          name: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  const avgRating = await prisma.review.aggregate({
    where: { serviceId: id },
    _avg: { rating: true },
    _count: { rating: true }
  });

  res.json({
    success: true,
    data: {
      service,
      reviews,
      statistics: {
        averageRating: avgRating._avg.rating || 0,
        totalReviews: avgRating._count.rating
      }
    }
  });
});

const getMyReviews = asyncHandler(async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: { clientId: req.user.id },
    include: {
      service: {
        select: {
          id: true,
          title: true,
          freelancer: {
            select: {
              id: true,
              name: true
            }
          }
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  res.json({
    success: true,
    data: { reviews }
  });
});

const updateReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const validatedData = reviewSchema.partial().parse(req.body);

  const { orderId, ...updateData } = validatedData;

  const existingReview = await prisma.review.findUnique({
    where: { id }
  });

  if (!existingReview) {
    return res.status(404).json({
      success: false,
      message: 'Review not found'
    });
  }

  if (existingReview.clientId !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only update your own reviews'
    });
  }

  const review = await prisma.review.update({
    where: { id },
    data: updateData,
    include: {
      client: {
        select: {
          id: true,
          name: true
        }
      },
      service: {
        select: {
          id: true,
          title: true
        }
      }
    }
  });

  res.json({
    success: true,
    message: 'Review updated successfully',
    data: { review }
  });
});

const deleteReview = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const existingReview = await prisma.review.findUnique({
    where: { id }
  });

  if (!existingReview) {
    return res.status(404).json({
      success: false,
      message: 'Review not found'
    });
  }

  if (existingReview.clientId !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only delete your own reviews'
    });
  }

  await prisma.review.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'Review deleted successfully'
  });
});

module.exports = {
  createReview,
  getServiceReviews,
  getMyReviews,
  updateReview,
  deleteReview
};
