const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const bookingRoutes = require('./routes/booking.routes');
const protocolRoutes = require('./routes/protocol.routes');
const customerRoutes = require('./routes/customer.routes');
const userRoutes = require('./routes/user.routes');
const notificationRoutes = require('./routes/notification.routes');
const cylinderRoutes = require('./routes/cylinder.routes');
const eventRoutes = require('./routes/event.routes');
const adminRoutes = require('./routes/admin.routes');
const protocolSubmissionRoutes = require('./routes/protocol-submission.routes');
const emailRoutes = require('./routes/email.routes');
const productRoutes = require('./routes/product.routes');
const recipientRoutes = require('./routes/recipient.routes');
const orderRoutes = require('./routes/order.routes');
const scheduledTestsRoutes = require('./routes/scheduled-tests.routes');

const app = express();
const PORT = process.env.PORT || 3001;
const API_PREFIX = process.env.API_PREFIX || '/api/v1';

// Security middleware
app.use(helmet());

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) {
      return callback(null, true);
    }

    const allowedOrigins = process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(',')
      : ['http://localhost:3000'];

    // Allow mobile app origins (Capacitor, Ionic, Cordova)
    const mobileOrigins = [
      'capacitor://localhost',
      'ionic://localhost',
      'http://localhost',
      'https://localhost',
      'https://heidelberg-materials.composerforce.com',
      'https://mobile.hmbetongprover.se',
    ];

    const allAllowedOrigins = [...allowedOrigins, ...mobileOrigins];

    if (
      allAllowedOrigins.indexOf(origin) !== -1 ||
      origin.startsWith('http://localhost')
    ) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
};
app.use(cors(corsOptions));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
app.use(morgan('combined'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Digital Provprotokoll Mobile API',
  });
});

// API root endpoint
app.get(API_PREFIX, (req, res) => {
  res.json({
    message: 'Digital Provprotokoll Mobile API',
    version: '1.0.0',
    endpoints: {
      auth: `${API_PREFIX}/auth`,
      bookings: `${API_PREFIX}/bookings`,
      protocols: `${API_PREFIX}/protocols`,
      customers: `${API_PREFIX}/customers`,
      users: `${API_PREFIX}/users`,
      notifications: `${API_PREFIX}/notifications`,
      cylinders: `${API_PREFIX}/cylinders`,
      events: `${API_PREFIX}/events`,
      admin: `${API_PREFIX}/admin`,
      protocolSubmission: `${API_PREFIX}/protocol-submission`,
      emails: `${API_PREFIX}/emails`,
      products: `${API_PREFIX}/products`,
      recipients: `${API_PREFIX}/recipients`,
      orders: `${API_PREFIX}/orders`,
      scheduledTests: `${API_PREFIX}/scheduled-tests`,
    },
    health: '/health',
  });
});

// API Routes
app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/bookings`, bookingRoutes);
app.use(`${API_PREFIX}/protocols`, protocolRoutes);
app.use(`${API_PREFIX}/customers`, customerRoutes);
app.use(`${API_PREFIX}/users`, userRoutes);
app.use(`${API_PREFIX}/notifications`, notificationRoutes);
app.use(`${API_PREFIX}/cylinders`, cylinderRoutes);
app.use(`${API_PREFIX}/events`, eventRoutes);
app.use(`${API_PREFIX}/admin`, adminRoutes);
app.use(`${API_PREFIX}/protocol-submission`, protocolSubmissionRoutes);
app.use(`${API_PREFIX}/emails`, emailRoutes);
app.use(`${API_PREFIX}/products`, productRoutes);
app.use(`${API_PREFIX}/recipients`, recipientRoutes);
app.use(`${API_PREFIX}/orders`, orderRoutes);
app.use(`${API_PREFIX}/scheduled-tests`, scheduledTestsRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Mobile API server running on port ${PORT}`);
  console.log(`📱 API endpoint: http://localhost:${PORT}${API_PREFIX}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
