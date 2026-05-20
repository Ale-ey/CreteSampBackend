# HM API

A RESTful API server built with Node.js and Express for the Digital Provprotokoll mobile application. This API provides JWT-based authentication and access to all core functionalities of the Digital Provprotokoll system.

## Features

- JWT-based authentication (better for mobile apps than session cookies)
- Role-based access control (RBAC)
- RESTful API design
- Direct Prisma database access (same database as the main application)
- Security middleware (Helmet, CORS, Rate Limiting)
- Comprehensive error handling
- Request validation with Joi
- Mobile-optimized responses

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database ORM**: Prisma Client
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: Joi
- **Security**: Helmet, CORS, express-rate-limit
- **Password Hashing**: bcryptjs

## Prerequisites

- Node.js 18.x or higher
- PostgreSQL database (same as main application)
- npm or yarn package manager

## Installation

1. Navigate to the hm-api directory:

```bash
cd hm-api
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp .env.example .env
```

4. Edit the `.env` file with your configuration:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database (use the same DATABASE_URL from your main project)
DATABASE_URL="your_postgresql_connection_string"
DIRECT_URL="your_direct_connection_string"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="7d"
JWT_REFRESH_EXPIRES_IN="30d"

# API Configuration
API_PREFIX="/api/v1"
ALLOWED_ORIGINS="http://localhost:3000,https://yourmobileapp.com"
```

5. Generate Prisma Client (if not already done):

```bash
npx prisma generate
```

## Running the Server

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will start on `http://localhost:3001` (or the port specified in your .env file).

## API Endpoints

### Base URL

```
http://localhost:3001/api/v1
```

### Health Check

```
GET /health
```

### Authentication Endpoints

#### Login

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe",
      "user_role": "TESTER",
      "isVerified": true
    },
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token"
  }
}
```

#### Register (Customer)

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "customer@example.com",
  "password": "password123",
  "name": "Customer Name",
  "phone": "+46123456789",
  "kundNummer": "KUND001"
}
```

#### Refresh Token

```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "your_refresh_token"
}
```

#### Get Current User

```http
GET /api/v1/auth/me
Authorization: Bearer {accessToken}
```

#### Logout

```http
POST /api/v1/auth/logout
Authorization: Bearer {accessToken}
```

### Booking Endpoints

#### Get All Bookings

```http
GET /api/v1/bookings
Authorization: Bearer {accessToken}

Query Parameters:
- status: PENDING | CONFIRMED | COMPLETED | CANCELLED | WAITING | DELETED
- date: ISO date string
- testerId: User ID
```

#### Get Booking by ID

```http
GET /api/v1/bookings/:id
Authorization: Bearer {accessToken}
```

#### Create Booking

```http
POST /api/v1/bookings
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "orderNumber": "ORD123",
  "arbetsplatsAddress": "Address",
  "kundName": "Customer Name",
  "startTime": "2025-12-01T09:00:00Z",
  "endTime": "2025-12-01T17:00:00Z",
  "provningType": "Type",
  "testingType": [],
  "arbetsplatsNumber": "ARB001"
}
```

#### Update Booking

```http
PUT /api/v1/bookings/:id
Authorization: Bearer {accessToken}
```

#### Update Booking Status

```http
PATCH /api/v1/bookings/:id/status
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "status": "CONFIRMED"
}
```

#### Delete Booking

```http
DELETE /api/v1/bookings/:id
Authorization: Bearer {accessToken}
```

### Protocol Endpoints

#### Get All Protocols

```http
GET /api/v1/protocols
Authorization: Bearer {accessToken}

Query Parameters:
- orderNumber: string
- littroNumber: string
- kundNummer: string
- arbetsplatsNumber: string
- startDate: ISO date
- endDate: ISO date
- deleted: boolean
```

#### Get Protocol by ID

```http
GET /api/v1/protocols/:id
Authorization: Bearer {accessToken}
```

#### Search Protocols

```http
GET /api/v1/protocols/search/:query
Authorization: Bearer {accessToken}
```

#### Create Protocol

```http
POST /api/v1/protocols
Authorization: Bearer {accessToken}
```

#### Update Protocol

```http
PUT /api/v1/protocols/:id
Authorization: Bearer {accessToken}
```

#### Delete Protocol (Soft Delete)

```http
DELETE /api/v1/protocols/:id
Authorization: Bearer {accessToken}
```

### Customer Endpoints

#### Get All Customers

```http
GET /api/v1/customers
Authorization: Bearer {accessToken}
```

#### Get Customer by kundNummer

```http
GET /api/v1/customers/:kundNummer
Authorization: Bearer {accessToken}
```

#### Get Customer Protocols

```http
GET /api/v1/customers/:kundNummer/protocols
Authorization: Bearer {accessToken}
```

#### Get Customer Events

```http
GET /api/v1/customers/:kundNummer/events
Authorization: Bearer {accessToken}
```

### User Endpoints

#### Get All Users (Admin)

```http
GET /api/v1/users
Authorization: Bearer {accessToken}

Query Parameters:
- role: SUPER_ADMIN | ADMIN | TESTER | LAB_WORKER | CUSTOMER | CYLINDER
- isVerified: boolean
```

#### Get User by ID

```http
GET /api/v1/users/:id
Authorization: Bearer {accessToken}
```

#### Update User Profile

```http
PUT /api/v1/users/:id
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "name": "Updated Name",
  "phone": "+46987654321"
}
```

#### Change Password

```http
PUT /api/v1/users/:id/password
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

#### Get User Bookings

```http
GET /api/v1/users/:id/bookings
Authorization: Bearer {accessToken}
```

### Notification Endpoints

#### Get Notifications

```http
GET /api/v1/notifications
Authorization: Bearer {accessToken}

Query Parameters:
- isRead: boolean
- type: INFO | SUCCESS | WARNING | ERROR
- limit: number (default: 50)
```

#### Get Unread Count

```http
GET /api/v1/notifications/unread-count
Authorization: Bearer {accessToken}
```

#### Mark as Read

```http
PATCH /api/v1/notifications/:id/read
Authorization: Bearer {accessToken}
```

#### Mark All as Read

```http
POST /api/v1/notifications/mark-all-read
Authorization: Bearer {accessToken}
```

#### Delete Notification

```http
DELETE /api/v1/notifications/:id
Authorization: Bearer {accessToken}
```

### Cylinder Endpoints

#### Get All Cylinders

```http
GET /api/v1/cylinders
Authorization: Bearer {accessToken}

Query Parameters:
- kundName: string
- littroNumber: string
- startDate: ISO date
- endDate: ISO date
```

#### Get Cylinder by ID

```http
GET /api/v1/cylinders/:id
Authorization: Bearer {accessToken}
```

#### Create Cylinder

```http
POST /api/v1/cylinders
Authorization: Bearer {accessToken}
```

#### Update Cylinder

```http
PUT /api/v1/cylinders/:id
Authorization: Bearer {accessToken}
```

#### Delete Cylinder

```http
DELETE /api/v1/cylinders/:id
Authorization: Bearer {accessToken}
```

### Event Endpoints

#### Get All Events

```http
GET /api/v1/events
Authorization: Bearer {accessToken}

Query Parameters:
- kundNummer: string
- startDate: ISO date
- endDate: ISO date
- status: string
- eventType: string
```

#### Get Event by ID

```http
GET /api/v1/events/:id
Authorization: Bearer {accessToken}
```

#### Create Event

```http
POST /api/v1/events
Authorization: Bearer {accessToken}
```

#### Update Event

```http
PUT /api/v1/events/:id
Authorization: Bearer {accessToken}
```

#### Delete Event

```http
DELETE /api/v1/events/:id
Authorization: Bearer {accessToken}
```

## Authentication

All endpoints (except `/health`, `/api/v1/auth/login`, and `/api/v1/auth/register`) require authentication.

Include the JWT token in the Authorization header:

```
Authorization: Bearer {your_jwt_token}
```

## Role-Based Access Control

Different endpoints require different roles:

- **SUPER_ADMIN**: Full access to all endpoints
- **ADMIN**: Administrative access
- **TESTER**: Can manage bookings and protocols
- **LAB_WORKER**: Can manage protocols and lab data
- **CUSTOMER**: Limited access to own data
- **CYLINDER**: Can manage cylinder records

## Error Responses

All errors follow this format:

```json
{
  "error": "Error type",
  "message": "Detailed error message"
}
```

Common HTTP status codes:

- `200`: Success
- `201`: Created
- `400`: Bad Request (validation error)
- `401`: Unauthorized (not authenticated)
- `403`: Forbidden (authenticated but not authorized)
- `404`: Not Found
- `500`: Internal Server Error

## Rate Limiting

The API is rate-limited to 100 requests per 15 minutes per IP address.

## Security Features

- Helmet.js for security headers
- CORS protection
- Rate limiting
- JWT token expiration
- Password hashing with bcrypt
- Input validation with Joi
- Role-based access control

## Development

### Project Structure

```
hm-api/
├── src/
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── booking.routes.js
│   │   ├── protocol.routes.js
│   │   ├── customer.routes.js
│   │   ├── user.routes.js
│   │   ├── notification.routes.js
│   │   ├── cylinder.routes.js
│   │   └── event.routes.js
│   ├── utils/
│   │   └── jwt.util.js
│   └── server.js
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Deployment

### Using PM2 (Recommended for Production)

```bash
npm install -g pm2
pm2 start src/server.js --name hm-api
pm2 save
pm2 startup
```

### Using Docker

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3001
CMD ["node", "src/server.js"]
```

Build and run:

```bash
docker build -t hm-api .
docker run -p 3001:3001 --env-file .env hm-api
```

## Testing

Test the API with tools like:

- Postman
- Insomnia
- curl
- Thunder Client (VS Code extension)

Example curl request:

```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

## Support

For issues or questions, please contact the development team.

## License

Private and confidential. All rights reserved.
#   C r e t e S a m p B a c k e n d  
 