const express = require('express');
const {
  authenticateToken,
  requireRole,
} = require('../middleware/auth.middleware');
const prisma = require('../config/database');

const router = express.Router();

router.use(authenticateToken);

/**
 * GET /api/v1/orders/check-exists?orderNumber=ORD123
 * Check if order number exists
 *
 * Returns:
 * - exists: boolean - whether the order exists
 * - isDraft: boolean - whether the order is a draft (can be overwritten without confirmation)
 * - data: object - basic order info if exists
 */
router.get('/check-exists', async (req, res) => {
  try {
    const { orderNumber } = req.query;

    if (!orderNumber) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Order number is required',
      });
    }

    const existingProtocol = await prisma.provProtokoll.findFirst({
      where: {
        orderNumber: orderNumber,
        deleted: false,
      },
    });

    return res.json({
      success: true,
      exists: !!existingProtocol,
      isDraft: existingProtocol?.status === 'DRAFT',
      data: existingProtocol
        ? {
            id: existingProtocol.id,
            orderNumber: existingProtocol.orderNumber,
            status: existingProtocol.status,
            createdAt: existingProtocol.createdAt,
          }
        : null,
    });
  } catch (error) {
    console.error('Check order exists error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while checking order number',
    });
  }
});

/**
 * GET /api/v1/orders/check-submission?orderNumber=ORD123
 * Pre-submission check for order - comprehensive check before submitting a protocol
 *
 * This endpoint is designed to be called before form submission to:
 * 1. Check if order already exists
 * 2. Return whether user confirmation is needed (for overwrite)
 * 3. Provide existing protocol data for comparison
 *
 * Response structure:
 * - canSubmit: boolean - true if submission can proceed without user confirmation
 * - requiresConfirmation: boolean - true if user needs to confirm overwrite
 * - existingProtocol: object | null - full protocol data if exists (for showing comparison)
 * - message: string - user-friendly message explaining the situation
 */
router.get(
  '/check-submission',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER', 'LAB_WORKER'),
  async (req, res) => {
    try {
      const { orderNumber } = req.query;

      if (
        !orderNumber ||
        typeof orderNumber !== 'string' ||
        orderNumber.trim() === ''
      ) {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          message: 'Ordernummer saknas eller är ogiltigt', // Order number is missing or invalid
        });
      }

      const existingProtocol = await prisma.provProtokoll.findFirst({
        where: {
          orderNumber: orderNumber.trim(),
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
      });

      // No existing protocol - can submit freely
      if (!existingProtocol) {
        return res.json({
          success: true,
          canSubmit: true,
          requiresConfirmation: false,
          existingProtocol: null,
          message: 'Order number is available',
        });
      }

      // Protocol exists but is a draft - can overwrite without confirmation
      if (existingProtocol.status === 'DRAFT') {
        return res.json({
          success: true,
          canSubmit: true,
          requiresConfirmation: false,
          isDraft: true,
          existingProtocol: {
            id: existingProtocol.id,
            orderNumber: existingProtocol.orderNumber,
            status: existingProtocol.status,
            kundName: existingProtocol.kundName,
            arbetsplatsAddress: existingProtocol.arbetsplatsAddress,
            produktName: existingProtocol.produktName,
            createdAt: existingProtocol.createdAt,
            updatedAt: existingProtocol.updatedAt,
            createdBy:
              existingProtocol.User?.name || existingProtocol.createdBy,
          },
          message: 'Draft exists and will be updated',
        });
      }

      // Protocol exists and is submitted - requires user confirmation
      return res.json({
        success: true,
        canSubmit: false,
        requiresConfirmation: true,
        isDraft: false,
        existingProtocol: {
          id: existingProtocol.id,
          orderNumber: existingProtocol.orderNumber,
          littroNumber: existingProtocol.littroNumber,
          status: existingProtocol.status,
          kundName: existingProtocol.kundName,
          kundNummer: existingProtocol.kundNummer,
          arbetsplatsAddress: existingProtocol.arbetsplatsAddress,
          arbetsplatsNumber: existingProtocol.arbetsplatsNumber,
          produktName: existingProtocol.produktName,
          provtagningsdatum: existingProtocol.provtagningsdatum,
          createdAt: existingProtocol.createdAt,
          updatedAt: existingProtocol.updatedAt,
          createdBy: existingProtocol.User?.name || existingProtocol.createdBy,
          pdfUrl: existingProtocol.pdfUrl,
        },
        message:
          'En order med detta ordernummer finns redan. Vill du skriva över den befintliga ordern eller skapa en ny version?',
        // "An order with this order number already exists. Do you want to overwrite the existing order or create a new version?"
      });
    } catch (error) {
      console.error('Check submission error:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Ett serverfel uppstod. Försök igen senare.', // A server error occurred. Try again later.
      });
    }
  }
);

/**
 * POST /api/v1/orders/confirm-submission
 * Confirm submission intent after check-submission returned requiresConfirmation: true
 *
 * This is a validation endpoint that prepares the submission.
 * The actual submission should be done via /api/v1/protocol-submission
 *
 * Request body:
 * - orderNumber: string - the order number to submit
 * - action: 'overwrite' | 'new_version' - what to do with existing order
 *
 * Response:
 * - confirmed: boolean - whether the action is confirmed
 * - submissionParams: object - parameters to pass to the submission endpoint
 */
router.post(
  '/confirm-submission',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER', 'LAB_WORKER'),
  async (req, res) => {
    try {
      const { orderNumber, action } = req.body;

      if (!orderNumber) {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          message: 'Order number is required',
        });
      }

      if (!action || !['overwrite', 'new_version'].includes(action)) {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          message: 'Action must be either "overwrite" or "new_version"',
        });
      }

      // Verify the order still exists (in case it was deleted between check and confirm)
      const existingProtocol = await prisma.provProtokoll.findFirst({
        where: {
          orderNumber: orderNumber,
          deleted: false,
        },
      });

      if (!existingProtocol) {
        return res.json({
          success: true,
          confirmed: true,
          action: 'create',
          submissionParams: {
            createNewVersion: false,
          },
          message: 'Order does not exist anymore, will create new',
        });
      }

      // Return confirmation with submission parameters
      return res.json({
        success: true,
        confirmed: true,
        action: action,
        existingProtocolId: existingProtocol.id,
        submissionParams: {
          createNewVersion: action === 'new_version',
        },
        message:
          action === 'overwrite'
            ? 'Confirmed: Will overwrite existing order'
            : 'Confirmed: Will create new version',
      });
    } catch (error) {
      console.error('Confirm submission error:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while confirming submission',
      });
    }
  }
);

module.exports = router;
