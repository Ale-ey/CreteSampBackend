const express = require('express');
const {
  authenticateToken,
  requireRole,
} = require('../middleware/auth.middleware');
const crypto = require('crypto');
const prisma = require('../config/database');

const router = express.Router();

router.use(authenticateToken);

/**
 * GET /api/v1/emails
 * Get all email addresses
 */
router.get('/', async (req, res) => {
  try {
    const emails = await prisma.emailAddress.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      data: { emails },
      count: emails.length,
    });
  } catch (error) {
    console.error('Get emails error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch emails',
    });
  }
});

/**
 * POST /api/v1/emails
 * Create new email address
 */
router.post(
  '/',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER'),
  async (req, res) => {
    try {
      const { email, description } = req.body;

      if (!email) {
        return res.status(400).json({
          error: 'Validation error',
          message: 'Email is required',
        });
      }

      // Check if email already exists
      const existingEmail = await prisma.emailAddress.findUnique({
        where: { email },
      });

      if (existingEmail) {
        return res.status(400).json({
          error: 'Email already exists',
          message: 'An email address with this value already exists',
        });
      }

      const newEmail = await prisma.emailAddress.create({
        data: {
          id: crypto.randomUUID(),
          email,
          description: description || '',
          updatedAt: new Date(),
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Email address created successfully',
        data: { email: newEmail },
      });
    } catch (error) {
      console.error('Create email error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to create email',
      });
    }
  }
);

/**
 * GET /api/v1/emails/:id
 * Get email address by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const email = await prisma.emailAddress.findUnique({
      where: { id },
    });

    if (!email) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Email address not found',
      });
    }

    return res.json({
      success: true,
      data: { email },
    });
  } catch (error) {
    console.error('Get email error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch email',
    });
  }
});

/**
 * PUT /api/v1/emails/:id
 * Update email address
 */
router.put(
  '/:id',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { email, description } = req.body;

      if (!email) {
        return res.status(400).json({
          error: 'Validation error',
          message: 'Email is required',
        });
      }

      // Check if new email already exists (excluding current record)
      const existingEmail = await prisma.emailAddress.findFirst({
        where: {
          email,
          NOT: {
            id,
          },
        },
      });

      if (existingEmail) {
        return res.status(400).json({
          error: 'Email already exists',
          message: 'An email address with this value already exists',
        });
      }

      const updatedEmail = await prisma.emailAddress.update({
        where: { id },
        data: {
          email,
          description: description || '',
        },
      });

      return res.json({
        success: true,
        message: 'Email address updated successfully',
        data: { email: updatedEmail },
      });
    } catch (error) {
      console.error('Update email error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to update email',
      });
    }
  }
);

/**
 * DELETE /api/v1/emails/:id
 * Delete email address
 */
router.delete('/:id', requireRole('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.emailAddress.delete({
      where: { id },
    });

    return res.json({
      success: true,
      message: 'Email address deleted successfully',
    });
  } catch (error) {
    console.error('Delete email error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to delete email',
    });
  }
});

module.exports = router;
