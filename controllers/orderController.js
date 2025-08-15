const { PrismaClient } = require('@prisma/client');
const { orderSchema, orderStatusSchema } = require('../utils/validation');
const { asyncHandler } = require('../middlewares/errorHandler');

const prisma = new PrismaClient();

const createOrder = asyncHandler(async (req, res) => {
  const validatedData = orderSchema.parse(req.body);
  const { serviceId } = validatedData;

  const service = await prisma.service.findUnique({
    where: { id: serviceId },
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

  if (!service) {
    return res.status(404).json({
      success: false,
      message: 'Service not found'
    });
  }

  if (service.freelancerId === req.user.id) {
    return res.status(400).json({
      success: false,
      message: 'You cannot order your own service'
    });
  }

  const order = await prisma.order.create({
    data: {
      clientId: req.user.id,
      serviceId
    },
    include: {
      client: {
        select: {
          id: true,
          name: true,
          email: true
        }
      },
      service: {
        include: {
          freelancer: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      }
    }
  });

  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: { order }
  });
});

const getOrders = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const userRole = req.user.role;

  let orders;

  if (userRole === 'client') {
    orders = await prisma.order.findMany({
      where: { clientId: userId },
      include: {
        service: {
          include: {
            freelancer: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        },
        review: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  } else if (userRole === 'freelancer') {
    orders = await prisma.order.findMany({
      where: {
        service: {
          freelancerId: userId
        }
      },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        service: {
          select: {
            id: true,
            title: true,
            description: true,
            price: true
          }
        },
        review: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  res.json({
    success: true,
    data: { orders }
  });
});

const getFreelancerOrders = asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: {
      service: {
        freelancerId: req.user.id
      }
    },
    include: {
      client: {
        select: {
          id: true,
          name: true,
          email: true
        }
      },
      service: {
        select: {
          id: true,
          title: true,
          description: true,
          price: true
        }
      },
      review: true
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  res.json({
    success: true,
    data: { orders }
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const validatedData = orderStatusSchema.parse(req.body);
  const { status } = validatedData;

  const existingOrder = await prisma.order.findUnique({
    where: { id },
    include: {
      service: {
        select: {
          freelancerId: true
        }
      }
    }
  });

  if (!existingOrder) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    });
  }

  if (existingOrder.service.freelancerId !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only update orders for your own services'
    });
  }

  const currentStatus = existingOrder.status;
  const validTransitions = {
    pending: ['in_progress'],
    in_progress: ['completed'],
    completed: []
  };

  if (!validTransitions[currentStatus].includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Cannot change order status from ${currentStatus} to ${status}`
    });
  }

  const order = await prisma.order.update({
    where: { id },
    data: { status },
    include: {
      client: {
        select: {
          id: true,
          name: true,
          email: true
        }
      },
      service: {
        include: {
          freelancer: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      }
    }
  });

  res.json({
    success: true,
    message: 'Order status updated successfully',
    data: { order }
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      client: {
        select: {
          id: true,
          name: true,
          email: true
        }
      },
      service: {
        include: {
          freelancer: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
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

  const isAuthorized = 
    (userRole === 'client' && order.clientId === userId) ||
    (userRole === 'freelancer' && order.service.freelancerId === userId);

  if (!isAuthorized) {
    return res.status(403).json({
      success: false,
      message: 'You are not authorized to view this order'
    });
  }

  res.json({
    success: true,
    data: { order }
  });
});

module.exports = {
  createOrder,
  getOrders,
  getFreelancerOrders,
  updateOrderStatus,
  getOrderById
};
