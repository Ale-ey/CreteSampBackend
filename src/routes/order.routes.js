const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth.middleware');

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticateToken);

/**
 * GET /api/v1/orders/check-exists?orderNumber=ORD123
 * Check if order number exists
 */
router.get('/check-exists', async (req, res) => {
  try {
    const { orderNumber } = req.query;

    if (!orderNumber) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Order number is required'
      });
    }

    const existingProtocol = await prisma.provProtokoll.findFirst({
      where: {
        orderNumber: orderNumber,
      },
    });

    return res.json({
      success: true,
      exists: !!existingProtocol,
      isDraft: existingProtocol?.status === 'DRAFT',
      data: existingProtocol ? {
        id: existingProtocol.id,
        orderNumber: existingProtocol.orderNumber,
        status: existingProtocol.status,
        createdAt: existingProtocol.createdAt
      } : null
    });
  } catch (error) {
    console.error('Check order exists error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while checking order number'
    });
  }
});

module.exports = router;
