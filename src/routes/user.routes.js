const express = require('express');
const {
  authenticateToken,
  requireRole,
} = require('../middleware/auth.middleware');
const bcrypt = require('bcryptjs');
const prisma = require('../config/database');

const router = express.Router();

router.use(authenticateToken);

/**
 * GET /api/v1/users
 * Get all users (admin only)
 */
router.get('/', requireRole('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { role, isVerified } = req.query;

    const where = {};
    if (role) where.user_role = role;
    if (isVerified !== undefined) where.isVerified = isVerified === 'true';

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        user_role: true,
        isVerified: true,
        isOnline: true,
        lastSeen: true,
        phone: true,
        kundNummer: true,
        image: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return res.json({
      success: true,
      data: { users },
      count: users.length,
    });
  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching users',
    });
  }
});

/**
 * GET /api/v1/users/team
 * Get team members (non-customer users) - accessible by all authenticated users
 */
router.get('/team', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        user_role: { notIn: ['CUSTOMER', 'CYLINDER'] },
      },
      select: {
        id: true,
        name: true,
        email: true,
        user_role: true,
        isOnline: true,
        lastSeen: true,
        image: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return res.json({
      success: true,
      data: { users },
      count: users.length,
    });
  } catch (error) {
    console.error('Get team members error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching team members',
    });
  }
});

/**
 * GET /api/v1/users/:id
 * Get user by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user.user_role);

    // Users can only view their own profile unless admin
    if (!isAdmin && req.user.id !== id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to view this user',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        user_role: true,
        isVerified: true,
        isOnline: true,
        lastSeen: true,
        phone: true,
        kundNummer: true,
        image: true,
        information: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        error: 'Not found',
        message: 'User not found',
      });
    }

    return res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error('Get user error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching user',
    });
  }
});

/**
 * PUT /api/v1/users/:id
 * Update user profile
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user.user_role);

    // Users can only update their own profile unless admin
    if (!isAdmin && req.user.id !== id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to update this user',
      });
    }

    const { name, phone, information, image, deviceToken } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (information) updateData.information = information;
    if (image) updateData.image = image;
    if (deviceToken !== undefined) updateData.deviceToken = deviceToken;

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        user_role: true,
        phone: true,
        kundNummer: true,
        image: true,
        information: true,
      },
    });

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user },
    });
  } catch (error) {
    console.error('Update user error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while updating user',
    });
  }
});

/**
 * PUT /api/v1/users/:id/password
 * Change user password
 */
router.put('/:id/password', async (req, res) => {
  try {
    const { id } = req.params;
    const { currentPassword, newPassword } = req.body;

    // Users can only change their own password
    if (req.user.id !== id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only change your own password',
      });
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Current password and new password are required',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'New password must be at least 6 characters long',
      });
    }

    // Get user with password
    const user = await prisma.user.findUnique({
      where: { id },
    });

    // Verify current password
    const passwordMatch = await bcrypt.compare(currentPassword, user.password);
    if (!passwordMatch) {
      return res.status(401).json({
        error: 'Invalid password',
        message: 'Current password is incorrect',
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    });

    return res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while changing password',
    });
  }
});

/**
 * GET /api/v1/users/:id/bookings
 * Get user's bookings
 */
router.get('/:id/bookings', async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user.user_role);

    // Users can only view their own bookings unless admin
    if (!isAdmin && req.user.id !== id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to view these bookings',
      });
    }

    const bookings = await prisma.booking.findMany({
      where: { testerId: id },
      orderBy: {
        startTime: 'desc',
      },
      take: 50,
    });

    return res.json({
      success: true,
      data: { bookings },
      count: bookings.length,
    });
  } catch (error) {
    console.error('Get user bookings error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching bookings',
    });
  }
});

/**
 * DELETE /api/v1/users/:id
 * Delete user account (users can only delete their own account)
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user.user_role);

    // Users can only delete their own account unless admin
    if (!isAdmin && req.user.id !== id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only delete your own account',
      });
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return res.status(404).json({
        error: 'Not found',
        message: 'User not found',
      });
    }

    // Delete the user
    await prisma.user.delete({
      where: { id },
    });

    return res.json({
      success: true,
      message: 'Account deleted successfully',
    });
  } catch (error) {
    console.error('Delete user error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while deleting account',
    });
  }
});

module.exports = router;
