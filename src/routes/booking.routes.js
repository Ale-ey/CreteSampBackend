const express = require('express');
const {
  authenticateToken,
  requireRole,
} = require('../middleware/auth.middleware');
const Joi = require('joi');
const prisma = require('../config/database');

const router = express.Router();

// All booking routes require authentication
router.use(authenticateToken);

// Validation schema for creating booking
const createBookingSchema = Joi.object({
  orderNumber: Joi.string().required(),
  arbetsplatsAddress: Joi.string().required(),
  kundName: Joi.string().required(),
  startTime: Joi.date().iso().required(),
  endTime: Joi.date().iso().required(),
  provningType: Joi.string().required(),
  testingType: Joi.array().items(Joi.object()).required(),
  arbetsplatsNumber: Joi.string().required(),
  kundNummer: Joi.string().optional(),
  littroNumber: Joi.string().optional(),
  extraInfo: Joi.string().optional(),
  kontaktInfo: Joi.string().optional(),
  urvaskningsprov: Joi.boolean().optional(),
  testerId: Joi.string().optional(),
});

/**
 * GET /api/v1/bookings
 * Get all bookings or user's bookings
 */
router.get('/', async (req, res) => {
  try {
    const { status, date, testerId } = req.query;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user.user_role);

    // Build filter
    const where = {};

    if (status) {
      where.status = status;
    }

    if (date) {
      const searchDate = new Date(date);
      const nextDay = new Date(searchDate);
      nextDay.setDate(nextDay.getDate() + 1);

      where.startTime = {
        gte: searchDate,
        lt: nextDay,
      };
    }

    // Non-admin users can only see their own bookings
    if (!isAdmin) {
      where.testerId = req.user.id;
    } else if (testerId) {
      where.testerId = testerId;
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        User: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    });

    return res.json({
      success: true,
      data: { bookings },
      count: bookings.length,
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching bookings',
    });
  }
});

/**
 * GET /api/v1/bookings/:id
 * Get booking by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user.user_role);

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        User: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!booking) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Booking not found',
      });
    }

    // Check permission
    if (!isAdmin && booking.testerId !== req.user.id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to view this booking',
      });
    }

    return res.json({
      success: true,
      data: { booking },
    });
  } catch (error) {
    console.error('Get booking error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching booking',
    });
  }
});

/**
 * POST /api/v1/bookings
 * Create new booking
 */
router.post(
  '/',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER'),
  async (req, res) => {
    try {
      const { error, value } = createBookingSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          error: 'Validation error',
          message: error.details[0].message,
        });
      }

      const booking = await prisma.booking.create({
        data: {
          ...value,
          testingType: value.testingType,
        },
        include: {
          User: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Booking created successfully',
        data: { booking },
      });
    } catch (error) {
      console.error('Create booking error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'An error occurred while creating booking',
      });
    }
  }
);

/**
 * PUT /api/v1/bookings/:id
 * Update booking
 */
router.put(
  '/:id',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const existingBooking = await prisma.booking.findUnique({
        where: { id },
      });

      if (!existingBooking) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Booking not found',
        });
      }

      // Check permission
      const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user.user_role);
      if (!isAdmin && existingBooking.testerId !== req.user.id) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'You do not have permission to update this booking',
        });
      }

      // Handle testingType JSON array field - wrap with 'set' for Prisma update
      if (updateData.testingType && Array.isArray(updateData.testingType)) {
        updateData.testingType = { set: updateData.testingType };
      }

      const booking = await prisma.booking.update({
        where: { id },
        data: updateData,
        include: {
          User: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      });

      return res.json({
        success: true,
        message: 'Booking updated successfully',
        data: { booking },
      });
    } catch (error) {
      console.error('Update booking error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'An error occurred while updating booking',
      });
    }
  }
);

/**
 * DELETE /api/v1/bookings/:id
 * Delete booking
 */
router.delete('/:id', requireRole('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;

    const existingBooking = await prisma.booking.findUnique({
      where: { id },
    });

    if (!existingBooking) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Booking not found',
      });
    }

    await prisma.booking.delete({
      where: { id },
    });

    return res.json({
      success: true,
      message: 'Booking deleted successfully',
    });
  } catch (error) {
    console.error('Delete booking error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while deleting booking',
    });
  }
});

/**
 * PATCH /api/v1/bookings/:id/status
 * Update booking status
 */
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = [
      'PENDING',
      'CONFIRMED',
      'COMPLETED',
      'CANCELLED',
      'WAITING',
      'DELETED',
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: 'Invalid status',
        message: `Status must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const booking = await prisma.booking.update({
      where: { id },
      data: { status },
      include: {
        User: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    return res.json({
      success: true,
      message: 'Booking status updated successfully',
      data: { booking },
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while updating booking status',
    });
  }
});

module.exports = router;
