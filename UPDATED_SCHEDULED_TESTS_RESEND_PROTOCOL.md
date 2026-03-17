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

The response uses **protocol-compatible field names** so you can directly use the data to pre-fill the protocol creation form.

```json
{
  "success": true,
  "data": {
    "scheduledTests": [
      {
        // Booking metadata (for reference)
        "bookingId": "uuid",
        "samplerId": 1,
        "samplerName": "Lars Sundesson",
        "bookingStatus": "active",

        // Protocol-compatible fields (use these to pre-fill protocol form)
        "orderNumber": "ORD-12345",
        "arbetsplatsNumber": "APL-001",
        "arbetsplatsAddress": "Storgatan 1, Stockholm",
        "kundName": "Byggföretag AB",
        "provningType": "construction",
        "testingType": [
          { "type": "Tryckhållfasthet", "count": 3 },
          { "type": "Frostbeständighet", "count": 2 }
        ],
        "extraInfo": "Kontakta platschef vid ankomst",
        "provtagningsdatum": "2025-01-30",
        "startTime": "07:00",
        "endTime": "15:00",
        "location": "Hammarby",

        // Timestamps
        "createdAt": "2025-01-28T10:00:00.000Z",
        "updatedAt": "2025-01-28T10:00:00.000Z",
        "cancelledBy": null,
        "cancelledAt": null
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
        { "bookingId": "...", "orderNumber": "...", "startTime": "07:00", ... },
        { "bookingId": "...", "orderNumber": "...", "startTime": "13:00", ... }
      ],
      "2025-01-31": [
        { "bookingId": "...", "orderNumber": "...", "startTime": "08:00", ... }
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
      "bookingId": "uuid",
      "samplerId": 1,
      "samplerName": "Lars Sundesson",
      "bookingStatus": "active",

      "orderNumber": "ORD-12345",
      "arbetsplatsNumber": "APL-001",
      "arbetsplatsAddress": "Storgatan 1, Stockholm",
      "kundName": "Byggföretag AB",
      "provningType": "construction",
      "testingType": [...],
      "extraInfo": "...",
      "provtagningsdatum": "2025-01-30",
      "startTime": "07:00",
      "endTime": "15:00",
      "location": "Hammarby",

      "createdAt": "...",
      "updatedAt": "...",
      "cancelledBy": null,
      "cancelledAt": null
    }
  }
}
```

---

### Field Mapping: Scheduled Test → Protocol Form

| Scheduled Test Field | Protocol Form Field  | Description                          |
| -------------------- | -------------------- | ------------------------------------ |
| `orderNumber`        | `orderNumber`        | Order number                         |
| `arbetsplatsNumber`  | `arbetsplatsNumber`  | Workplace number                     |
| `arbetsplatsAddress` | `arbetsplatsAddress` | Workplace address                    |
| `kundName`           | `kundName`           | Customer name                        |
| `provningType`       | `provningType`       | Sampling type (factory/construction) |
| `testingType`        | `testingType`        | Array of `{ type, count }` objects   |
| `extraInfo`          | `extraInfo`          | Comments/notes                       |
| `provtagningsdatum`  | `provtagningsdatum`  | Sampling date                        |
| `startTime`          | `startTime`          | Start time                           |
| `endTime`            | `endTime`            | End time                             |

**Note:** The `bookingId` field can be stored in the protocol's `bookingId` field to link the protocol back to the original scheduled test.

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

4. **Tests Array**: Contains objects with `type` and `count` (matching protocol format):
   ```json
   [
     { "type": "Konsistens", "count": 1 },
     { "type": "Luft", "count": 1 },
     { "type": "Temperatur", "count": 1 }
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

| Field         | Type   | Required | Description                               |
| ------------- | ------ | -------- | ----------------------------------------- |
| `protocolId`  | string | Yes      | The UUID of the protocol                  |
| `orderNumber` | string | Yes      | The order number (used to locate the PDF) |
| `email`       | string | Yes      | Email address to send the protocol to     |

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

_Validation Error (400):_

```json
{
  "success": false,
  "error": "Validation error",
  "message": "Missing required fields: protocolId, orderNumber, and email are required"
}
```

_Invalid Email (400):_

```json
{
  "success": false,
  "error": "Validation error",
  "message": "Invalid email format"
}
```

_Protocol Not Found (404):_

```json
{
  "success": false,
  "error": "Not found",
  "message": "Protocol not found"
}
```

_PDF Not Found (500):_

```json
{
  "success": false,
  "error": "Storage error",
  "message": "Failed to fetch PDF from storage"
}
```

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

## Mobile Integration Flow: Scheduled Test → Protocol Creation

### Workflow

1. **Fetch scheduled tests** - Call `/api/v1/scheduled-tests/today` or `/api/v1/scheduled-tests`
2. **Display list** - Show tests with `kundName`, `provtagningsdatum`, `startTime`
3. **User taps a test** - Navigate to protocol creation form
4. **Pre-fill form** - Use the scheduled test data directly (fields are already named correctly)
5. **User completes form** - Fill in remaining fields (produktName, vct, dMax, etc.)
6. **Submit protocol** - POST to `/api/v1/protocols` with `bookingId` included

### Pre-filling the Protocol Form

```javascript
// When user selects a scheduled test
const handleSelectTest = (scheduledTest) => {
  // Navigate to protocol form with pre-filled data
  navigation.navigate('CreateProtocol', {
    // These fields come directly from the scheduled test
    initialData: {
      bookingId: scheduledTest.bookingId,
      orderNumber: scheduledTest.orderNumber,
      arbetsplatsNumber: scheduledTest.arbetsplatsNumber,
      arbetsplatsAddress: scheduledTest.arbetsplatsAddress,
      kundName: scheduledTest.kundName,
      provningType: scheduledTest.provningType,
      testingType: scheduledTest.testingType,
      extraInfo: scheduledTest.extraInfo,
      provtagningsdatum: scheduledTest.provtagningsdatum,
      startTime: scheduledTest.startTime,
      endTime: scheduledTest.endTime,
    },
  });
};
```

### Fields NOT included (user must fill these)

The following protocol fields are NOT in the scheduled test and must be entered by the tester:

- `littroNumber` - Littra number
- `kundNummer` - Customer number
- `produktName` - Product name
- `vct` - Water-cement ratio
- `dMax` - Maximum aggregate size
- `lufthalt` - Air content
- `cementType` - Cement type
- `lassData` - Load/batch data
- `signatureUrl` - Signature
- `recipientEmails` - Email recipients

---

## Example Mobile Implementation (React Native/Fetch)

### Fetching Today's Scheduled Tests

```javascript
const getTodayTests = async (token) => {
  const response = await fetch(
    'https://api.example.com/api/v1/scheduled-tests/today',
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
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
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        protocolId,
        orderNumber,
        email,
      }),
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
