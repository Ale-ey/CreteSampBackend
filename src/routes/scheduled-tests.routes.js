const express = require('express');
const { authenticateToken } = require('../middleware/auth.middleware');
const prisma = require('../config/database');
const { format, startOfDay, endOfDay, addDays } = require('date-fns');

const router = express.Router();

// All scheduled tests routes require authentication
router.use(authenticateToken);

/**
 * GET /api/v1/scheduled-tests
 * Get scheduled tests for the logged-in tester
 * Query params:
 *   - date: specific date (YYYY-MM-DD)
 *   - startDate: start of date range (YYYY-MM-DD)
 *   - endDate: end of date range (YYYY-MM-DD)
 *   - status: filter by status ('active' or 'cancelled')
 *   - upcoming: if 'true', get tests from today onwards (default behavior for testers)
 */
router.get('/', async (req, res) => {
  try {
    const { date, startDate, endDate, status, upcoming } = req.query;
    const userName = req.user.name;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user.user_role);

    // Build filter
    const where = {};

    // Non-admin users can only see their own scheduled tests
    if (!isAdmin) {
      where.sampler_name = userName;
    }

    // Filter by specific date
    if (date) {
      where.date = date;
    }
    // Filter by date range
    else if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = startDate;
      if (endDate) where.date.lte = endDate;
    }
    // Default: show upcoming tests (from today onwards) for non-admins
    else if (upcoming === 'true' || !isAdmin) {
      const today = format(new Date(), 'yyyy-MM-dd');
      where.date = { gte: today };
    }

    // Filter by status (default to active for non-admins)
    if (status) {
      where.status = status;
    } else if (!isAdmin) {
      where.status = 'active';
    }

    const scheduledTests = await prisma.samplerBooking.findMany({
      where,
      orderBy: [
        { date: 'asc' },
        { start_time: 'asc' }
      ]
    });

    // Transform the data for mobile consumption
    const formattedTests = scheduledTests.map(test => ({
      id: test.id,
      samplerId: test.sampler_id,
      samplerName: test.sampler_name,
      date: test.date,
      startTime: test.start_time,
      endTime: test.end_time,
      workplaceNumber: test.workplace_number,
      customerName: test.customer_name,
      orderNumber: test.order_number,
      address: test.address,
      location: test.location,
      samplingType: test.sampling_type,
      tests: test.tests,
      comment: test.comment,
      status: test.status,
      cancelledBy: test.cancelled_by,
      cancelledAt: test.cancelled_at,
      createdAt: test.createdAt,
      updatedAt: test.updatedAt
    }));

    return res.json({
      success: true,
      data: { scheduledTests: formattedTests },
      count: formattedTests.length
    });
  } catch (error) {
    console.error('Get scheduled tests error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching scheduled tests'
    });
  }
});

/**
 * GET /api/v1/scheduled-tests/today
 * Get today's scheduled tests for the logged-in tester
 */
router.get('/today', async (req, res) => {
  try {
    const userName = req.user.name;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user.user_role);
    const today = format(new Date(), 'yyyy-MM-dd');

    const where = {
      date: today,
      status: 'active'
    };

    // Non-admin users can only see their own scheduled tests
    if (!isAdmin) {
      where.sampler_name = userName;
    }

    const scheduledTests = await prisma.samplerBooking.findMany({
      where,
      orderBy: { start_time: 'asc' }
    });

    // Transform the data for mobile consumption
    const formattedTests = scheduledTests.map(test => ({
      id: test.id,
      samplerId: test.sampler_id,
      samplerName: test.sampler_name,
      date: test.date,
      startTime: test.start_time,
      endTime: test.end_time,
      workplaceNumber: test.workplace_number,
      customerName: test.customer_name,
      orderNumber: test.order_number,
      address: test.address,
      location: test.location,
      samplingType: test.sampling_type,
      tests: test.tests,
      comment: test.comment,
      status: test.status,
      createdAt: test.createdAt
    }));

    return res.json({
      success: true,
      data: { scheduledTests: formattedTests },
      count: formattedTests.length
    });
  } catch (error) {
    console.error('Get today scheduled tests error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching today\'s scheduled tests'
    });
  }
});

/**
 * GET /api/v1/scheduled-tests/week
 * Get this week's scheduled tests for the logged-in tester
 */
router.get('/week', async (req, res) => {
  try {
    const userName = req.user.name;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user.user_role);

    const today = new Date();
    const startOfWeek = format(today, 'yyyy-MM-dd');
    const endOfWeek = format(addDays(today, 7), 'yyyy-MM-dd');

    const where = {
      date: {
        gte: startOfWeek,
        lte: endOfWeek
      },
      status: 'active'
    };

    // Non-admin users can only see their own scheduled tests
    if (!isAdmin) {
      where.sampler_name = userName;
    }

    const scheduledTests = await prisma.samplerBooking.findMany({
      where,
      orderBy: [
        { date: 'asc' },
        { start_time: 'asc' }
      ]
    });

    // Transform and group by date
    const formattedTests = scheduledTests.map(test => ({
      id: test.id,
      samplerId: test.sampler_id,
      samplerName: test.sampler_name,
      date: test.date,
      startTime: test.start_time,
      endTime: test.end_time,
      workplaceNumber: test.workplace_number,
      customerName: test.customer_name,
      orderNumber: test.order_number,
      address: test.address,
      location: test.location,
      samplingType: test.sampling_type,
      tests: test.tests,
      comment: test.comment,
      status: test.status,
      createdAt: test.createdAt
    }));

    // Group by date for easier mobile display
    const groupedByDate = formattedTests.reduce((acc, test) => {
      if (!acc[test.date]) {
        acc[test.date] = [];
      }
      acc[test.date].push(test);
      return acc;
    }, {});

    return res.json({
      success: true,
      data: {
        scheduledTests: formattedTests,
        groupedByDate
      },
      count: formattedTests.length
    });
  } catch (error) {
    console.error('Get week scheduled tests error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching week\'s scheduled tests'
    });
  }
});

/**
 * GET /api/v1/scheduled-tests/:id
 * Get a specific scheduled test by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userName = req.user.name;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user.user_role);

    const scheduledTest = await prisma.samplerBooking.findUnique({
      where: { id }
    });

    if (!scheduledTest) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Scheduled test not found'
      });
    }

    // Check permission - non-admin users can only view their own tests
    if (!isAdmin && scheduledTest.sampler_name !== userName) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to view this scheduled test'
      });
    }

    const formattedTest = {
      id: scheduledTest.id,
      samplerId: scheduledTest.sampler_id,
      samplerName: scheduledTest.sampler_name,
      date: scheduledTest.date,
      startTime: scheduledTest.start_time,
      endTime: scheduledTest.end_time,
      workplaceNumber: scheduledTest.workplace_number,
      customerName: scheduledTest.customer_name,
      orderNumber: scheduledTest.order_number,
      address: scheduledTest.address,
      location: scheduledTest.location,
      samplingType: scheduledTest.sampling_type,
      tests: scheduledTest.tests,
      comment: scheduledTest.comment,
      status: scheduledTest.status,
      cancelledBy: scheduledTest.cancelled_by,
      cancelledAt: scheduledTest.cancelled_at,
      createdAt: scheduledTest.createdAt,
      updatedAt: scheduledTest.updatedAt
    };

    return res.json({
      success: true,
      data: { scheduledTest: formattedTest }
    });
  } catch (error) {
    console.error('Get scheduled test error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching scheduled test'
    });
  }
});

module.exports = router;
