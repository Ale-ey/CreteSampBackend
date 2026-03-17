const express = require('express');
const {
  authenticateToken,
  requireRole,
} = require('../middleware/auth.middleware');
const prisma = require('../config/database');

const router = express.Router();

router.use(authenticateToken);

/**
 * GET /api/v1/cylinders
 * Get all cylinders
 */
router.get('/', async (req, res) => {
  try {
    const { kundName, littroNumber, startDate, endDate } = req.query;

    const where = {};

    if (kundName) {
      where.kundName = { contains: kundName };
    }

    if (littroNumber) {
      where.littroNumber = littroNumber;
    }

    if (startDate || endDate) {
      where.cylinderDatum = {};
      if (startDate) where.cylinderDatum.gte = new Date(startDate);
      if (endDate) where.cylinderDatum.lte = new Date(endDate);
    }

    const cylinders = await prisma.cylinder.findMany({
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
        cylinderDatum: 'desc',
      },
    });

    return res.json({
      success: true,
      data: { cylinders },
      count: cylinders.length,
    });
  } catch (error) {
    console.error('Get cylinders error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching cylinders',
    });
  }
});

/**
 * GET /api/v1/cylinders/:id
 * Get cylinder by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const cylinder = await prisma.cylinder.findUnique({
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

    if (!cylinder) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Cylinder not found',
      });
    }

    return res.json({
      success: true,
      data: { cylinder },
    });
  } catch (error) {
    console.error('Get cylinder error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching cylinder',
    });
  }
});

/**
 * POST /api/v1/cylinders
 * Create new cylinder record
 */
router.post(
  '/',
  requireRole('ADMIN', 'SUPER_ADMIN', 'CYLINDER', 'TESTER'),
  async (req, res) => {
    try {
      const {
        kundName,
        littroNumber,
        cylinderDatum,
        uploadedImages,
        imageFiles,
      } = req.body;

      if (!kundName || !littroNumber || !cylinderDatum) {
        return res.status(400).json({
          error: 'Validation error',
          message: 'kundName, littroNumber, and cylinderDatum are required',
        });
      }

      const cylinder = await prisma.cylinder.create({
        data: {
          kundName,
          littroNumber,
          cylinderDatum: new Date(cylinderDatum),
          uploadedImages: uploadedImages || [],
          imageFiles: imageFiles || [],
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
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Cylinder record created successfully',
        data: { cylinder },
      });
    } catch (error) {
      console.error('Create cylinder error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'An error occurred while creating cylinder record',
      });
    }
  }
);

/**
 * PUT /api/v1/cylinders/:id
 * Update cylinder record
 */
router.put(
  '/:id',
  requireRole('ADMIN', 'SUPER_ADMIN', 'CYLINDER', 'TESTER'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const existingCylinder = await prisma.cylinder.findUnique({
        where: { id },
      });

      if (!existingCylinder) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Cylinder record not found',
        });
      }

      const cylinder = await prisma.cylinder.update({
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
        message: 'Cylinder record updated successfully',
        data: { cylinder },
      });
    } catch (error) {
      console.error('Update cylinder error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'An error occurred while updating cylinder record',
      });
    }
  }
);

/**
 * DELETE /api/v1/cylinders/:id
 * Delete cylinder record
 */
router.delete('/:id', requireRole('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.cylinder.delete({
      where: { id },
    });

    return res.json({
      success: true,
      message: 'Cylinder record deleted successfully',
    });
  } catch (error) {
    console.error('Delete cylinder error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while deleting cylinder record',
    });
  }
});

module.exports = router;
