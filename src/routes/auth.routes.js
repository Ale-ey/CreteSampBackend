const express = require('express');
const bcrypt = require('bcryptjs');
const { generateTokens, verifyToken } = require('../utils/jwt.util');
const { authenticateToken } = require('../middleware/auth.middleware');
const Joi = require('joi');
const prisma = require('../config/database');

const router = express.Router();

// Base auth route - API information
router.get('/', (req, res) => {
  res.json({
    message: 'Authentication API',
    endpoints: {
      login: 'POST /api/v1/auth/login',
      register: 'POST /api/v1/auth/register',
      refresh: 'POST /api/v1/auth/refresh',
      logout: 'POST /api/v1/auth/logout',
      me: 'GET /api/v1/auth/me',
    },
  });
});

// Validation schemas
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  name: Joi.string().required(),
  phone: Joi.string().allow('', null).optional(),
  kundNummer: Joi.string().allow('', null).optional(),
});

/**
 * POST /api/v1/auth/login
 * Login endpoint for mobile users
 */
router.post('/login', async (req, res) => {
  try {
    // Validate request body
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.details[0].message,
      });
    }

    const { email, password } = value;

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
        user_role: true,
        isVerified: true,
        phone: true,
        kundNummer: true,
        image: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        error: 'Authentication failed',
        message: 'Invalid email or password',
      });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({
        error: 'Authentication failed',
        message: 'Invalid email or password',
      });
    }

    // Check if user is verified
    if (!user.isVerified) {
      return res.status(403).json({
        error: 'Account not verified',
        message: 'Please verify your account before logging in',
      });
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user.id, user.email);

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    // Update last seen
    await prisma.user.update({
      where: { id: user.id },
      data: {
        lastSeen: new Date(),
        isOnline: true,
      },
    });

    return res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userWithoutPassword,
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred during login',
    });
  }
});

/**
 * POST /api/v1/auth/register
 * Register new user (customer or tester) for mobile app
 */
router.post('/register', async (req, res) => {
  try {
    // Validate request body
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.details[0].message,
      });
    }

    const { email, password, name, phone, kundNummer } = value;
    const userRole = req.body.user_role || 'CUSTOMER'; // Default to CUSTOMER

    // Validate user_role
    const validRoles = ['CUSTOMER', 'TESTER', 'LAB_WORKER', 'CYLINDER'];
    if (!validRoles.includes(userRole)) {
      return res.status(400).json({
        error: 'Invalid role',
        message: `user_role must be one of: ${validRoles.join(', ')}`,
      });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        error: 'User already exists',
        message: 'An account with this email already exists',
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        kundNummer: userRole === 'CUSTOMER' ? kundNummer : null,
        user_role: userRole,
        isVerified: false, // Requires admin verification
      },
      select: {
        id: true,
        email: true,
        name: true,
        user_role: true,
        isVerified: true,
        phone: true,
        kundNummer: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Registration successful. Please wait for admin verification.',
      data: { user },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred during registration',
    });
  }
});

/**
 * POST /api/v1/auth/refresh
 * Refresh access token using refresh token
 */
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        error: 'Refresh token required',
        message: 'Please provide a refresh token',
      });
    }

    // Verify refresh token
    const decoded = verifyToken(refreshToken);

    // Fetch user
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        isVerified: true,
      },
    });

    if (!user || !user.isVerified) {
      return res.status(401).json({
        error: 'Invalid refresh token',
        message: 'User not found or not verified',
      });
    }

    // Generate new tokens
    const tokens = generateTokens(user.id, user.email);

    return res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: tokens,
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Refresh token expired',
        message: 'Please login again',
      });
    }

    console.error('Token refresh error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while refreshing token',
    });
  }
});

/**
 * POST /api/v1/auth/logout
 * Logout user (update online status)
 */
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        isOnline: false,
        lastSeen: new Date(),
      },
    });

    return res.json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred during logout',
    });
  }
});

/**
 * GET /api/v1/auth/me
 * Get current user profile
 */
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        user_role: true,
        isVerified: true,
        phone: true,
        kundNummer: true,
        image: true,
        createdAt: true,
        lastSeen: true,
        isOnline: true,
      },
    });

    return res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching profile',
    });
  }
});

module.exports = router;
