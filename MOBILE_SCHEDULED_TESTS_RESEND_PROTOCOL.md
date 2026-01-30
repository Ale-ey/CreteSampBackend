# Mobile Integration Guide: Scheduled Tests & Resend Protocol

This document covers two new API features for mobile integration:
1. **Scheduled Tests** - Testers can view their upcoming scheduled sampling tests
2. **Resend Protocol** - Users can resend a protocol PDF to any email address

---

## 1. Scheduled Tests API

Allows testers to view their scheduled sampling tests created via the admin sampler-planning feature.

### Authentication
All endpoints require authentication via Bearer token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

### Endpoints

#### GET `/api/v1/scheduled-tests`
Get all scheduled tests for the logged-in tester.

**Query Parameters (all optional):**
| Parameter | Type | Description |
|-----------|------|-------------|
| `date` | string | Specific date (YYYY-MM-DD) |
| `startDate` | string | Start of date range (YYYY-MM-DD) |
| `endDate` | string | End of date range (YYYY-MM-DD) |
| `status` | string | Filter by status: `active` or `cancelled` |

**Response:**
```json
{
  "success": true,
  "data": {
    "scheduledTests": [
      {
        "id": "uuid",
        "samplerId": 1,
        "samplerName": "Lars Sundesson",
        "date": "2025-01-30",
        "startTime": "07:00",
        "endTime": "15:00",
        "workplaceNumber": "APL-001",
        "customerName": "Byggföretag AB",
        "orderNumber": "ORD-12345",
        "address": "Storgatan 1, Stockholm",
        "location": "Hammarby",
        "samplingType": "construction",
        "tests": [
          { "name": "Tryckhållfasthet", "quantity": 3 },
          { "name": "Frostbeständighet", "quantity": 2 }
        ],
        "comment": "Kontakta platschef vid ankomst",
        "status": "active",
        "createdAt": "2025-01-28T10:00:00.000Z"
      }
    ]
  },
  "count": 1
}
```

---

#### GET `/api/v1/scheduled-tests/today`
Get today's scheduled tests for the logged-in tester.

**Response:** Same format as above, filtered to today's date only.

---

#### GET `/api/v1/scheduled-tests/week`
Get the next 7 days of scheduled tests, grouped by date.

**Response:**
```json
{
  "success": true,
  "data": {
    "scheduledTests": [...],
    "groupedByDate": {
      "2025-01-30": [
        { "id": "...", "startTime": "07:00", ... },
        { "id": "...", "startTime": "13:00", ... }
      ],
      "2025-01-31": [
        { "id": "...", "startTime": "08:00", ... }
      ]
    }
  },
  "count": 3
}
```

---

#### GET `/api/v1/scheduled-tests/:id`
Get a specific scheduled test by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "scheduledTest": {
      "id": "uuid",
      "samplerId": 1,
      "samplerName": "Lars Sundesson",
      "date": "2025-01-30",
      "startTime": "07:00",
      "endTime": "15:00",
      "workplaceNumber": "APL-001",
      "customerName": "Byggföretag AB",
      "orderNumber": "ORD-12345",
      "address": "Storgatan 1, Stockholm",
      "location": "Hammarby",
      "samplingType": "construction",
      "tests": [...],
      "comment": "...",
      "status": "active",
      "cancelledBy": null,
      "cancelledAt": null,
      "createdAt": "2025-01-28T10:00:00.000Z",
      "updatedAt": "2025-01-28T10:00:00.000Z"
    }
  }
}
```

---

### Important Notes for Scheduled Tests

1. **User Matching**: Testers are matched to their scheduled tests by their **name**. The user's `name` field must exactly match the `samplerName` in the scheduled test.

2. **Default Behavior**:
   - Non-admin users only see their own tests
   - Only `active` tests are shown by default (not cancelled)
   - Only upcoming tests (from today onwards) are shown by default

3. **Sampling Types**:
   - `factory` - Factory sampling (fabriksprovtagning)
   - `construction` - Construction site sampling (byggplatsprovtagning)

4. **Tests Array**: Contains objects with test name and quantity:
   ```json
   [
     { "name": "Tryckhållfasthet", "quantity": 3 },
     { "name": "Lufthalt", "quantity": 1 }
   ]
   ```

---

## 2. Resend Protocol API

Allows users to resend an existing protocol PDF to a specified email address.

### Endpoint

#### POST `/api/v1/protocols/resend`

**Request Body:**
```json
{
  "protocolId": "uuid-of-the-protocol",
  "orderNumber": "ORD-12345",
  "email": "recipient@example.com"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `protocolId` | string | Yes | The UUID of the protocol |
| `orderNumber` | string | Yes | The order number (used to locate the PDF) |
| `email` | string | Yes | Email address to send the protocol to |

**Success Response (200):**
```json
{
  "success": true,
  "message": "Protocol email sent successfully",
  "data": {
    "protocolId": "uuid",
    "orderNumber": "ORD-12345",
    "sentTo": "recipient@example.com"
  }
}
```

**Error Responses:**

*Validation Error (400):*
```json
{
  "success": false,
  "error": "Validation error",
  "message": "Missing required fields: protocolId, orderNumber, and email are required"
}
```

*Invalid Email (400):*
```json
{
  "success": false,
  "error": "Validation error",
  "message": "Invalid email format"
}
```

*Protocol Not Found (404):*
```json
{
  "success": false,
  "error": "Not found",
  "message": "Protocol not found"
}
```

*PDF Not Found (500):*
```json
{
  "success": false,
  "error": "Storage error",
  "message": "Failed to fetch PDF from storage"
}
```

---

### UI Suggestions for Resend Protocol

1. **Trigger**: Add a "Resend" or "Send to Email" button on the protocol details screen
2. **Input**: Show a text field for the user to enter the recipient email
3. **Validation**: Validate email format before submitting
4. **Feedback**: Show loading state while sending, then success/error message
5. **Pre-fill**: Optionally pre-fill with previously used email addresses

---

## Error Handling

All endpoints return consistent error format:
```json
{
  "success": false,
  "error": "Error type",
  "message": "Human-readable error message"
}
```

Common HTTP status codes:
- `200` - Success
- `400` - Bad request / Validation error
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (no permission)
- `404` - Not found
- `500` - Server error

---

## Example Mobile Implementation (React Native/Fetch)

### Fetching Today's Scheduled Tests
```javascript
const getTodayTests = async (token) => {
  const response = await fetch(
    'https://api.example.com/api/v1/scheduled-tests/today',
    {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  );
  const data = await response.json();

  if (data.success) {
    return data.data.scheduledTests;
  } else {
    throw new Error(data.message);
  }
};
```

### Resending a Protocol
```javascript
const resendProtocol = async (token, protocolId, orderNumber, email) => {
  const response = await fetch(
    'https://api.example.com/api/v1/protocols/resend',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        protocolId,
        orderNumber,
        email
      })
    }
  );
  const data = await response.json();

  if (data.success) {
    return data;
  } else {
    throw new Error(data.message);
  }
};
```

---

## Questions?

Contact the backend team for any clarifications or issues with these endpoints.
