# Mobile API Quick Reference

Quick reference card for the most commonly used endpoints.

## Base URL

```
http://localhost:3001/api/v1
```

## Authentication

### Login

```bash
POST /auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Get Current User

```bash
GET /auth/me
Authorization: Bearer {token}
```

## Bookings

### List Bookings

```bash
GET /bookings?status=CONFIRMED&date=2025-12-01
Authorization: Bearer {token}
```

### Get Booking

```bash
GET /bookings/{id}
Authorization: Bearer {token}
```

### Create Booking

```bash
POST /bookings
Authorization: Bearer {token}
{
  "orderNumber": "ORD123",
  "arbetsplatsAddress": "Address",
  "kundName": "Customer",
  "startTime": "2025-12-01T09:00:00Z",
  "endTime": "2025-12-01T17:00:00Z",
  "provningType": "Type",
  "testingType": [],
  "arbetsplatsNumber": "ARB001"
}
```

### Update Status

```bash
PATCH /bookings/{id}/status
Authorization: Bearer {token}
{
  "status": "COMPLETED"
}
```

## Protocols

### List Protocols

```bash
GET /protocols?kundNummer=KUND001
Authorization: Bearer {token}
```

### Search Protocols

```bash
GET /protocols/search/ORD123
Authorization: Bearer {token}
```

### Get Protocol

```bash
GET /protocols/{id}
Authorization: Bearer {token}
```

## Notifications

### Get Unread Count

```bash
GET /notifications/unread-count
Authorization: Bearer {token}
```

### List Notifications

```bash
GET /notifications?isRead=false
Authorization: Bearer {token}
```

### Mark as Read

```bash
PATCH /notifications/{id}/read
Authorization: Bearer {token}
```

### Mark All as Read

```bash
POST /notifications/mark-all-read
Authorization: Bearer {token}
```

## Customers

### Get Customer

```bash
GET /customers/{kundNummer}
Authorization: Bearer {token}
```

### Get Customer Protocols

```bash
GET /customers/{kundNummer}/protocols
Authorization: Bearer {token}
```

## Users

### Update Profile

```bash
PUT /users/{id}
Authorization: Bearer {token}
{
  "name": "New Name",
  "phone": "+46123456789"
}
```

### Change Password

```bash
PUT /users/{id}/password
Authorization: Bearer {token}
{
  "currentPassword": "old",
  "newPassword": "new123"
}
```

## Response Format

### Success

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error

```json
{
  "error": "Error Type",
  "message": "Detailed message"
}
```

## Status Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

## User Roles

- `SUPER_ADMIN` - Full access
- `ADMIN` - Administrative access
- `TESTER` - Can manage bookings/protocols
- `LAB_WORKER` - Can manage lab data
- `CUSTOMER` - Limited to own data
- `CYLINDER` - Can manage cylinders

## Booking Statuses

- `PENDING` - Waiting for confirmation
- `CONFIRMED` - Confirmed booking
- `COMPLETED` - Finished
- `CANCELLED` - Cancelled
- `WAITING` - On waitlist
- `DELETED` - Soft deleted

## Testing with curl

### Login

```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### Get Bookings

```bash
curl http://localhost:3001/api/v1/bookings \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create Booking

```bash
curl -X POST http://localhost:3001/api/v1/bookings \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"orderNumber":"ORD123",...}'
```

## Environment Variables

```env
PORT=3001
DATABASE_URL="postgresql://..."
JWT_SECRET="your-secret"
JWT_EXPIRES_IN="7d"
ALLOWED_ORIGINS="http://localhost:3000"
```

## Common Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run production server
npm start

# Generate Prisma client
npx prisma generate

# Check health
curl http://localhost:3001/health
```
