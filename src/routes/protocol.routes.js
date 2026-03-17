const express = require('express');
const {
  authenticateToken,
  requireRole,
} = require('../middleware/auth.middleware');
const prisma = require('../config/database');
const supabase = require('../config/supabase');
const { sendProtocolEmail } = require('../services/email.service');

const router = express.Router();

// All protocol routes require authentication
router.use(authenticateToken);

/**
 * GET /api/v1/protocols
 * Get all protocols or filtered protocols
 */
router.get('/', async (req, res) => {
  try {
    const {
      orderNumber,
      littroNumber,
      kundNummer,
      arbetsplatsNumber,
      startDate,
      endDate,
      deleted,
      page,
      pageSize,
    } = req.query;

    const isAdmin = ['ADMIN', 'SUPER_ADMIN', 'LAB_WORKER'].includes(
      req.user.user_role
    );
    const isCustomer = req.user.user_role === 'CUSTOMER';

    // Pagination
    const currentPage = Math.max(0, parseInt(page) || 0);
    const limit = Math.min(500, Math.max(1, parseInt(pageSize) || 100));
    const skip = currentPage * limit;

    // Build filter
    const where = {};

    // Customers can only see their own protocols
    if (isCustomer && req.user.kundNummer) {
      where.kundNummer = req.user.kundNummer;
    }

    if (orderNumber) where.orderNumber = orderNumber;
    if (littroNumber) where.littroNumber = littroNumber;
    if (kundNummer && isAdmin) where.kundNummer = kundNummer;
    if (arbetsplatsNumber) where.arbetsplatsNumber = arbetsplatsNumber;

    // Filter by date range
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    // Filter deleted protocols
    where.deleted = deleted === 'true' ? true : false;

    const [protocols, totalCount] = await Promise.all([
      prisma.provProtokoll.findMany({
        where,
        include: {
          User: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: limit,
        skip,
      }),
      prisma.provProtokoll.count({ where }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return res.json({
      success: true,
      data: { protocols },
      count: protocols.length,
      pagination: {
        currentPage,
        pageSize: limit,
        totalCount,
        totalPages,
        hasNextPage: currentPage < totalPages - 1,
        hasPreviousPage: currentPage > 0,
      },
    });
  } catch (error) {
    console.error('Get protocols error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching protocols',
    });
  }
});

/**
 * GET /api/v1/protocols/stats
 * Get protocol and booking counts for dashboard
 */
router.get('/stats', async (req, res) => {
  try {
    const nonDraftFilter = {
      OR: [{ status: { not: 'DRAFT' } }, { status: null }],
      deleted: false,
    };

    const [totalProtocols, draftCount, pendingBookings] = await Promise.all([
      prisma.provProtokoll.count({ where: nonDraftFilter }),
      prisma.provProtokoll.count({
        where: { status: 'DRAFT', deleted: false },
      }),
      prisma.booking.count({
        where: {
          status: { in: ['CONFIRMED', 'PENDING'] },
        },
      }),
    ]);

    return res.json({
      success: true,
      data: {
        totalProtocols,
        draftCount,
        pendingBookings,
      },
    });
  } catch (error) {
    console.error('Get protocol stats error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching stats',
    });
  }
});

/**
 * GET /api/v1/protocols/:id
 * Get protocol by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const isCustomer = req.user.user_role === 'CUSTOMER';

    const protocol = await prisma.provProtokoll.findUnique({
      where: { id },
      include: {
        User: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!protocol) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Protocol not found',
      });
    }

    // Check permission for customers
    if (isCustomer && protocol.kundNummer !== req.user.kundNummer) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to view this protocol',
      });
    }

    return res.json({
      success: true,
      data: { protocol },
    });
  } catch (error) {
    console.error('Get protocol error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching protocol',
    });
  }
});

/**
 * GET /api/v1/protocols/search/:query
 * Search protocols
 */
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const isCustomer = req.user.user_role === 'CUSTOMER';

    const where = {
      OR: [
        { orderNumber: { contains: query } },
        { littroNumber: { contains: query } },
        { kundName: { contains: query } },
        { arbetsplatsAddress: { contains: query } },
      ],
      deleted: false,
    };

    // Customers can only search their own protocols
    if (isCustomer && req.user.kundNummer) {
      where.kundNummer = req.user.kundNummer;
    }

    const protocols = await prisma.provProtokoll.findMany({
      where,
      include: {
        User: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50,
    });

    return res.json({
      success: true,
      data: { protocols },
      count: protocols.length,
    });
  } catch (error) {
    console.error('Search protocols error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while searching protocols',
    });
  }
});

/**
 * POST /api/v1/protocols
 * Create new protocol
 */
router.post(
  '/',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER', 'LAB_WORKER'),
  async (req, res) => {
    try {
      const protocolData = {
        ...req.body,
        userId: req.user.id,
        createdBy: req.user.name,
      };

      // Handle lassData conversion from object format to array format
      // Mobile app sends: { lass1: {...}, lass2: {...} }
      // Schema expects: [{...}, {...}] (array)
      if (
        protocolData.lassData &&
        typeof protocolData.lassData === 'object' &&
        !Array.isArray(protocolData.lassData)
      ) {
        const lassArray = [];
        // Convert object properties (lass1, lass2, etc.) to array elements
        Object.keys(protocolData.lassData).forEach((key) => {
          if (key.startsWith('lass') && protocolData.lassData[key]) {
            lassArray.push(protocolData.lassData[key]);
          }
        });
        protocolData.lassData = lassArray;
      }

      // Validate and convert date fields
      if (protocolData.provtagningsdatum !== undefined) {
        if (
          !protocolData.provtagningsdatum ||
          protocolData.provtagningsdatum === ''
        ) {
          // Remove empty dates - let database use default value
          delete protocolData.provtagningsdatum;
        } else {
          // Validate and convert to Date object
          const date = new Date(protocolData.provtagningsdatum);
          if (isNaN(date.getTime())) {
            return res.status(400).json({
              error: 'Invalid date format',
              message:
                'provtagningsdatum must be a valid date string (ISO-8601 format recommended)',
            });
          }
          protocolData.provtagningsdatum = date;
        }
      }

      const protocol = await prisma.provProtokoll.create({
        data: protocolData,
        include: {
          User: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Protocol created successfully',
        data: { protocol },
      });
    } catch (error) {
      console.error('Create protocol error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'An error occurred while creating protocol',
      });
    }
  }
);

/**
 * PUT /api/v1/protocols/:id
 * Update protocol
 */
router.put(
  '/:id',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER', 'LAB_WORKER'),
  async (req, res) => {
    try {
      const { id } = req.params;

      // List of fields that should NOT be updated via this endpoint
      const restrictedFields = ['id', 'userId', 'createdAt', 'createdBy'];

      // Remove restricted fields from update data
      const updateData = { ...req.body };
      restrictedFields.forEach((field) => delete updateData[field]);

      // Handle lassData conversion from object format to array format
      // Mobile app sends: { lass1: {...}, lass2: {...} }
      // Schema expects: [{...}, {...}] (array)
      if (
        updateData.lassData &&
        typeof updateData.lassData === 'object' &&
        !Array.isArray(updateData.lassData)
      ) {
        const lassArray = [];
        // Convert object properties (lass1, lass2, etc.) to array elements
        Object.keys(updateData.lassData).forEach((key) => {
          if (key.startsWith('lass') && updateData.lassData[key]) {
            lassArray.push(updateData.lassData[key]);
          }
        });
        // Use 'set' operation for JSON array fields in Prisma
        updateData.lassData = { set: lassArray };
      } else if (Array.isArray(updateData.lassData)) {
        // If already an array, wrap with 'set' for Prisma update
        updateData.lassData = { set: updateData.lassData };
      }

      // Handle testingType JSON array field - wrap with 'set' for Prisma update
      if (updateData.testingType && Array.isArray(updateData.testingType)) {
        updateData.testingType = { set: updateData.testingType };
      }

      // Validate and convert date fields
      if (updateData.provtagningsdatum !== undefined) {
        if (
          !updateData.provtagningsdatum ||
          updateData.provtagningsdatum === ''
        ) {
          // Remove empty dates - let database use default value
          delete updateData.provtagningsdatum;
        } else {
          // Validate and convert to Date object
          const date = new Date(updateData.provtagningsdatum);
          if (isNaN(date.getTime())) {
            return res.status(400).json({
              error: 'Invalid date format',
              message:
                'provtagningsdatum must be a valid date string (ISO-8601 format recommended)',
            });
          }
          updateData.provtagningsdatum = date;
        }
      }

      // Explicitly set updatedAt to current time
      updateData.updatedAt = new Date();

      const existingProtocol = await prisma.provProtokoll.findUnique({
        where: { id },
      });

      if (!existingProtocol) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Protocol not found',
        });
      }

      const protocol = await prisma.provProtokoll.update({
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
        },
      });

      return res.json({
        success: true,
        message: 'Protocol updated successfully',
        data: { protocol },
      });
    } catch (error) {
      console.error('Update protocol error:', error);
      console.error('Error details:', error.message);
      console.error('Error stack:', error.stack);

      // Return more detailed error in development
      return res.status(500).json({
        error: 'Internal server error',
        message: 'An error occurred while updating protocol',
        ...(process.env.NODE_ENV === 'development' && {
          details: error.message,
          stack: error.stack,
        }),
      });
    }
  }
);

/**
 * DELETE /api/v1/protocols/:id
 * Soft delete protocol
 */
router.delete('/:id', requireRole('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;

    const protocol = await prisma.provProtokoll.update({
      where: { id },
      data: { deleted: true },
    });

    return res.json({
      success: true,
      message: 'Protocol deleted successfully',
      data: { protocol },
    });
  } catch (error) {
    console.error('Delete protocol error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while deleting protocol',
    });
  }
});

/**
 * POST /api/v1/protocols/resend
 * Resend protocol PDF to a specified email address
 */
router.post('/resend', async (req, res) => {
  try {
    const { protocolId, orderNumber, email } = req.body;

    // Validate required fields
    if (!protocolId || !orderNumber || !email) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message:
          'Missing required fields: protocolId, orderNumber, and email are required',
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Invalid email format',
      });
    }

    // Verify protocol exists
    const protocol = await prisma.provProtokoll.findUnique({
      where: { id: protocolId },
    });

    if (!protocol) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Protocol not found',
      });
    }

    // Check if Supabase is configured
    if (!supabase) {
      return res.status(500).json({
        success: false,
        error: 'Configuration error',
        message: 'Storage service is not configured',
      });
    }

    // Fetch the PDF from Supabase storage
    const { data: pdfData, error: pdfError } = await supabase.storage
      .from('protocols')
      .download(`${orderNumber}.pdf`);

    if (pdfError) {
      console.error('Error fetching PDF from storage:', pdfError);
      return res.status(500).json({
        success: false,
        error: 'Storage error',
        message: 'Failed to fetch PDF from storage',
      });
    }

    // Convert ArrayBuffer to Buffer
    const arrayBuffer = await pdfData.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Send the email with the PDF attachment
    await sendProtocolEmail(email, buffer, orderNumber);

    return res.json({
      success: true,
      message: 'Protocol email sent successfully',
      data: {
        protocolId,
        orderNumber,
        sentTo: email,
      },
    });
  } catch (error) {
    console.error('Resend protocol error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to send protocol email',
      ...(process.env.NODE_ENV === 'development' && {
        details: error.message,
      }),
    });
  }
});

module.exports = router;
