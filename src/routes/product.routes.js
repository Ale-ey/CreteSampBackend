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
 * GET /api/v1/products
 * Get all products
 */
router.get('/', async (req, res) => {
  try {
    const products = await prisma.productName.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      data: { products },
      count: products.length,
    });
  } catch (error) {
    console.error('Get products error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch products',
    });
  }
});

/**
 * POST /api/v1/products
 * Create new product
 */
router.post(
  '/',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER'),
  async (req, res) => {
    try {
      const { productName } = req.body;

      if (!productName) {
        return res.status(400).json({
          error: 'Validation error',
          message: 'Product name is required',
        });
      }

      // Check if product already exists
      const existingProduct = await prisma.productName.findUnique({
        where: { productName },
      });

      if (existingProduct) {
        return res.status(400).json({
          error: 'Product already exists',
          message: 'A product with this name already exists',
        });
      }

      const newProduct = await prisma.productName.create({
        data: {
          id: crypto.randomUUID(),
          productName,
          updatedAt: new Date(),
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: { product: newProduct },
      });
    } catch (error) {
      console.error('Create product error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to create product',
      });
    }
  }
);

/**
 * PUT /api/v1/products/:id
 * Update product
 */
router.put(
  '/:id',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { productName } = req.body;

      if (!productName) {
        return res.status(400).json({
          error: 'Validation error',
          message: 'Product name is required',
        });
      }

      // Check if product exists
      const existingProduct = await prisma.productName.findUnique({
        where: { id },
      });

      if (!existingProduct) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Product not found',
        });
      }

      // Check if the new name already exists (and isn't the same product)
      const duplicateName = await prisma.productName.findFirst({
        where: {
          productName,
          NOT: {
            id,
          },
        },
      });

      if (duplicateName) {
        return res.status(400).json({
          error: 'Product already exists',
          message: 'A product with this name already exists',
        });
      }

      const updatedProduct = await prisma.productName.update({
        where: { id },
        data: { productName },
      });

      return res.json({
        success: true,
        message: 'Product updated successfully',
        data: { product: updatedProduct },
      });
    } catch (error) {
      console.error('Update product error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to update product',
      });
    }
  }
);

/**
 * DELETE /api/v1/products/:id
 * Delete product
 */
router.delete('/:id', requireRole('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;

    const product = await prisma.productName.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Product not found',
      });
    }

    await prisma.productName.delete({
      where: { id },
    });

    return res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('Delete product error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to delete product',
    });
  }
});

module.exports = router;
