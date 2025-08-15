const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const { generateToken } = require('../utils/jwt');
const { registerSchema, loginSchema } = require('../utils/validation');
const { asyncHandler } = require('../middlewares/errorHandler');

const prisma = new PrismaClient();

// Register new user
const register = asyncHandler(async (req, res) => {
  const validatedData = registerSchema.parse(req.body);
  const { name, email, password, role } = validatedData;

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: 'User with this email already exists'
    });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create user
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true
    }
  });

  // Generate JWT token
  const token = generateToken({ userId: user.id, role: user.role });

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user,
      token
    }
  });
});

// Login user
const login = asyncHandler(async (req, res) => {
  const validatedData = loginSchema.parse(req.body);
  const { email, password } = validatedData;

  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password'
    });
  }

  // Check password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password'
    });
  }

  // Generate JWT token
  const token = generateToken({ userId: user.id, role: user.role });

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    }
  });
});

// Get current user profile
const getProfile = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      services: req.user.role === 'freelancer' ? {
        select: {
          id: true,
          title: true,
          price: true,
          createdAt: true
        }
      } : false,
      orders: {
        select: {
          id: true,
          status: true,
          createdAt: true,
          service: {
            select: {
              id: true,
              title: true,
              price: true
            }
          }
        }
      }
    }
  });

  res.json({
    success: true,
    data: { user }
  });
});

module.exports = {
  register,
  login,
  getProfile
};
