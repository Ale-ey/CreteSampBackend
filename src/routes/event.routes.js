const express = require('express');
const {
  authenticateToken,
  requireRole,
} = require('../middleware/auth.middleware');
const prisma = require('../config/database');

const router = express.Router();

router.use(authenticateToken);

/**
 * GET /api/v1/events
 * Get all customer events
 */
router.get('/', async (req, res) => {
  try {
    const { kundNummer, startDate, endDate, status, eventType } = req.query;

    const where = {};

    if (kundNummer) {
      const customer = await prisma.customer.findUnique({
        where: { kundNummer },
      });
      if (customer) {
        where.kundId = customer.id;
      }
    }

    if (status) {
      where.status = status;
    }

    if (eventType) {
      where.eventType = eventType;
    }

    if (startDate || endDate) {
      where.eventDate = {};
      if (startDate) where.eventDate.gte = new Date(startDate);
      if (endDate) where.eventDate.lte = new Date(endDate);
    }

    const events = await prisma.customerEvent.findMany({
      where,
      include: {
        User: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        Customer: {
          select: {
            kundNummer: true,
            kundName: true,
          },
        },
      },
      orderBy: {
        eventDate: 'desc',
      },
      take: 100,
    });

    return res.json({
      success: true,
      data: { events },
      count: events.length,
    });
  } catch (error) {
    console.error('Get events error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching events',
    });
  }
});

/**
 * GET /api/v1/events/:id
 * Get event by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const event = await prisma.customerEvent.findUnique({
      where: { id },
      include: {
        User: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        Customer: {
          select: {
            kundNummer: true,
            kundName: true,
          },
        },
      },
    });

    if (!event) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Event not found',
      });
    }

    return res.json({
      success: true,
      data: { event },
    });
  } catch (error) {
    console.error('Get event error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching event',
    });
  }
});

/**
 * POST /api/v1/events
 * Create new customer event
 */
router.post(
  '/',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER'),
  async (req, res) => {
    try {
      const {
        kundNummer,
        arbetsplatsNumber,
        orderNumber,
        littroNumber,
        fabrik,
        bilNummer,
        eventDate,
        comment,
        status,
        eventType,
        orsak,
      } = req.body;

      if (!kundNummer || !arbetsplatsNumber || !orderNumber || !littroNumber) {
        return res.status(400).json({
          error: 'Validation error',
          message:
            'kundNummer, arbetsplatsNumber, orderNumber, and littroNumber are required',
        });
      }

      // Find customer
      const customer = await prisma.customer.findUnique({
        where: { kundNummer },
      });

      if (!customer) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Customer not found',
        });
      }

      const event = await prisma.customerEvent.create({
        data: {
          kundId: customer.id,
          arbetsplatsNumber,
          orderNumber,
          littroNumber,
          fabrik: fabrik || '',
          bilNummer: bilNummer || '',
          eventDate: eventDate ? new Date(eventDate) : new Date(),
          comment: comment || '',
          status: status || 'pending',
          eventType: eventType || 'nyHandelse',
          orsak: orsak || null,
          userId: req.user.id,
          createdBy: req.user.name,
        },
        include: {
          User: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          Customer: {
            select: {
              kundNummer: true,
              kundName: true,
            },
          },
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Event created successfully',
        data: { event },
      });
    } catch (error) {
      console.error('Create event error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'An error occurred while creating event',
      });
    }
  }
);

/**
 * PUT /api/v1/events/:id
 * Update customer event
 */
router.put(
  '/:id',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const existingEvent = await prisma.customerEvent.findUnique({
        where: { id },
      });

      if (!existingEvent) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Event not found',
        });
      }

      const event = await prisma.customerEvent.update({
        where: { id },
        data: updateData,
        include: {
          User: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          Customer: {
            select: {
              kundNummer: true,
              kundName: true,
            },
          },
        },
      });

      return res.json({
        success: true,
        message: 'Event updated successfully',
        data: { event },
      });
    } catch (error) {
      console.error('Update event error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'An error occurred while updating event',
      });
    }
  }
);

/**
 * DELETE /api/v1/events/:id
 * Delete customer event
 */
router.delete('/:id', requireRole('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.customerEvent.delete({
      where: { id },
    });

    return res.json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (error) {
    console.error('Delete event error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while deleting event',
    });
  }
});

module.exports = router;
