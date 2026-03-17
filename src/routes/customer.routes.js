const express = require('express');
const {
  authenticateToken,
  requireRole,
} = require('../middleware/auth.middleware');
const prisma = require('../config/database');

const router = express.Router();

router.use(authenticateToken);

/**
 * GET /api/v1/customers/search
 * Search for customer by various criteria
 */
router.get('/search', async (req, res) => {
  try {
    const { littroNumber, arbetsplatsNumber, kundNummer, kundName } = req.query;

    let customer = null;

    if (kundNummer) {
      // Find by kundNummer (direct lookup)
      customer = await prisma.customer.findUnique({
        where: { kundNummer },
      });
    } else if (littroNumber) {
      // Find most recent protocol with this littroNumber
      const protocol = await prisma.provProtokoll.findFirst({
        where: { littroNumber },
        orderBy: { createdAt: 'desc' },
      });

      if (protocol) {
        customer = await prisma.customer.findUnique({
          where: { kundNummer: protocol.kundNummer },
        });

        if (!customer) {
          return res.json({
            success: true,
            data: {
              kundNummer: protocol.kundNummer,
              kundName: protocol.kundName,
              arbetsplatsNumber: protocol.arbetsplatsNumber,
              arbetsplatsAddress: protocol.arbetsplatsAddress,
              orderNumber: protocol.orderNumber,
              littroNumber: protocol.littroNumber,
            },
          });
        }

        return res.json({
          success: true,
          data: {
            ...customer,
            arbetsplatsNumber: protocol.arbetsplatsNumber,
            arbetsplatsAddress: protocol.arbetsplatsAddress,
            orderNumber: protocol.orderNumber,
            littroNumber: protocol.littroNumber,
          },
        });
      }
    } else if (arbetsplatsNumber) {
      // Find arbetsplats
      const arbetsplats = await prisma.arbetsplats.findUnique({
        where: { arbetsplatsNumber },
        include: { Customer: true },
      });

      if (arbetsplats) {
        return res.json({
          success: true,
          data: {
            ...arbetsplats.Customer,
            arbetsplatsNumber: arbetsplats.arbetsplatsNumber,
            arbetsplatsAddress: arbetsplats.arbetsplatsAddress,
          },
        });
      }

      // Try to find in protocols
      const protocol = await prisma.provProtokoll.findFirst({
        where: { arbetsplatsNumber },
        orderBy: { createdAt: 'desc' },
      });

      if (protocol) {
        return res.json({
          success: true,
          data: {
            kundNummer: protocol.kundNummer,
            kundName: protocol.kundName,
            arbetsplatsNumber: protocol.arbetsplatsNumber,
            arbetsplatsAddress: protocol.arbetsplatsAddress,
            orderNumber: protocol.orderNumber,
            littroNumber: protocol.littroNumber,
          },
        });
      }
    } else if (kundName) {
      // Search by name (fuzzy search)
      customer = await prisma.customer.findFirst({
        where: {
          kundName: {
            contains: kundName,
            mode: 'insensitive',
          },
        },
      });
    }

    if (!customer) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Customer not found',
      });
    }

    return res.json({
      success: true,
      data: customer,
    });
  } catch (error) {
    console.error('Search customer error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while searching for customer',
    });
  }
});

/**
 * GET /api/v1/customers
 * Get all customers
 */
router.get(
  '/',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER'),
  async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 25;
      const skip = (page - 1) * limit;

      const [customers, total] = await Promise.all([
        prisma.customer.findMany({
          include: {
            Arbetsplats: true,
          },
          orderBy: {
            kundName: 'asc',
          },
          take: limit,
          skip,
        }),
        prisma.customer.count(),
      ]);

      return res.json({
        success: true,
        data: { customers },
        count: customers.length,
        meta: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      console.error('Get customers error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'An error occurred while fetching customers',
      });
    }
  }
);

/**
 * GET /api/v1/customers/:kundNummer
 * Get customer by kundNummer
 */
router.get('/:kundNummer', async (req, res) => {
  try {
    const { kundNummer } = req.params;
    const isCustomer = req.user.user_role === 'CUSTOMER';

    // Customers can only access their own data
    if (isCustomer && req.user.kundNummer !== kundNummer) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to view this customer',
      });
    }

    const customer = await prisma.customer.findUnique({
      where: { kundNummer },
      include: {
        Arbetsplats: true,
      },
    });

    if (!customer) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Customer not found',
      });
    }

    return res.json({
      success: true,
      data: { customer },
    });
  } catch (error) {
    console.error('Get customer error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching customer',
    });
  }
});

/**
 * GET /api/v1/customers/:kundNummer/protocols
 * Get protocols for a customer
 */
router.get('/:kundNummer/protocols', async (req, res) => {
  try {
    const { kundNummer } = req.params;
    const isCustomer = req.user.user_role === 'CUSTOMER';

    // Customers can only access their own data
    if (isCustomer && req.user.kundNummer !== kundNummer) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to view these protocols',
      });
    }

    const protocols = await prisma.provProtokoll.findMany({
      where: {
        kundNummer,
        deleted: false,
      },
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
    });

    return res.json({
      success: true,
      data: { protocols },
      count: protocols.length,
    });
  } catch (error) {
    console.error('Get customer protocols error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching protocols',
    });
  }
});

/**
 * GET /api/v1/customers/:kundNummer/events
 * Get events for a customer
 */
router.get('/:kundNummer/events', async (req, res) => {
  try {
    const { kundNummer } = req.params;

    const customer = await prisma.customer.findUnique({
      where: { kundNummer },
    });

    if (!customer) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Customer not found',
      });
    }

    const events = await prisma.customerEvent.findMany({
      where: {
        kundId: customer.id,
      },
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
        eventDate: 'desc',
      },
    });

    return res.json({
      success: true,
      data: { events },
      count: events.length,
    });
  } catch (error) {
    console.error('Get customer events error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching events',
    });
  }
});

/**
 * GET /api/v1/customers/arbetsplats/:arbetsplatsnummer
 * Get customer by arbetsplats number
 */
router.get('/arbetsplats/:arbetsplatsnummer', async (req, res) => {
  try {
    const { arbetsplatsnummer } = req.params;

    if (!arbetsplatsnummer) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Arbetsplatsnummer is required',
      });
    }

    // Look up the arbetsplats customer
    const customer = await prisma.arbetsplatsCustomer.findUnique({
      where: {
        arbetsplatsNumber: arbetsplatsnummer,
      },
    });

    if (!customer) {
      return res.status(404).json({
        exists: false,
        message: 'Customer not found',
      });
    }

    return res.json({
      success: true,
      exists: true,
      data: {
        customer: {
          arbetsplatsNummer: customer.arbetsplatsNumber,
          kundName: customer.kundName,
          arbetsplatsAddress: customer.arbetsplatsAddress,
          kundNummer: customer.kundNummer || '',
          littranummer: customer.littranummer || [],
        },
      },
    });
  } catch (error) {
    console.error('Get customer by arbetsplats error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching customer',
    });
  }
});

/**
 * POST /api/v1/customers/arbetsplats/:arbetsplatsnummer
 * Create or update customer by arbetsplats number
 */
router.post('/arbetsplats/:arbetsplatsnummer', async (req, res) => {
  try {
    const { arbetsplatsnummer } = req.params;
    const { kundName, arbetsplatsAddress, kundNummer, littranummer } = req.body;

    if (!arbetsplatsnummer || !kundName || !arbetsplatsAddress) {
      return res.status(400).json({
        error: 'Validation error',
        message:
          'Arbetsplatsnummer, kundName, and arbetsplatsAddress are required',
      });
    }

    // Create or update the customer
    const customer = await prisma.arbetsplatsCustomer.upsert({
      where: { arbetsplatsNumber: arbetsplatsnummer },
      update: {
        kundName: kundName,
        arbetsplatsAddress: arbetsplatsAddress,
        kundNummer: kundNummer || null,
        littranummer: littranummer
          ? Array.isArray(littranummer)
            ? littranummer
            : [littranummer]
          : undefined,
        updatedAt: new Date(),
      },
      create: {
        arbetsplatsNumber: arbetsplatsnummer,
        kundName: kundName,
        arbetsplatsAddress: arbetsplatsAddress,
        kundNummer: kundNummer || null,
        littranummer: littranummer
          ? Array.isArray(littranummer)
            ? littranummer
            : [littranummer]
          : [],
      },
    });

    return res.json({
      success: true,
      data: {
        customer: {
          arbetsplatsNummer: customer.arbetsplatsNumber,
          kundName: customer.kundName,
          arbetsplatsAddress: customer.arbetsplatsAddress,
          kundNummer: customer.kundNummer || '',
          littranummer: customer.littranummer || [],
        },
      },
    });
  } catch (error) {
    console.error('Create/update customer error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while creating/updating customer',
    });
  }
});

module.exports = router;
