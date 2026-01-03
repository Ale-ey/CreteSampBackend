const express = require('express');
const { authenticateToken } = require('../middleware/auth.middleware');
const prisma = require('../config/database');
const { sendPushNotification } = require('../services/pushNotification.service');

const router = express.Router();

router.use(authenticateToken);

/**
 * GET /api/v1/notifications
 * Get user's notifications
 */
router.get('/', async (req, res) => {
  try {
    const { isRead, type, limit = 50 } = req.query;

    const where = {
      OR: [
        { userId: req.user.id },
        { userId: null } // Global notifications
      ]
    };

    if (isRead !== undefined) {
      where.isRead = isRead === 'true';
    }

    if (type) {
      where.type = type;
    }

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      },
      take: parseInt(limit)
    });

    return res.json({
      success: true,
      data: { notifications },
      count: notifications.length
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching notifications'
    });
  }
});

/**
 * GET /api/v1/notifications/unread-count
 * Get count of unread notifications
 */
router.get('/unread-count', async (req, res) => {
  try {
    const count = await prisma.notification.count({
      where: {
        OR: [
          { userId: req.user.id },
          { userId: null }
        ],
        isRead: false
      }
    });

    return res.json({
      success: true,
      data: { count }
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while fetching unread count'
    });
  }
});

/**
 * PATCH /api/v1/notifications/:id/read
 * Mark notification as read
 */
router.patch('/:id/read', async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await prisma.notification.findUnique({
      where: { id }
    });

    if (!notification) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Notification not found'
      });
    }

    // Check permission
    if (notification.userId && notification.userId !== req.user.id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to update this notification'
      });
    }

    const updatedNotification = await prisma.notification.update({
      where: { id },
      data: { isRead: true }
    });

    return res.json({
      success: true,
      message: 'Notification marked as read',
      data: { notification: updatedNotification }
    });
  } catch (error) {
    console.error('Mark notification read error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while updating notification'
    });
  }
});

/**
 * POST /api/v1/notifications
 * Create a new notification and send push notification
 */
router.post('/', async (req, res) => {
  try {
    const { title, message, type, userId, metadata } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Title and message are required'
      });
    }

    // Create notification in database
    const notification = await prisma.notification.create({
      data: {
        title,
        message,
        type: type || 'INFO',
        userId: userId || null,
        metadata: metadata || null
      }
    });

    // Send push notification if user has deviceToken
    if (userId) {
      try {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { deviceToken: true }
        });

        if (user && user.deviceToken) {
          await sendPushNotification(
            user.deviceToken,
            { title, body: message },
            metadata || {}
          );
          console.log(`Push notification sent to user ${userId}`);
        }
      } catch (pushError) {
        console.error('Failed to send push notification:', pushError);
        // Continue even if push fails - notification is saved in DB
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      data: { notification }
    });
  } catch (error) {
    console.error('Create notification error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while creating notification'
    });
  }
});

/**
 * POST /api/v1/notifications/mark-all-read
 * Mark all user's notifications as read
 */
router.post('/mark-all-read', async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: {
        OR: [
          { userId: req.user.id },
          { userId: null }
        ],
        isRead: false
      },
      data: {
        isRead: true
      }
    });

    return res.json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('Mark all read error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while updating notifications'
    });
  }
});

/**
 * DELETE /api/v1/notifications/:id
 * Delete notification
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await prisma.notification.findUnique({
      where: { id }
    });

    if (!notification) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Notification not found'
      });
    }

    // Check permission
    if (notification.userId && notification.userId !== req.user.id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to delete this notification'
      });
    }

    await prisma.notification.delete({
      where: { id }
    });

    return res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Delete notification error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while deleting notification'
    });
  }
});

module.exports = router;
