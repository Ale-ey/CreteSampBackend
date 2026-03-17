const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin
let serviceAccount;
let firebaseInitialized = false;

// Try to load from environment variable first (for production)
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  try {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    console.log('✅ Firebase credentials loaded from environment variable');
  } catch (error) {
    console.error(
      '❌ Failed to parse FIREBASE_SERVICE_ACCOUNT from env:',
      error
    );
  }
}

// Fallback to local file (for development)
if (!serviceAccount) {
  try {
    serviceAccount = require(
      path.join(
        __dirname,
        '../../cretesamp-a1440-firebase-adminsdk-fbsvc-6ba6595063.json'
      )
    );
    console.log('✅ Firebase credentials loaded from local file');
  } catch (error) {
    console.warn(
      '⚠️  Firebase credentials not found. Push notifications will be disabled.'
    );
    console.warn(
      '⚠️  To enable push notifications, set FIREBASE_SERVICE_ACCOUNT environment variable.'
    );
  }
}

// Only initialize if credentials are available
if (serviceAccount) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    firebaseInitialized = true;
    console.log('✅ Firebase Admin initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin:', error);
  }
}

/**
 * Send push notification to a specific user
 * @param {string} deviceToken - User's FCM device token
 * @param {object} notification - Notification data
 * @param {string} notification.title - Notification title
 * @param {string} notification.body - Notification body
 * @param {object} data - Additional data payload
 */
async function sendPushNotification(deviceToken, notification, data = {}) {
  if (!firebaseInitialized) {
    console.log('⚠️  Firebase not initialized, skipping push notification');
    return null;
  }

  if (!deviceToken) {
    console.log('No device token provided, skipping push notification');
    return null;
  }

  try {
    const message = {
      notification: {
        title: notification.title,
        body: notification.body,
      },
      data: {
        ...data,
        // Convert all data values to strings (FCM requirement)
        ...Object.keys(data).reduce((acc, key) => {
          acc[key] = String(data[key]);
          return acc;
        }, {}),
      },
      token: deviceToken,
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          priority: 'high',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
    };

    const response = await admin.messaging().send(message);
    console.log('Successfully sent push notification:', response);
    return response;
  } catch (error) {
    console.error('Error sending push notification:', error);

    // If token is invalid, return error so it can be handled
    if (
      error.code === 'messaging/invalid-registration-token' ||
      error.code === 'messaging/registration-token-not-registered'
    ) {
      throw new Error('Invalid device token');
    }

    throw error;
  }
}

/**
 * Send push notification to multiple users
 * @param {Array<string>} deviceTokens - Array of FCM device tokens
 * @param {object} notification - Notification data
 * @param {object} data - Additional data payload
 */
async function sendPushNotificationToMultiple(
  deviceTokens,
  notification,
  data = {}
) {
  if (!firebaseInitialized) {
    console.log('⚠️  Firebase not initialized, skipping push notifications');
    return { successCount: 0, failureCount: 0 };
  }

  const validTokens = deviceTokens.filter((token) => token && token.length > 0);

  if (validTokens.length === 0) {
    console.log('No valid device tokens provided, skipping push notifications');
    return { successCount: 0, failureCount: 0 };
  }

  try {
    const message = {
      notification: {
        title: notification.title,
        body: notification.body,
      },
      data: {
        ...Object.keys(data).reduce((acc, key) => {
          acc[key] = String(data[key]);
          return acc;
        }, {}),
      },
      tokens: validTokens,
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          priority: 'high',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
    };

    const response = await admin.messaging().sendEachForMulticast(message);
    console.log(
      `Successfully sent ${response.successCount} push notifications`
    );
    console.log(`Failed to send ${response.failureCount} push notifications`);

    return {
      successCount: response.successCount,
      failureCount: response.failureCount,
      responses: response.responses,
    };
  } catch (error) {
    console.error('Error sending push notifications:', error);
    throw error;
  }
}

module.exports = {
  sendPushNotification,
  sendPushNotificationToMultiple,
};
