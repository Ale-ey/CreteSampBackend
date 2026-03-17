const express = require('express');
const {
  authenticateToken,
  requireRole,
} = require('../middleware/auth.middleware');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * POST /api/v1/protocol-submission
 * Submit protocol with PDF generation and email
 *
 * This endpoint proxies requests to the main Next.js API
 * which handles PDF generation, storage, and email sending.
 */
router.post(
  '/',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER', 'LAB_WORKER'),
  async (req, res) => {
    try {
      const mainApiUrl = process.env.MAIN_API_URL || 'http://localhost:3000';

      // Forward the request to the main API
      const fetch = (await import('node-fetch')).default;

      const response = await fetch(`${mainApiUrl}/api/submit-form`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(req.body),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Main API returned non-JSON response:', response.status, text.substring(0, 200));
        return res.status(502).json({
          error: 'Bad gateway',
          message: 'Main API returned an unexpected response. Please check MAIN_API_URL configuration.',
        });
      }

      const data = await response.json();

      if (!response.ok) {
        return res.status(response.status).json(data);
      }

      return res.json({
        success: true,
        message: 'Protocol submitted successfully',
        data,
      });
    } catch (error) {
      console.error('Protocol submission error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'An error occurred while submitting protocol',
      });
    }
  }
);

/**
 * POST /api/v1/protocol-submission/draft
 * Save protocol as draft
 */
router.post(
  '/draft',
  requireRole('ADMIN', 'SUPER_ADMIN', 'TESTER', 'LAB_WORKER'),
  async (req, res) => {
    try {
      const mainApiUrl = process.env.MAIN_API_URL || 'http://localhost:3000';

      const fetch = (await import('node-fetch')).default;

      const response = await fetch(`${mainApiUrl}/api/save-draft`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(req.body),
      });

      const draftContentType = response.headers.get('content-type') || '';
      if (!draftContentType.includes('application/json')) {
        const text = await response.text();
        console.error('Main API returned non-JSON response:', response.status, text.substring(0, 200));
        return res.status(502).json({
          error: 'Bad gateway',
          message: 'Main API returned an unexpected response. Please check MAIN_API_URL configuration.',
        });
      }

      const data = await response.json();

      if (!response.ok) {
        return res.status(response.status).json(data);
      }

      return res.json({
        success: true,
        message: 'Draft saved successfully',
        data,
      });
    } catch (error) {
      console.error('Save draft error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'An error occurred while saving draft',
      });
    }
  }
);

module.exports = router;
