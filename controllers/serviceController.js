const { PrismaClient } = require('@prisma/client');
const { serviceSchema, serviceUpdateSchema, paginationSchema } = require('../utils/validation');
const { asyncHandler } = require('../middlewares/errorHandler');

const prisma = new PrismaClient();

// Create a new service (freelancer only)
const createService = asyncHandler(async (req, res) => {
  const validatedData = serviceSchema.parse(req.body);
  const { title, description, price } = validatedData;

  const service = await prisma.service.create({
    data: {
      title,
      description,
      price,
      freelancerId: req.user.id
    },
    include: {
      freelancer: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  });

  res.status(201).json({
    success: true,
    message: 'Service created successfully',
    data: { service }
  });
});

// Get all services with pagination
const getServices = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = paginationSchema.parse(req.query);
  const skip = (page - 1) * limit;

  const [services, total] = await Promise.all([
    prisma.service.findMany({
      skip,
      take: limit,
      include: {
        freelancer: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        _count: {
          select: {
            orders: true,
            reviews: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    }),
    prisma.service.count()
  ]);

  // Calculate average ratings for each service
  const servicesWithRatings = await Promise.all(
    services.map(async (service) => {
      const avgRating = await prisma.review.aggregate({
        where: { serviceId: service.id },
        _avg: { rating: true }
      });

      return {
        ...service,
        averageRating: avgRating._avg.rating || 0,
        totalOrders: service._count.orders,
        totalReviews: service._count.reviews
      };
    })
  );

  res.json({
    success: true,
    data: {
      services: servicesWithRatings,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    }
  });
});

// Get service by ID
const getServiceById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const service = await prisma.service.findUnique({
    where: { id },
    include: {
      freelancer: {
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true
        }
      },
      reviews: {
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
      },
      _count: {
        select: {
          orders: true,
          reviews: true
        }
      }
    }
  });

  if (!service) {
    return res.status(404).json({
      success: false,
      message: 'Service not found'
    });
  }

  // Calculate average rating
  const avgRating = await prisma.review.aggregate({
    where: { serviceId: service.id },
    _avg: { rating: true }
  });

  res.json({
    success: true,
    data: {
      service: {
        ...service,
        averageRating: avgRating._avg.rating || 0,
        totalOrders: service._count.orders,
        totalReviews: service._count.reviews
      }
    }
  });
});

// Update service (freelancer only - own service)
const updateService = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const validatedData = serviceUpdateSchema.parse(req.body);

  // Check if service exists and belongs to the freelancer
  const existingService = await prisma.service.findUnique({
    where: { id }
  });

  if (!existingService) {
    return res.status(404).json({
      success: false,
      message: 'Service not found'
    });
  }

  if (existingService.freelancerId !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only update your own services'
    });
  }

  const service = await prisma.service.update({
    where: { id },
    data: validatedData,
    include: {
      freelancer: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  });

  res.json({
    success: true,
    message: 'Service updated successfully',
    data: { service }
  });
});

// Delete service (freelancer only - own service)
const deleteService = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Check if service exists and belongs to the freelancer
  const existingService = await prisma.service.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          orders: true
        }
      }
    }
  });

  if (!existingService) {
    return res.status(404).json({
      success: false,
      message: 'Service not found'
    });
  }

  if (existingService.freelancerId !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only delete your own services'
    });
  }

  // Check if service has active orders
  if (existingService._count.orders > 0) {
    return res.status(400).json({
      success: false,
      message: 'Cannot delete service with existing orders'
    });
  }

  await prisma.service.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'Service deleted successfully'
  });
});

module.exports = {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService
};
