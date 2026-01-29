# Order Submission Check API - Mobile Developer Guide

## Overview

Before submitting a protocol, check if the order number already exists. If it does and is not a draft, prompt the user to choose between overwriting or creating a new version.

## API Endpoints

All endpoints require authentication via `Authorization: Bearer {token}` header.

---

### 1. Check Order Before Submission

```
GET /api/v1/orders/check-submission?orderNumber={orderNumber}
```

**Response Scenarios:**

#### A) Order doesn't exist - submit freely

```json
{
  "success": true,
  "canSubmit": true,
  "requiresConfirmation": false,
  "existingProtocol": null,
  "message": "Order number is available"
}
```

#### B) Draft exists - can overwrite without confirmation

```json
{
  "success": true,
  "canSubmit": true,
  "requiresConfirmation": false,
  "isDraft": true,
  "existingProtocol": {
    "id": "uuid",
    "orderNumber": "ORD123",
    "status": "DRAFT",
    "kundName": "Customer Name",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "createdBy": "User Name"
  },
  "message": "Draft exists and will be updated"
}
```

#### C) Submitted order exists - show confirmation dialog

```json
{
  "success": true,
  "canSubmit": false,
  "requiresConfirmation": true,
  "isDraft": false,
  "existingProtocol": {
    "id": "uuid",
    "orderNumber": "ORD123",
    "littroNumber": "LIT001",
    "status": "SUBMITTED",
    "kundName": "Customer Name",
    "kundNummer": "K001",
    "arbetsplatsAddress": "Work Address",
    "produktName": "Concrete Mix",
    "provtagningsdatum": "2024-01-15T00:00:00.000Z",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "createdBy": "User Name",
    "pdfUrl": "https://..."
  },
  "message": "En order med detta ordernummer finns redan..."
}
```

---

### 2. Submit Protocol

```
POST /api/v1/protocol-submission
```

**Request Body:**

```json
{
  "formData": { ... },
  "signatureData": "base64_signature_data",
  "createNewVersion": false,
  "preserveLabData": false
}
```

| Parameter          | Type    | Description                                               |
| ------------------ | ------- | --------------------------------------------------------- |
| `formData`         | object  | The protocol form data                                    |
| `signatureData`    | string  | Base64 encoded signature image                            |
| `createNewVersion` | boolean | `true` = create new version, `false` = overwrite existing |
| `preserveLabData`  | boolean | Whether to keep existing lab data                         |

---

## Implementation Flow

```
1. User fills form and clicks Submit
              ↓
2. Call GET /orders/check-submission?orderNumber=X
              ↓
3. Check response:
   - If canSubmit=true → proceed to step 4
   - If requiresConfirmation=true → show dialog asking "Overwrite or New Version?"
              ↓
4. Call POST /protocol-submission with:
   - createNewVersion: false (for overwrite or new orders)
   - createNewVersion: true (if user chose "new version")
```

## Error Responses

| Status | Meaning                         |
| ------ | ------------------------------- |
| 400    | Missing or invalid order number |
| 401    | Authentication required         |
| 403    | Insufficient permissions        |
| 500    | Server error                    |
