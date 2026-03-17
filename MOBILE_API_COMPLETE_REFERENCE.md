# Complete Mobile API Reference

## Base URL

```
http://localhost:3001/api/v1
```

## Table of Contents

- [Authentication](#authentication)
- [Admin Dashboard](#admin-dashboard)
- [Bookings](#bookings)
- [Protocols](#protocols)
- [Protocol Submission](#protocol-submission)
- [Customers](#customers)
- [Users](#users)
- [Notifications](#notifications)
- [Cylinders](#cylinders)
- [Events](#events)

---

## Authentication

### Register User (Tester, Customer, Lab Worker, etc.)

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "phone": "+46123456789",
  "kundNummer": "KUND001",  // Required for CUSTOMER role
  "user_role": "TESTER"     // TESTER | CUSTOMER | LAB_WORKER | CYLINDER
}
```

**Response:**

```json
{
  "success": true,
  "message": "Registration successful. Please wait for admin verification.",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe",
      "user_role": "TESTER",
      "isVerified": false
    }
  }
}
```

### Login (All User Types)

```http
POST /auth/login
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
    "accessToken": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

### Refresh Token

```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "your_refresh_token"
}
```

### Get Current User

```http
GET /auth/me
Authorization: Bearer {accessToken}
```

### Logout

```http
POST /auth/logout
Authorization: Bearer {accessToken}
```

---

## Admin Dashboard

### Get Basic Statistics

```http
GET /admin/stats/basic
Authorization: Bearer {accessToken}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "totalProtocols": 1500,
    "totalStaff": 25,
    "draftCount": 10,
    "onlineCount": 5,
    "offlineCount": 20,
    "totalVerifiedUsers": 25
  }
}
```

### Get Comprehensive Statistics

```http
GET /admin/stats
Authorization: Bearer {accessToken}
```

**Response:** (Detailed dashboard statistics including overtime, tests by user, weekly trends, etc.)

### Get All Workers/Staff

```http
GET /admin/workers
Authorization: Bearer {accessToken}
```

### Customer Management (Pending Approvals)

```http
GET /admin/customer-management
Authorization: Bearer {accessToken}
```

### Verify Customer Account

```http
POST /admin/customer-management/:id/verify
Authorization: Bearer {accessToken}
```

### Reject Customer Registration

```http
DELETE /admin/customer-management/:id/reject
Authorization: Bearer {accessToken}
```

---

## Bookings

### Get All Bookings

```http
GET /bookings?status=CONFIRMED&date=2025-12-01&testerId=uuid
Authorization: Bearer {accessToken}
```

**Query Parameters:**

- `status`: PENDING | CONFIRMED | COMPLETED | CANCELLED | WAITING | DELETED
- `date`: ISO date string (YYYY-MM-DD)
- `testerId`: User ID

### Get Booking by ID

```http
GET /bookings/:id
Authorization: Bearer {accessToken}
```

### Create Booking

```http
POST /bookings
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "orderNumber": "ORD123",
  "arbetsplatsAddress": "Address",
  "kundName": "Customer Name",
  "startTime": "2025-12-01T09:00:00Z",
  "endTime": "2025-12-01T17:00:00Z",
  "provningType": "Fabriksprovning",
  "testingType": [],
  "arbetsplatsNumber": "ARB001",
  "kundNummer": "KUND001",
  "testerId": "user-uuid"
}
```

### Update Booking

```http
PUT /bookings/:id
Authorization: Bearer {accessToken}
Content-Type: application/json
```

### Update Booking Status

```http
PATCH /bookings/:id/status
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "status": "COMPLETED"
}
```

### Delete Booking

```http
DELETE /bookings/:id
Authorization: Bearer {accessToken}
```

---

## Protocols

### Get All Protocols

```http
GET /protocols?kundNummer=KUND001&startDate=2025-01-01&endDate=2025-12-31
Authorization: Bearer {accessToken}
```

**Query Parameters:**

- `orderNumber`: string
- `littroNumber`: string
- `kundNummer`: string
- `arbetsplatsNumber`: string
- `startDate`: ISO date
- `endDate`: ISO date
- `deleted`: boolean

### Get Protocol by ID

```http
GET /protocols/:id
Authorization: Bearer {accessToken}
```

### Search Protocols

```http
GET /protocols/search/:query
Authorization: Bearer {accessToken}
```

### Create Protocol

```http
POST /protocols
Authorization: Bearer {accessToken}
Content-Type: application/json
```

### Update Protocol

```http
PUT /protocols/:id
Authorization: Bearer {accessToken}
```

### Delete Protocol (Soft Delete)

```http
DELETE /protocols/:id
Authorization: Bearer {accessToken}
```

---

## Protocol Submission

### Submit Protocol with PDF Generation

```http
POST /protocol-submission
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "formData": {
    "userId": "user-uuid",
    "orderNumber": "ORD123",
    "littroNumber": "L123",
    "kundNummer": "KUND001",
    "kundName": "Customer Name",
    "arbetsplatsNumber": "ARB001",
    "arbetsplatsAddress": "Site Address",
    "provningType": "Fabriksprovning",
    "produktName": "Product Name",
    "vct": "0.50",
    "dMax": "8MM",
    "lufthalt": "4",
    "cementType": "CEM II",
    "recipientEmails": ["recipient@example.com"],
    "testingType": [...],
    "lassData": {
      "lass1": {
        "foljesedelNummer": "F123",
        "bilNr": "ABC123",
        "lasstorlek": "8",
        "leverandeFabrik": "Factory Name",
        "tryckKub": {
          "checked": true,
          "entries": [{ "value": "6" }]
        }
      }
    },
    "provtagningsdatum": "2025-12-01T10:00:00Z",
    "startTime": "09:00",
    "endTime": "15:30",
    "createdBy": "Tester Name",
    "extraInfo": "Additional notes"
  },
  "signatureData": "data:image/png;base64,...",
  "imageFiles": [],
  "bookingId": "booking-uuid"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Protocol submitted successfully",
  "data": {
    "message": "Success",
    "id": "protocol-uuid",
    "orderNumber": "ORD123",
    "updated": false,
    "created": true
  }
}
```

### Save Protocol as Draft

```http
POST /protocol-submission/draft
Authorization: Bearer {accessToken}
Content-Type: application/json
```

---

## Customers

### Search Customer

```http
GET /customers/search?littroNumber=L123
GET /customers/search?arbetsplatsNumber=ARB001
GET /customers/search?kundNummer=KUND001
GET /customers/search?kundName=CustomerName
Authorization: Bearer {accessToken}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "customer-uuid",
    "kundNummer": "KUND001",
    "kundName": "Customer Name",
    "arbetsplatsNumber": "ARB001",
    "arbetsplatsAddress": "Site Address"
  }
}
```

### Get All Customers (Paginated)

```http
GET /customers?page=1&limit=25
Authorization: Bearer {accessToken}
```

### Get Customer by kundNummer

```http
GET /customers/:kundNummer
Authorization: Bearer {accessToken}
```

### Get Customer Protocols

```http
GET /customers/:kundNummer/protocols
Authorization: Bearer {accessToken}
```

### Get Customer Events

```http
GET /customers/:kundNummer/events
Authorization: Bearer {accessToken}
```

---

## Users

### Get All Users (Admin Only)

```http
GET /users?role=TESTER&isVerified=true
Authorization: Bearer {accessToken}
```

### Get User by ID

```http
GET /users/:id
Authorization: Bearer {accessToken}
```

### Update User Profile

```http
PUT /users/:id
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "name": "Updated Name",
  "phone": "+46987654321",
  "information": "Additional info"
}
```

### Change Password

```http
PUT /users/:id/password
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

### Get User Bookings

```http
GET /users/:id/bookings
Authorization: Bearer {accessToken}
```

---

## Notifications

### Get Notifications

```http
GET /notifications?isRead=false&type=INFO&limit=50
Authorization: Bearer {accessToken}
```

**Query Parameters:**

- `isRead`: boolean
- `type`: INFO | SUCCESS | WARNING | ERROR
- `limit`: number (default: 50)

### Get Unread Count

```http
GET /notifications/unread-count
Authorization: Bearer {accessToken}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "count": 5
  }
}
```

### Mark Notification as Read

```http
PATCH /notifications/:id/read
Authorization: Bearer {accessToken}
```

### Mark All as Read

```http
POST /notifications/mark-all-read
Authorization: Bearer {accessToken}
```

### Delete Notification

```http
DELETE /notifications/:id
Authorization: Bearer {accessToken}
```

---

## Cylinders

### Get All Cylinders

```http
GET /cylinders?kundName=Customer&littroNumber=L123&startDate=2025-01-01&endDate=2025-12-31
Authorization: Bearer {accessToken}
```

### Get Cylinder by ID

```http
GET /cylinders/:id
Authorization: Bearer {accessToken}
```

### Create Cylinder Record

```http
POST /cylinders
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "kundName": "Customer Name",
  "littroNumber": "L123",
  "cylinderDatum": "2025-12-01T10:00:00Z",
  "uploadedImages": [],
  "imageFiles": []
}
```

### Update Cylinder

```http
PUT /cylinders/:id
Authorization: Bearer {accessToken}
```

### Delete Cylinder

```http
DELETE /cylinders/:id
Authorization: Bearer {accessToken}
```

---

## Events

### Get All Events

```http
GET /events?kundNummer=KUND001&startDate=2025-01-01&endDate=2025-12-31&status=pending
Authorization: Bearer {accessToken}
```

### Get Event by ID

```http
GET /events/:id
Authorization: Bearer {accessToken}
```

### Create Event

```http
POST /events
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "kundNummer": "KUND001",
  "arbetsplatsNumber": "ARB001",
  "orderNumber": "ORD123",
  "littroNumber": "L123",
  "fabrik": "Factory Name",
  "bilNummer": "ABC123",
  "eventDate": "2025-12-01T10:00:00Z",
  "comment": "Event description",
  "status": "pending",
  "eventType": "nyHandelse"
}
```

### Update Event

```http
PUT /events/:id
Authorization: Bearer {accessToken}
```

### Delete Event

```http
DELETE /events/:id
Authorization: Bearer {accessToken}
```

---

## Error Responses

All endpoints return consistent error responses:

```json
{
  "error": "Error Type",
  "message": "Detailed error message"
}
```

**Common Status Codes:**

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (not authenticated)
- `403` - Forbidden (authenticated but not authorized)
- `404` - Not Found
- `500` - Internal Server Error

---

## Rate Limiting

- **Limit**: 100 requests per 15 minutes per IP address
- **Response when exceeded**:

```json
{
  "error": "Too many requests",
  "message": "Too many requests from this IP, please try again later."
}
```

---

## Authentication Header

All authenticated endpoints require:

```
Authorization: Bearer {your_jwt_token}
```

---

## User Roles and Permissions

| Role        | Description           | Permissions                              |
| ----------- | --------------------- | ---------------------------------------- |
| SUPER_ADMIN | Full system access    | All operations                           |
| ADMIN       | Administrative access | Most operations except super admin tasks |
| TESTER      | Field tester          | Create/edit protocols, bookings          |
| LAB_WORKER  | Laboratory worker     | Manage lab data, protocols               |
| CUSTOMER    | Client access         | View own protocols and data              |
| CYLINDER    | Cylinder management   | Manage cylinder records                  |

---

## Booking Statuses

- `PENDING` - Awaiting confirmation
- `CONFIRMED` - Confirmed booking
- `COMPLETED` - Finished
- `CANCELLED` - Cancelled
- `WAITING` - On waitlist
- `DELETED` - Soft deleted

---

## Protocol Statuses

- `DRAFT` - Work in progress
- `SUBMITTED` - Finalized and submitted

---

## Mobile Integration Examples

### React Native

```javascript
import ApiService from './services/api';

// Login
const { data } = await ApiService.login(email, password);

// Get bookings
const bookings = await ApiService.getBookings({ status: 'CONFIRMED' });

// Submit protocol
const result = await ApiService.submitProtocol(protocolData);
```

### Flutter

```dart
final apiService = ApiService();

// Login
final loginData = await apiService.login(email, password);

// Get bookings
final bookings = await apiService.getBookings();

// Submit protocol
final result = await apiService.submitProtocol(protocolData);
```

---

## Support

For API issues or questions:

- Check INTEGRATION_GUIDE.md for protocol submission setup
- Review SETUP_GUIDE.md for initial configuration
- See README.md for overview and getting started

---

**Last Updated**: 2025-11-30
**API Version**: 1.0.0
