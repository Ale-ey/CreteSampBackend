const express = require('express');
const {
  authenticateToken,
  requireRole,
} = require('../middleware/auth.middleware');
const prisma = require('../config/database');

const router = express.Router();

router.use(authenticateToken);

/**
 * GET /api/v1/recipients
 * Get all recipients
 */
router.get('/', async (req, res) => {
  try {
    const recipients = await prisma.recipient.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      data: { recipients },
      count: recipients.length,
    });
  } catch (error) {
    console.error('Get recipients error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch recipients',
    });
  }
});

/**
 * POST /api/v1/recipients
 * Create new recipient
 */
router.post(
  '/',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER'),
  async (req, res) => {
    try {
      const data = req.body;

      if (!data.name || !data.phone || !data.profession) {
        return res.status(400).json({
          error: 'Validation error',
          message: 'Name, phone, and profession are required',
        });
      }

      // Check if phone already exists
      const existingRecipient = await prisma.recipient.findUnique({
        where: { phone: data.phone },
      });

      if (existingRecipient) {
        return res.status(400).json({
          error: 'Recipient already exists',
          message: 'A recipient with this phone number already exists',
        });
      }

      const recipient = await prisma.recipient.create({
        data: {
          id: require('crypto').randomUUID(),
          ...data,
          updatedAt: new Date(),
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Recipient created successfully',
        data: { recipient },
      });
    } catch (error) {
      console.error('Create recipient error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to create recipient',
      });
    }
  }
);

/**
 * GET /api/v1/recipients/:id
 * Get recipient by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const recipient = await prisma.recipient.findUnique({
      where: { id },
    });

    if (!recipient) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Recipient not found',
      });
    }

    return res.json({
      success: true,
      data: { recipient },
    });
  } catch (error) {
    console.error('Get recipient error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch recipient',
    });
  }
});

/**
 * PATCH /api/v1/recipients/:id
 * Update recipient
 */
router.patch(
  '/:id',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const data = req.body;

      const existingRecipient = await prisma.recipient.findUnique({
        where: { id },
      });

      if (!existingRecipient) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Recipient not found',
        });
      }

      // If updating phone, check it doesn't exist for another recipient
      if (data.phone && data.phone !== existingRecipient.phone) {
        const duplicatePhone = await prisma.recipient.findFirst({
          where: {
            phone: data.phone,
            NOT: {
              id,
            },
          },
        });

        if (duplicatePhone) {
          return res.status(400).json({
            error: 'Phone already exists',
            message: 'A recipient with this phone number already exists',
          });
        }
      }

      const recipient = await prisma.recipient.update({
        where: { id },
        data,
      });

      return res.json({
        success: true,
        message: 'Recipient updated successfully',
        data: { recipient },
      });
    } catch (error) {
      console.error('Update recipient error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to update recipient',
      });
    }
  }
);

/**
 * DELETE /api/v1/recipients/:id
 * Delete recipient
 */
router.delete('/:id', requireRole('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.recipient.delete({
      where: { id },
    });

    return res.json({
      success: true,
      message: 'Recipient deleted successfully',
    });
  } catch (error) {
    console.error('Delete recipient error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to delete recipient',
    });
  }
});

module.exports = router;
