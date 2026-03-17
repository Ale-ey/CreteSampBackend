const express = require('express');
const {
  authenticateToken,
  requireRole,
} = require('../middleware/auth.middleware');
const { startOfToday, startOfWeek, endOfWeek } = require('date-fns');
const prisma = require('../config/database');

const router = express.Router();

// All admin routes require admin authentication
router.use(authenticateToken);
router.use(requireRole('ADMIN', 'SUPER_ADMIN'));

/**
 * Helper function to calculate overtime hours
 */
function calculateOvertimeHours(startTime, endTime) {
  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);

  const startInMinutes = startH * 60 + startM;
  let endInMinutes = endH * 60 + endM;

  if (endInMinutes < startInMinutes) {
    endInMinutes += 24 * 60;
  }

  const EARLY_START = 6 * 60;
  const REGULAR_START = 6 * 60 + 30;
  const REGULAR_END = 15 * 60 + 30;
  const NIGHT_START = 20 * 60;
  const FREE_TIME = 120;

  let totalNormalMinutes = 0;
  let billableNormalMinutes = 0;
  let overtimeMinutes = 0;
  let nightMinutes = 0;

  for (let minute = startInMinutes; minute < endInMinutes; minute++) {
    const timeOfDay = minute % (24 * 60);

    if (timeOfDay >= REGULAR_START && timeOfDay < REGULAR_END) {
      totalNormalMinutes++;
      if (totalNormalMinutes > FREE_TIME) {
        billableNormalMinutes++;
      }
    } else if (timeOfDay >= NIGHT_START || timeOfDay < EARLY_START) {
      nightMinutes++;
    } else if (
      (timeOfDay >= EARLY_START && timeOfDay < REGULAR_START) ||
      (timeOfDay >= REGULAR_END && timeOfDay < NIGHT_START)
    ) {
      overtimeMinutes++;
    }
  }

  if (endInMinutes % (24 * 60) >= NIGHT_START) {
    overtimeMinutes += 30;
  }

  const actualTotalMinutes =
    totalNormalMinutes + overtimeMinutes + nightMinutes;

  return {
    totalMinutes: actualTotalMinutes,
    regularMinutes: totalNormalMinutes,
    billableRegularMinutes: billableNormalMinutes,
    overtimeMinutes,
    nightMinutes,
    totalHours: actualTotalMinutes / 60,
    regularHours: totalNormalMinutes / 60,
    billableRegularHours: billableNormalMinutes / 60,
    overtimeHours: overtimeMinutes / 60,
    nightHours: nightMinutes / 60,
  };
}

/**
 * Helper function to normalize customer names
 */
function normalizeCustomerName(name) {
  let normalized = name.toLowerCase().trim();
  normalized = normalized.replace(/ ab$| hb$| filial$/, '');

  const replacements = {
    'ncc sverige': 'ncc',
    'ohl sverige': 'ohl',
    'yit sverige': 'yit',
    'skanska sverige': 'skanska',
    'jm entrepenad': 'jm',
    'jm entreprenad': 'jm',
  };

  for (const [search, replace] of Object.entries(replacements)) {
    if (normalized.includes(search)) {
      normalized = replace;
      break;
    }
  }

  return normalized;
}

/**
 * GET /api/v1/admin/stats/basic
 * Get basic statistics (lightweight)
 */
router.get('/stats/basic', async (req, res) => {
  try {
    const nonDraftFilter = {
      OR: [{ status: { not: 'DRAFT' } }, { status: null }],
      deleted: false,
    };

    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    const [
      totalProtocols,
      totalStaff,
      draftCount,
      onlineCount,
      totalVerifiedUsers,
    ] = await Promise.all([
      prisma.provProtokoll.count({ where: nonDraftFilter }),
      prisma.user.count({ where: { user_role: 'TESTER' } }),
      prisma.provProtokoll.count({
        where: { status: 'DRAFT', deleted: false },
      }),
      prisma.user.count({
        where: {
          AND: [
            { isOnline: true },
            { lastSeen: { gte: fiveMinutesAgo } },
            { isVerified: true },
          ],
        },
      }),
      prisma.user.count({ where: { isVerified: true } }),
    ]);

    const offlineCount = totalVerifiedUsers - onlineCount;

    return res.json({
      success: true,
      data: {
        totalProtocols,
        totalStaff,
        draftCount,
        onlineCount,
        offlineCount,
        totalVerifiedUsers,
      },
    });
  } catch (error) {
    console.error('Get basic stats error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching basic stats',
    });
  }
});

/**
 * GET /api/v1/admin/stats
 * Get comprehensive dashboard statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const today = startOfToday();
    const weekStart = startOfWeek(new Date());
    const weekEnd = endOfWeek(new Date());
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const nonDraftFilter = {
      OR: [{ status: { not: 'DRAFT' } }, { status: null }],
      deleted: false,
    };

    const protocols = await prisma.provProtokoll.findMany({
      where: nonDraftFilter,
      select: {
        id: true,
        provningType: true,
        startTime: true,
        endTime: true,
        provtagningsdatum: true,
        lassData: true,
        createdBy: true,
        testingType: true,
        kundName: true,
        kundNummer: true,
      },
    });

    // Calculate time stats
    const timeStats = {
      totalMinutes: 0,
      regularMinutes: 0,
      billableRegularMinutes: 0,
      overtimeMinutes: 0,
      nightMinutes: 0,
      totalCubes: 0,
    };

    let protocolsWithTimeData = 0;
    const normalizedCustomerTimeData = {};
    const normalizedToDisplayName = {};

    protocols.forEach((protocol) => {
      if (protocol.startTime && protocol.endTime) {
        protocolsWithTimeData++;
        const timeCalc = calculateOvertimeHours(
          protocol.startTime,
          protocol.endTime
        );

        timeStats.totalMinutes += timeCalc.totalMinutes;
        timeStats.regularMinutes += timeCalc.regularMinutes;
        timeStats.billableRegularMinutes += timeCalc.billableRegularMinutes;
        timeStats.overtimeMinutes += timeCalc.overtimeMinutes;
        timeStats.nightMinutes += timeCalc.nightMinutes;

        const normalizedName = normalizeCustomerName(protocol.kundName);

        if (!normalizedToDisplayName[normalizedName]) {
          normalizedToDisplayName[normalizedName] = protocol.kundName;
        }

        if (!normalizedCustomerTimeData[normalizedName]) {
          normalizedCustomerTimeData[normalizedName] = {
            kundNummer: protocol.kundNummer,
            regularHours: 0,
            overtimeHours: 0,
            nightHours: 0,
            totalHours: 0,
            billableRegularHours: 0,
            protocols: 0,
          };
        }

        normalizedCustomerTimeData[normalizedName].regularHours +=
          timeCalc.regularHours;
        normalizedCustomerTimeData[normalizedName].overtimeHours +=
          timeCalc.overtimeHours;
        normalizedCustomerTimeData[normalizedName].nightHours +=
          timeCalc.nightHours;
        normalizedCustomerTimeData[normalizedName].totalHours +=
          timeCalc.totalHours;
        normalizedCustomerTimeData[normalizedName].billableRegularHours +=
          timeCalc.billableRegularHours;
        normalizedCustomerTimeData[normalizedName].protocols += 1;
      }

      // Count cubes
      if (protocol.lassData && Array.isArray(protocol.lassData)) {
        protocol.lassData.forEach((lass) => {
          if (lass.tryckKub?.entries) {
            lass.tryckKub.entries.forEach((entry) => {
              timeStats.totalCubes += parseInt(entry.value) || 0;
            });
          }
          if (lass.frysKub?.entries) {
            lass.frysKub.entries.forEach((entry) => {
              timeStats.totalCubes += parseInt(entry.value) || 0;
            });
          }
        });
      }
    });

    const [
      totalProtocols,
      totalStaff,
      testsToday,
      testsThisWeek,
      testsInFactoryToday,
      testsOnSiteToday,
      testsByUser,
      testsByProvningType,
      weeklyTrend,
      draftCount,
      testersBookedToday,
      totalBookingsToday,
      pendingBookings,
    ] = await Promise.all([
      prisma.provProtokoll.count({ where: nonDraftFilter }),
      prisma.user.count({ where: { user_role: 'TESTER' } }),
      prisma.provProtokoll.count({
        where: {
          ...nonDraftFilter,
          provtagningsdatum: { gte: today, lt: tomorrow },
        },
      }),
      prisma.provProtokoll.count({
        where: {
          ...nonDraftFilter,
          provtagningsdatum: { gte: weekStart, lte: weekEnd },
        },
      }),
      prisma.provProtokoll.count({
        where: {
          ...nonDraftFilter,
          provtagningsdatum: { gte: today, lt: tomorrow },
          provningType: 'Fabriksprovning',
        },
      }),
      prisma.provProtokoll.count({
        where: {
          ...nonDraftFilter,
          provtagningsdatum: { gte: today, lt: tomorrow },
          provningType: 'Byggplatsprovning',
        },
      }),
      prisma.provProtokoll.groupBy({
        by: ['createdBy'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      }),
      prisma.provProtokoll.groupBy({
        by: ['provningType'],
        _count: { id: true },
        where: {
          provningType: { in: ['Fabriksprovning', 'Byggplatsprovning'] },
        },
      }),
      prisma.provProtokoll.groupBy({
        by: ['provtagningsdatum'],
        _count: { id: true },
        where: { provtagningsdatum: { gte: thirtyDaysAgo } },
        orderBy: { provtagningsdatum: 'asc' },
      }),
      prisma.provProtokoll.count({ where: { status: 'DRAFT' } }),
      prisma.booking
        .findMany({
          where: {
            startTime: { gte: today },
            endTime: { lt: tomorrow },
            status: { in: ['CONFIRMED', 'PENDING'] },
            testerId: { not: null },
          },
          select: { testerId: true },
          distinct: ['testerId'],
        })
        .then((result) => result.length),
      prisma.booking.count({
        where: {
          startTime: { gte: today },
          endTime: { lt: tomorrow },
          status: { in: ['CONFIRMED', 'PENDING'] },
        },
      }),
      prisma.booking.count({ where: { status: 'PENDING' } }),
    ]);

    return res.json({
      success: true,
      data: {
        totalProtocols,
        totalStaff,
        testsToday,
        testsThisWeek,
        testsInFactoryToday,
        testsOnSiteToday,
        draftCount,
        totalCubes: timeStats.totalCubes,
        testsOnSite: protocols.filter(
          (p) => p.provningType === 'Byggplatsprovning'
        ).length,
        testsInFactory: protocols.filter(
          (p) => p.provningType === 'Fabriksprovning'
        ).length,
        overtimeStats: {
          regularHours: timeStats.regularMinutes / 60,
          overtimeHours: timeStats.overtimeMinutes / 60,
          nightHours: timeStats.nightMinutes / 60,
          protocolsWithTimeData,
        },
        totalProvtagningstid: timeStats.totalMinutes / 60,
        chargedNormalTime: timeStats.billableRegularMinutes / 60,
        testsByUser: testsByUser.map((user) => ({
          user: user.createdBy,
          count: user._count.id,
        })),
        testsByProvningType: testsByProvningType.map((type) => ({
          type: type.provningType,
          count: type._count.id,
        })),
        weeklyTestTrend: weeklyTrend.map((day) => ({
          date: day.provtagningsdatum.toISOString().split('T')[0],
          count: day._count.id,
        })),
        customersData: Object.entries(normalizedCustomerTimeData).map(
          ([normalizedName, data]) => ({
            name: normalizedToDisplayName[normalizedName] || normalizedName,
            normalizedName,
            kundNummer: data.kundNummer,
            regularHours: data.regularHours,
            overtimeHours: data.overtimeHours,
            nightHours: data.nightHours,
            totalHours: data.totalHours,
            billableRegularHours: data.billableRegularHours,
            protocols: data.protocols,
          })
        ),
        testersBookedToday,
        totalBookingsToday,
        pendingBookings,
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching stats',
    });
  }
});

/**
 * GET /api/v1/admin/workers
 * Get all workers/staff
 */
router.get('/workers', async (req, res) => {
  try {
    const workers = await prisma.user.findMany({
      where: {
        user_role: { in: ['TESTER', 'LAB_WORKER', 'ADMIN', 'SUPER_ADMIN'] },
      },
      select: {
        id: true,
        name: true,
        email: true,
        user_role: true,
        isVerified: true,
        isOnline: true,
        lastSeen: true,
        phone: true,
        createdAt: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return res.json({
      success: true,
      data: { workers },
      count: workers.length,
    });
  } catch (error) {
    console.error('Get workers error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching workers',
    });
  }
});

/**
 * GET /api/v1/admin/customer-management
 * Get pending customer registrations
 */
router.get('/customer-management', async (req, res) => {
  try {
    const pendingCustomers = await prisma.user.findMany({
      where: {
        user_role: 'CUSTOMER',
        isVerified: false,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        kundNummer: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return res.json({
      success: true,
      data: { pendingCustomers },
      count: pendingCustomers.length,
    });
  } catch (error) {
    console.error('Get pending customers error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching pending customers',
    });
  }
});

/**
 * POST /api/v1/admin/customer-management/:id/verify
 * Verify a customer account
 */
router.post('/customer-management/:id/verify', async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.update({
      where: { id },
      data: { isVerified: true },
    });

    return res.json({
      success: true,
      message: 'Customer verified successfully',
      data: { user },
    });
  } catch (error) {
    console.error('Verify customer error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while verifying customer',
    });
  }
});

/**
 * DELETE /api/v1/admin/customer-management/:id/reject
 * Reject a customer registration
 */
router.delete('/customer-management/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.user.delete({
      where: { id },
    });

    return res.json({
      success: true,
      message: 'Customer registration rejected',
    });
  } catch (error) {
    console.error('Reject customer error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while rejecting customer',
    });
  }
});

module.exports = router;
