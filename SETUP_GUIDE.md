# Mobile API Setup Guide

This guide will walk you through setting up the Mobile API for the Digital Provprotokoll application.

## Prerequisites

Before you begin, ensure you have:

- Node.js 18.x or higher installed
- Access to the PostgreSQL database (same as main application)
- npm or yarn package manager
- A code editor (VS Code recommended)

## Step-by-Step Setup

### Step 1: Install Dependencies

Navigate to the mobile-api directory and install dependencies:

```bash
cd mobile-api
npm install
```

### Step 2: Configure Environment Variables

1. Copy the example environment file:

```bash
cp .env.example .env
```

2. Open `.env` in your editor and configure the following:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration
# IMPORTANT: Use the SAME database connection as your main application
DATABASE_URL="postgresql://user:password@host:5432/database?schema=public"
DIRECT_URL="postgresql://user:password@host:5432/database?schema=public"

# JWT Configuration
# IMPORTANT: Change this to a secure random string in production
JWT_SECRET="your-super-secret-jwt-key-min-32-characters-long"
JWT_EXPIRES_IN="7d"
JWT_REFRESH_EXPIRES_IN="30d"

# API Configuration
API_PREFIX="/api/v1"
# Add your mobile app domains here (comma-separated)
ALLOWED_ORIGINS="http://localhost:3000,http://localhost:19000,http://localhost:19006"

# File Upload Configuration (optional)
MAX_FILE_SIZE=10485760
UPLOAD_DIR="./uploads"
```

### Step 3: Generate JWT Secret

For production, generate a secure JWT secret:

```bash
# Using Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Or using OpenSSL
openssl rand -hex 64
```

Copy the generated string and paste it as your `JWT_SECRET` in the `.env` file.

### Step 4: Verify Database Connection

The mobile API uses Prisma, which should already be configured in your main project. Verify the Prisma client is generated:

```bash
# From the root of your main project
npx prisma generate
```

### Step 5: Test the API

Start the development server:

```bash
npm run dev
```

You should see output like:

```
🚀 Mobile API server running on port 3001
📱 API endpoint: http://localhost:3001/api/v1
🏥 Health check: http://localhost:3001/health
🌍 Environment: development
```

### Step 6: Verify Health Check

Open your browser or use curl to test the health endpoint:

```bash
curl http://localhost:3001/health
```

Expected response:

```json
{
  "status": "ok",
  "timestamp": "2025-11-30T...",
  "service": "Digital Provprotokoll Mobile API"
}
```

### Step 7: Test Authentication

Test the login endpoint with an existing user:

```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

If successful, you'll receive:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {...},
    "accessToken": "jwt_token_here",
    "refreshToken": "refresh_token_here"
  }
}
```

## Common Issues and Solutions

### Issue 1: Port Already in Use

**Error**: `EADDRINUSE: address already in use :::3001`

**Solution**: Either kill the process using port 3001 or change the PORT in your `.env` file:

```bash
# Find process using port 3001
# Windows
netstat -ano | findstr :3001

# macOS/Linux
lsof -i :3001

# Kill the process or change PORT in .env
PORT=3002
```

### Issue 2: Database Connection Error

**Error**: `Can't reach database server`

**Solution**: Verify your DATABASE_URL is correct:

1. Check the connection string format
2. Ensure the database is running
3. Test connection from main application first
4. Make sure you're using the same DATABASE_URL as the main project

### Issue 3: JWT Secret Error

**Error**: `JWT_SECRET is not defined`

**Solution**: Ensure your `.env` file is in the mobile-api directory and JWT_SECRET is set.

### Issue 4: Module Not Found

**Error**: `Cannot find module '@prisma/client'`

**Solution**:

```bash
# From your main project root
npx prisma generate

# Then from mobile-api directory
npm install
```

## Testing with Postman

### Import Collection

1. Open Postman
2. Click "Import"
3. Create a new collection named "Digital Provprotokoll Mobile API"
4. Add a variable `baseUrl` with value `http://localhost:3001/api/v1`

### Set Up Authentication

1. Create a request: POST `{{baseUrl}}/auth/login`
2. Set body (JSON):

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

3. In Tests tab, add:

```javascript
if (pm.response.code === 200) {
  const response = pm.response.json();
  pm.environment.set('accessToken', response.data.accessToken);
  pm.environment.set('refreshToken', response.data.refreshToken);
}
```

4. For other requests, add Authorization header:
   - Type: Bearer Token
   - Token: `{{accessToken}}`

## Production Deployment

### Option 1: PM2 (Recommended)

```bash
# Install PM2 globally
npm install -g pm2

# Start the API with PM2
cd mobile-api
pm2 start src/server.js --name mobile-api

# Save PM2 configuration
pm2 save

# Set PM2 to start on system boot
pm2 startup
```

### Option 2: Docker

Create a Dockerfile in the mobile-api directory:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application files
COPY . .

# Expose port
EXPOSE 3001

# Start the application
CMD ["node", "src/server.js"]
```

Build and run:

```bash
docker build -t mobile-api .
docker run -p 3001:3001 --env-file .env mobile-api
```

### Option 3: Systemd Service (Linux)

Create `/etc/systemd/system/mobile-api.service`:

```ini
[Unit]
Description=Digital Provprotokoll Mobile API
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/mobile-api
Environment=NODE_ENV=production
ExecStart=/usr/bin/node src/server.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Enable and start:

```bash
sudo systemctl enable mobile-api
sudo systemctl start mobile-api
```

## Security Checklist for Production

- [ ] Change JWT_SECRET to a strong random value
- [ ] Set NODE_ENV=production
- [ ] Update ALLOWED_ORIGINS to include only your production domains
- [ ] Use HTTPS (not HTTP) for all API calls
- [ ] Enable firewall and only allow necessary ports
- [ ] Keep dependencies updated: `npm audit` and `npm update`
- [ ] Implement request logging for monitoring
- [ ] Set up error tracking (e.g., Sentry)
- [ ] Configure rate limiting appropriately for production traffic
- [ ] Use environment-specific database credentials
- [ ] Enable database connection pooling for better performance

## Monitoring

### Check API Status

```bash
# Health check
curl http://localhost:3001/health

# Check if running with PM2
pm2 status

# View logs
pm2 logs mobile-api

# View real-time logs
tail -f logs/api.log
```

### Performance Monitoring

Consider integrating:

- New Relic
- DataDog
- Application Insights
- Prometheus + Grafana

## Next Steps

1. Set up your mobile application to connect to the API
2. Review the API_DOCUMENTATION.md for complete endpoint reference
3. Implement error handling in your mobile app
4. Set up monitoring and logging
5. Configure backup and disaster recovery

## Support

If you encounter issues:

1. Check the logs: `pm2 logs mobile-api` or check console output
2. Verify environment variables are set correctly
3. Ensure database is accessible
4. Check network connectivity
5. Review error messages in the API response

For additional help, contact the development team.
