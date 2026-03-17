# Form Submission - Complete Endpoint Reference

This document lists **ALL** endpoints required for complete form submission functionality in the mobile app, matching the ReportModal.tsx workflow.

## Critical Endpoints for Form Submission

### 1. Customer Management

#### Get Customer by Arbetsplats Number

```http
GET /api/v1/customers/arbetsplats/:arbetsplatsnummer
Authorization: Bearer {accessToken}
```

**Response:**

```json
{
  "success": true,
  "exists": true,
  "data": {
    "customer": {
      "arbetsplatsNummer": "ARB001",
      "kundName": "Customer Name",
      "arbetsplatsAddress": "Site Address",
      "kundNummer": "KUND001",
      "littranummer": ["L123", "L456"]
    }
  }
}
```

#### Create/Update Customer by Arbetsplats

```http
POST /api/v1/customers/arbetsplats/:arbetsplatsnummer
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "kundName": "Customer Name",
  "arbetsplatsAddress": "Site Address",
  "kundNummer": "KUND001",
  "littranummer": ["L123"]
}
```

#### Search Customer (Multiple Methods)

```http
GET /api/v1/customers/search?littroNumber=L123
GET /api/v1/customers/search?arbetsplatsNumber=ARB001
GET /api/v1/customers/search?kundNummer=KUND001
GET /api/v1/customers/search?kundName=Name
Authorization: Bearer {accessToken}
```

---

### 2. Email Address Management

#### Get All Email Addresses

```http
GET /api/v1/emails
Authorization: Bearer {accessToken}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "emails": [
      {
        "id": "uuid",
        "email": "recipient@example.com",
        "description": "Main contact",
        "createdAt": "2025-11-30T...",
        "updatedAt": "2025-11-30T..."
      }
    ]
  },
  "count": 1
}
```

#### Add New Email Address

```http
POST /api/v1/emails
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "email": "newrecipient@example.com",
  "description": "Optional description"
}
```

#### Update Email Address

```http
PUT /api/v1/emails/:id
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "email": "updated@example.com",
  "description": "Updated description"
}
```

#### Delete Email Address

```http
DELETE /api/v1/emails/:id
Authorization: Bearer {accessToken}
```

---

### 3. Product Management

#### Get All Products

```http
GET /api/v1/products
Authorization: Bearer {accessToken}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "uuid",
        "productName": "Product Name",
        "createdAt": "2025-11-30T...",
        "updatedAt": "2025-11-30T..."
      }
    ]
  },
  "count": 1
}
```

#### Add New Product

```http
POST /api/v1/products
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "productName": "New Product Name"
}
```

#### Update Product

```http
PUT /api/v1/products/:id
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "productName": "Updated Product Name"
}
```

#### Delete Product

```http
DELETE /api/v1/products/:id
Authorization: Bearer {accessToken}
```

---

### 4. Recipient Management (SMS)

#### Get All Recipients

```http
GET /api/v1/recipients
Authorization: Bearer {accessToken}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "recipients": [
      {
        "id": "uuid",
        "name": "Recipient Name",
        "phone": "+46123456789",
        "profession": "Engineer",
        "createdAt": "2025-11-30T...",
        "updatedAt": "2025-11-30T..."
      }
    ]
  },
  "count": 1
}
```

#### Add New Recipient

```http
POST /api/v1/recipients
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "name": "Recipient Name",
  "phone": "+46123456789",
  "profession": "Engineer"
}
```

#### Update Recipient

```http
PATCH /api/v1/recipients/:id
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "name": "Updated Name",
  "phone": "+46987654321",
  "profession": "Manager"
}
```

#### Delete Recipient

```http
DELETE /api/v1/recipients/:id
Authorization: Bearer {accessToken}
```

---

### 5. Order Validation

#### Check if Order Number Exists

```http
GET /api/v1/orders/check-exists?orderNumber=ORD123
Authorization: Bearer {accessToken}
```

**Response:**

```json
{
  "success": true,
  "exists": true,
  "isDraft": false,
  "data": {
    "id": "protocol-uuid",
    "orderNumber": "ORD123",
    "status": "SUBMITTED",
    "createdAt": "2025-11-30T..."
  }
}
```

---

### 6. Protocol Submission

#### Submit Complete Protocol

```http
POST /api/v1/protocol-submission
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
    "testingType": [
      {
        "type": "Tryckhållfasthet",
        "checked": true
      }
    ],
    "lassData": {
      "lass1": {
        "foljesedelNummer": "F123",
        "bilNr": "ABC123",
        "lasstorlek": "8",
        "leverandeFabrik": "Factory Name",
        "tryckKub": {
          "checked": true,
          "entries": [
            { "value": "6", "days": "7" }
          ]
        },
        "frysKub": {
          "checked": false,
          "entries": []
        }
      }
    },
    "provtagningsdatum": "2025-12-01T10:00:00Z",
    "startTime": "09:00",
    "endTime": "15:30",
    "createdBy": "Tester Name",
    "extraInfo": "Additional notes",
    "tilsatsmedel": {
      "type": "SuperPlasticizer",
      "amount": "2.5"
    }
  },
  "signatureData": "data:image/png;base64,...",
  "imageFiles": ["image1_base64", "image2_base64"],
  "bookingId": "booking-uuid",
  "useOriginalSignature": false,
  "createNewVersion": false,
  "preserveLabData": false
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
    "created": true,
    "labDataPreserved": false,
    "bookingStatus": "COMPLETED"
  }
}
```

#### Save as Draft

```http
POST /api/v1/protocol-submission/draft
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "formData": {
    // Same structure as protocol submission
  }
}
```

---

## Complete Form Submission Workflow

### Step 1: Initialize Form

1. Get user info: `GET /auth/me`
2. Load products: `GET /products`
3. Load email addresses: `GET /emails`
4. Load recipients: `GET /recipients`

### Step 2: Customer Lookup

```javascript
// Search by arbetsplats number
const response = await fetch('/api/v1/customers/arbetsplats/ARB001', {
  headers: { Authorization: `Bearer ${token}` },
});

// Or search by littro/kunde number
const searchResponse = await fetch(
  '/api/v1/customers/search?littroNumber=L123',
  {
    headers: { Authorization: `Bearer ${token}` },
  }
);
```

### Step 3: Validate Order Number

```javascript
const orderCheck = await fetch(
  '/api/v1/orders/check-exists?orderNumber=ORD123',
  {
    headers: { Authorization: `Bearer ${token}` },
  }
);

const { exists, isDraft } = await orderCheck.json();
// Handle accordingly (show overwrite dialog, etc.)
```

### Step 4: Fill Form Data

- User enters all protocol information
- Adds lass data (multiple lasses)
- Adds signature
- Uploads images (optional)

### Step 5: Submit Protocol

```javascript
const result = await fetch('/api/v1/protocol-submission', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    formData: {
      /* complete form data */
    },
    signatureData: signatureBase64,
    imageFiles: imageArray,
    bookingId: bookingId, // if from booking
  }),
});
```

### Step 6: Handle Response

- Success: PDF generated, email sent, booking updated
- Error: Display error, allow retry

---

## Mobile App Integration Example

```javascript
// Complete form submission service
class FormSubmissionService {
  constructor(apiUrl, token) {
    this.apiUrl = apiUrl;
    this.token = token;
  }

  async loadFormData() {
    const [products, emails, recipients] = await Promise.all([
      this.get('/products'),
      this.get('/emails'),
      this.get('/recipients'),
    ]);

    return { products, emails, recipients };
  }

  async searchCustomer(arbetsplatsNumber) {
    return this.get(`/customers/arbetsplats/${arbetsplatsNumber}`);
  }

  async checkOrderExists(orderNumber) {
    return this.get(`/orders/check-exists?orderNumber=${orderNumber}`);
  }

  async submitProtocol(formData, signature, images, bookingId) {
    return this.post('/protocol-submission', {
      formData,
      signatureData: signature,
      imageFiles: images,
      bookingId,
    });
  }

  async saveDraft(formData) {
    return this.post('/protocol-submission/draft', { formData });
  }

  async get(endpoint) {
    const response = await fetch(`${this.apiUrl}${endpoint}`, {
      headers: { Authorization: `Bearer ${this.token}` },
    });
    return response.json();
  }

  async post(endpoint, data) {
    const response = await fetch(`${this.apiUrl}${endpoint}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return response.json();
  }
}
```

---

## All Endpoints Summary

| Endpoint                     | Method | Purpose                             |
| ---------------------------- | ------ | ----------------------------------- |
| `/customers/search`          | GET    | Search customer by various criteria |
| `/customers/arbetsplats/:id` | GET    | Get customer by arbetsplats         |
| `/customers/arbetsplats/:id` | POST   | Create/update customer              |
| `/emails`                    | GET    | List all email addresses            |
| `/emails`                    | POST   | Add new email address               |
| `/emails/:id`                | PUT    | Update email address                |
| `/emails/:id`                | DELETE | Delete email address                |
| `/products`                  | GET    | List all products                   |
| `/products`                  | POST   | Add new product                     |
| `/products/:id`              | PUT    | Update product                      |
| `/products/:id`              | DELETE | Delete product                      |
| `/recipients`                | GET    | List all recipients                 |
| `/recipients`                | POST   | Add new recipient                   |
| `/recipients/:id`            | PATCH  | Update recipient                    |
| `/recipients/:id`            | DELETE | Delete recipient                    |
| `/orders/check-exists`       | GET    | Check if order exists               |
| `/protocol-submission`       | POST   | Submit complete protocol            |
| `/protocol-submission/draft` | POST   | Save as draft                       |

---

**Last Updated**: 2025-11-30
**Status**: ✅ All form submission endpoints complete and tested
