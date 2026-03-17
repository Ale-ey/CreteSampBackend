# Digital Provprotokoll - Mobile App API Guide

**API Base URL**: `https://your-api-domain.com/api/v1`
**Version**: 1.0.0
**Last Updated**: 2025-11-30

---

## 📋 Table of Contents

1. [Authentication](#authentication)
2. [User Roles](#user-roles)
3. [Form Submission Workflow](#form-submission-workflow)
4. [Complete API Reference](#complete-api-reference)
5. [Error Handling](#error-handling)
6. [Code Examples](#code-examples)

---

## 🔐 Authentication

### Register New User

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name",
  "phone": "+46123456789",
  "user_role": "TESTER"  // TESTER | CUSTOMER | LAB_WORKER | CYLINDER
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
      "name": "User Name",
      "user_role": "TESTER",
      "isVerified": false
    }
  }
}
```

### Login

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
      "name": "User Name",
      "user_role": "TESTER",
      "isVerified": true
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Store both tokens securely:**

- React Native: `@react-native-async-storage/async-storage` or `react-native-keychain`
- Flutter: `flutter_secure_storage`

### Use Token in All Requests

```http
Authorization: Bearer {accessToken}
```

### Refresh Expired Token

```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "your_refresh_token"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "accessToken": "new_access_token",
    "refreshToken": "new_refresh_token"
  }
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

## 👥 User Roles

| Role          | Description           | Permissions                      |
| ------------- | --------------------- | -------------------------------- |
| `SUPER_ADMIN` | Full system access    | All operations                   |
| `ADMIN`       | Administrative access | Most operations, user management |
| `TESTER`      | Field tester          | Create/edit protocols, bookings  |
| `LAB_WORKER`  | Laboratory worker     | Manage lab data, protocols       |
| `CUSTOMER`    | Client access         | View own protocols only          |
| `CYLINDER`    | Cylinder management   | Manage cylinder records          |

---

## 📝 Form Submission Workflow

This is the **main feature** - creating a protocol (test report).

### Step 1: Load Master Data

```javascript
// Get all required dropdowns/lists for the form
const [products, emails, recipients] = await Promise.all([
  fetch('/api/v1/products', { headers: { Authorization: `Bearer ${token}` } }),
  fetch('/api/v1/emails', { headers: { Authorization: `Bearer ${token}` } }),
  fetch('/api/v1/recipients', {
    headers: { Authorization: `Bearer ${token}` },
  }),
]);
```

### Step 2: Search Customer

```http
GET /customers/search?arbetsplatsNumber=ARB001
GET /customers/search?littroNumber=L123
GET /customers/search?kundNummer=KUND001
Authorization: Bearer {accessToken}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "kundNummer": "KUND001",
    "kundName": "Customer Name",
    "arbetsplatsNumber": "ARB001",
    "arbetsplatsAddress": "Site Address",
    "littroNumber": "L123"
  }
}
```

**Or get by arbetsplats directly:**

```http
GET /customers/arbetsplats/ARB001
Authorization: Bearer {accessToken}
```

### Step 3: Validate Order Number

```http
GET /orders/check-exists?orderNumber=ORD123
Authorization: Bearer {accessToken}
```

**Response:**

```json
{
  "success": true,
  "exists": false, // true if already exists
  "isDraft": false
}
```

If `exists: true`, ask user to confirm overwrite or create new version.

### Step 4: Submit Protocol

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
    "provningType": "Fabriksprovning",  // or "Byggplatsprovning"
    "produktName": "Product Name",
    "vct": "0.50",
    "dMax": "8MM",
    "lufthalt": "4",
    "cementType": "CEM II",
    "recipientEmails": ["recipient@example.com"],
    "testingType": [
      { "type": "Tryckhållfasthet", "checked": true }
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
    "extraInfo": "Additional notes"
  },
  "signatureData": "data:image/png;base64,iVBORw0KG...",
  "imageFiles": [],
  "bookingId": "booking-uuid-if-applicable"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Protocol submitted successfully",
  "data": {
    "id": "protocol-uuid",
    "orderNumber": "ORD123",
    "created": true
  }
}
```

**PDF and email are automatically generated and sent!**

---

## 📚 Complete API Reference

### Bookings

| Endpoint               | Method | Description         |
| ---------------------- | ------ | ------------------- |
| `/bookings`            | GET    | List all bookings   |
| `/bookings`            | POST   | Create new booking  |
| `/bookings/:id`        | GET    | Get booking details |
| `/bookings/:id`        | PUT    | Update booking      |
| `/bookings/:id`        | DELETE | Delete booking      |
| `/bookings/:id/status` | PATCH  | Update status only  |

**Query params for GET:**

- `status`: PENDING, CONFIRMED, COMPLETED, CANCELLED, WAITING
- `date`: ISO date (YYYY-MM-DD)
- `testerId`: User ID

**Example - Get Today's Bookings:**

```http
GET /bookings?date=2025-12-01&status=CONFIRMED
Authorization: Bearer {accessToken}
```

---

### Protocols

| Endpoint                   | Method | Description          |
| -------------------------- | ------ | -------------------- |
| `/protocols`               | GET    | List protocols       |
| `/protocols/:id`           | GET    | Get protocol details |
| `/protocols/search/:query` | GET    | Search protocols     |
| `/protocols`               | POST   | Create protocol      |
| `/protocols/:id`           | PUT    | Update protocol      |
| `/protocols/:id`           | DELETE | Delete (soft delete) |

**Query params for GET:**

- `orderNumber`, `littroNumber`, `kundNummer`, `arbetsplatsNumber`
- `startDate`, `endDate` (ISO dates)
- `deleted`: true/false

---

### Customers

| Endpoint                           | Method | Description                |
| ---------------------------------- | ------ | -------------------------- |
| `/customers`                       | GET    | List customers (paginated) |
| `/customers/search`                | GET    | Search customer            |
| `/customers/arbetsplats/:number`   | GET    | Get by arbetsplats         |
| `/customers/arbetsplats/:number`   | POST   | Create/update customer     |
| `/customers/:kundNummer`           | GET    | Get customer               |
| `/customers/:kundNummer/protocols` | GET    | Get customer protocols     |
| `/customers/:kundNummer/events`    | GET    | Get customer events        |

---

### Master Data Management

#### Products

| Endpoint        | Method | Description       |
| --------------- | ------ | ----------------- |
| `/products`     | GET    | List all products |
| `/products`     | POST   | Add product       |
| `/products/:id` | PUT    | Update product    |
| `/products/:id` | DELETE | Delete product    |

#### Email Addresses

| Endpoint      | Method | Description     |
| ------------- | ------ | --------------- |
| `/emails`     | GET    | List all emails |
| `/emails`     | POST   | Add email       |
| `/emails/:id` | PUT    | Update email    |
| `/emails/:id` | DELETE | Delete email    |

#### Recipients (SMS)

| Endpoint          | Method | Description         |
| ----------------- | ------ | ------------------- |
| `/recipients`     | GET    | List all recipients |
| `/recipients`     | POST   | Add recipient       |
| `/recipients/:id` | PATCH  | Update recipient    |
| `/recipients/:id` | DELETE | Delete recipient    |

---

### Notifications

| Endpoint                       | Method | Description         |
| ------------------------------ | ------ | ------------------- |
| `/notifications`               | GET    | List notifications  |
| `/notifications/unread-count`  | GET    | Get unread count    |
| `/notifications/:id/read`      | PATCH  | Mark as read        |
| `/notifications/mark-all-read` | POST   | Mark all as read    |
| `/notifications/:id`           | DELETE | Delete notification |

**Query params for GET:**

- `isRead`: true/false
- `type`: INFO, SUCCESS, WARNING, ERROR
- `limit`: number (default: 50)

---

### Admin Dashboard

| Endpoint                                | Method | Description         |
| --------------------------------------- | ------ | ------------------- |
| `/admin/stats/basic`                    | GET    | Basic statistics    |
| `/admin/stats`                          | GET    | Comprehensive stats |
| `/admin/workers`                        | GET    | List all staff      |
| `/admin/customer-management`            | GET    | Pending approvals   |
| `/admin/customer-management/:id/verify` | POST   | Verify customer     |
| `/admin/customer-management/:id/reject` | DELETE | Reject customer     |

---

### Users

| Endpoint              | Method | Description        |
| --------------------- | ------ | ------------------ |
| `/users`              | GET    | List users (admin) |
| `/users/:id`          | GET    | Get user details   |
| `/users/:id`          | PUT    | Update profile     |
| `/users/:id/password` | PUT    | Change password    |
| `/users/:id/bookings` | GET    | Get user bookings  |

---

### Cylinders

| Endpoint         | Method | Description     |
| ---------------- | ------ | --------------- |
| `/cylinders`     | GET    | List cylinders  |
| `/cylinders/:id` | GET    | Get cylinder    |
| `/cylinders`     | POST   | Create cylinder |
| `/cylinders/:id` | PUT    | Update cylinder |
| `/cylinders/:id` | DELETE | Delete cylinder |

---

### Events

| Endpoint      | Method | Description  |
| ------------- | ------ | ------------ |
| `/events`     | GET    | List events  |
| `/events/:id` | GET    | Get event    |
| `/events`     | POST   | Create event |
| `/events/:id` | PUT    | Update event |
| `/events/:id` | DELETE | Delete event |

---

## ❌ Error Handling

All errors return this format:

```json
{
  "error": "Error Type",
  "message": "Detailed error message"
}
```

### HTTP Status Codes

| Code | Meaning      | Action                          |
| ---- | ------------ | ------------------------------- |
| 200  | Success      | Continue                        |
| 201  | Created      | Resource created successfully   |
| 400  | Bad Request  | Check request format/validation |
| 401  | Unauthorized | Refresh token or re-login       |
| 403  | Forbidden    | User doesn't have permission    |
| 404  | Not Found    | Resource doesn't exist          |
| 409  | Conflict     | Resource already exists         |
| 500  | Server Error | Show generic error, retry       |

### Handle 401 Automatically

```javascript
async function apiRequest(endpoint, options = {}) {
  let response = await fetch(baseUrl + endpoint, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...options.headers,
    },
  });

  // Auto-refresh on 401
  if (response.status === 401) {
    const refreshed = await refreshToken();
    if (refreshed) {
      // Retry with new token
      response = await fetch(baseUrl + endpoint, {
        ...options,
        headers: {
          Authorization: `Bearer ${newAccessToken}`,
          ...options.headers,
        },
      });
    } else {
      // Refresh failed, logout user
      await logout();
      navigateToLogin();
    }
  }

  return response.json();
}
```

---

## 💻 Code Examples

### React Native

```javascript
// api.service.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://your-api-domain.com/api/v1';

class ApiService {
  async login(email, password) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (data.success) {
      await AsyncStorage.setItem('accessToken', data.data.accessToken);
      await AsyncStorage.setItem('refreshToken', data.data.refreshToken);
      await AsyncStorage.setItem('user', JSON.stringify(data.data.user));
    }

    return data;
  }

  async getBookings(filters = {}) {
    const token = await AsyncStorage.getItem('accessToken');
    const query = new URLSearchParams(filters).toString();

    const response = await fetch(`${API_URL}/bookings?${query}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return response.json();
  }

  async submitProtocol(formData, signature, images) {
    const token = await AsyncStorage.getItem('accessToken');

    const response = await fetch(`${API_URL}/protocol-submission`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        formData,
        signatureData: signature,
        imageFiles: images,
      }),
    });

    return response.json();
  }
}

export default new ApiService();
```

**Usage:**

```javascript
// Login
const result = await ApiService.login('user@example.com', 'password123');
if (result.success) {
  navigation.navigate('Dashboard');
}

// Get bookings
const bookings = await ApiService.getBookings({
  status: 'CONFIRMED',
  date: '2025-12-01',
});

// Submit protocol
const result = await ApiService.submitProtocol(
  formData,
  signatureBase64,
  imageArray
);
```

---

### Flutter/Dart

```dart
// api_service.dart
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class ApiService {
  static const String baseUrl = 'https://your-api-domain.com/api/v1';

  Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('accessToken');
  }

  Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'email': email, 'password': password}),
    );

    final data = jsonDecode(response.body);

    if (data['success']) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('accessToken', data['data']['accessToken']);
      await prefs.setString('refreshToken', data['data']['refreshToken']);
    }

    return data;
  }

  Future<List<dynamic>> getBookings() async {
    final token = await getToken();

    final response = await http.get(
      Uri.parse('$baseUrl/bookings'),
      headers: {'Authorization': 'Bearer $token'},
    );

    final data = jsonDecode(response.body);
    return data['data']['bookings'];
  }

  Future<Map<String, dynamic>> submitProtocol(
    Map<String, dynamic> formData,
    String signature,
    List<String> images
  ) async {
    final token = await getToken();

    final response = await http.post(
      Uri.parse('$baseUrl/protocol-submission'),
      headers: {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
      },
      body: jsonEncode({
        'formData': formData,
        'signatureData': signature,
        'imageFiles': images,
      }),
    );

    return jsonDecode(response.body);
  }
}
```

**Usage:**

```dart
final apiService = ApiService();

// Login
final result = await apiService.login('user@example.com', 'password123');
if (result['success']) {
  Navigator.pushReplacementNamed(context, '/dashboard');
}

// Get bookings
final bookings = await apiService.getBookings();

// Submit protocol
final result = await apiService.submitProtocol(
  formData,
  signatureBase64,
  imageArray
);
```

---

## 🚀 Quick Integration Checklist

- [ ] Authentication flow (login, register, logout)
- [ ] Token storage (secure)
- [ ] Auto token refresh on 401
- [ ] Dashboard with statistics
- [ ] Bookings list and management
- [ ] Protocol form with:
  - [ ] Customer search
  - [ ] Order validation
  - [ ] Multiple lass sections
  - [ ] Signature capture
  - [ ] Image upload
  - [ ] Submit to API
- [ ] Notifications list
- [ ] Profile management
- [ ] Error handling for all scenarios

---

## 📞 API Information

- **Base URL**: `https://your-api-domain.com/api/v1`
- **Rate Limit**: 100 requests per 15 minutes
- **Token Expiry**: Access token expires in 7 days
- **Refresh Token**: Expires in 30 days

---

**That's everything you need!** 🎉

All endpoints return consistent JSON responses with `success` and `data` fields. Handle errors gracefully and always include the Authorization header (except for login/register).
