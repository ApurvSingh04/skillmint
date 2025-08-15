const { z } = require('zod');

// User registration validation
const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name must be less than 50 characters'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100, 'Password must be less than 100 characters'),
  role: z.enum(['client', 'freelancer'], 'Role must be either client or freelancer')
});

// User login validation
const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required')
});

// Service creation validation
const serviceSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title must be less than 100 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters').max(1000, 'Description must be less than 1000 characters'),
  price: z.number().positive('Price must be a positive number').max(10000, 'Price cannot exceed $10,000')
});

// Service update validation
const serviceUpdateSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title must be less than 100 characters').optional(),
  description: z.string().min(20, 'Description must be at least 20 characters').max(1000, 'Description must be less than 1000 characters').optional(),
  price: z.number().positive('Price must be a positive number').max(10000, 'Price cannot exceed $10,000').optional()
});

// Order creation validation
const orderSchema = z.object({
  serviceId: z.string().cuid('Invalid service ID format')
});

// Order status update validation
const orderStatusSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'completed'], 'Status must be pending, in_progress, or completed')
});

// Review creation validation
const reviewSchema = z.object({
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
  comment: z.string().max(500, 'Comment must be less than 500 characters').optional(),
  orderId: z.string().cuid('Invalid order ID format')
});

// Pagination validation
const paginationSchema = z.object({
  page: z.string().transform(val => parseInt(val)).refine(val => val > 0, 'Page must be a positive number').optional(),
  limit: z.string().transform(val => parseInt(val)).refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100').optional()
});

module.exports = {
  registerSchema,
  loginSchema,
  serviceSchema,
  serviceUpdateSchema,
  orderSchema,
  orderStatusSchema,
  reviewSchema,
  paginationSchema
};
