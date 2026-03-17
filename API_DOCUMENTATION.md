# Mobile API - Complete Documentation

## Table of Contents

1. [Overview](#overview)
2. [Authentication Flow](#authentication-flow)
3. [API Response Format](#api-response-format)
4. [Complete Endpoint Reference](#complete-endpoint-reference)
5. [Mobile Integration Guide](#mobile-integration-guide)
6. [Best Practices](#best-practices)

## Overview

The Digital Provprotokoll Mobile API is a RESTful API designed specifically for mobile applications. It uses JWT (JSON Web Tokens) for authentication, which is better suited for mobile apps compared to session-based authentication.

### Key Features

- Stateless authentication (JWT)
- Role-based access control
- Mobile-optimized responses
- Comprehensive error handling
- Rate limiting for security

## Authentication Flow

### 1. User Registration (Customer)

```javascript
// POST /api/v1/auth/register
const registerUser = async () => {
  const response = await fetch('http://localhost:3001/api/v1/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: 'customer@example.com',
      password: 'SecurePassword123',
      name: 'John Doe',
      phone: '+46123456789',
      kundNummer: 'KUND001',
    }),
  });

  const data = await response.json();
  // Note: User requires admin verification before login
  console.log(data);
};
```

### 2. User Login

```javascript
// POST /api/v1/auth/login
const loginUser = async () => {
  const response = await fetch('http://localhost:3001/api/v1/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: 'user@example.com',
      password: 'password123',
    }),
  });

  const data = await response.json();

  if (data.success) {
    // Store tokens securely
    await secureStorage.setItem('accessToken', data.data.accessToken);
    await secureStorage.setItem('refreshToken', data.data.refreshToken);
    await secureStorage.setItem('user', JSON.stringify(data.data.user));
  }

  return data;
};
```

### 3. Making Authenticated Requests

```javascript
const getBookings = async () => {
  const accessToken = await secureStorage.getItem('accessToken');

  const response = await fetch('http://localhost:3001/api/v1/bookings', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (response.status === 401) {
    // Token expired, refresh it
    await refreshToken();
    return getBookings(); // Retry request
  }

  return await response.json();
};
```

### 4. Refreshing Access Token

```javascript
// POST /api/v1/auth/refresh
const refreshToken = async () => {
  const refreshToken = await secureStorage.getItem('refreshToken');

  const response = await fetch('http://localhost:3001/api/v1/auth/refresh', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refreshToken }),
  });

  const data = await response.json();

  if (data.success) {
    await secureStorage.setItem('accessToken', data.data.accessToken);
    await secureStorage.setItem('refreshToken', data.data.refreshToken);
  }

  return data;
};
```

### 5. Logout

```javascript
// POST /api/v1/auth/logout
const logout = async () => {
  const accessToken = await secureStorage.getItem('accessToken');

  await fetch('http://localhost:3001/api/v1/auth/logout', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  // Clear stored tokens
  await secureStorage.removeItem('accessToken');
  await secureStorage.removeItem('refreshToken');
  await secureStorage.removeItem('user');
};
```

## API Response Format

### Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data
  },
  "count": 10 // Optional: for list endpoints
}
```

### Error Response

```json
{
  "error": "Error Type",
  "message": "Detailed error message"
}
```

## Complete Endpoint Reference

### Authentication

| Method | Endpoint              | Description          | Auth Required |
| ------ | --------------------- | -------------------- | ------------- |
| POST   | /api/v1/auth/login    | Login user           | No            |
| POST   | /api/v1/auth/register | Register customer    | No            |
| POST   | /api/v1/auth/refresh  | Refresh access token | No            |
| POST   | /api/v1/auth/logout   | Logout user          | Yes           |
| GET    | /api/v1/auth/me       | Get current user     | Yes           |

### Bookings

| Method | Endpoint                    | Description       | Auth Required | Roles                      |
| ------ | --------------------------- | ----------------- | ------------- | -------------------------- |
| GET    | /api/v1/bookings            | Get all bookings  | Yes           | All                        |
| GET    | /api/v1/bookings/:id        | Get booking by ID | Yes           | All                        |
| POST   | /api/v1/bookings            | Create booking    | Yes           | ADMIN, SUPER_ADMIN, TESTER |
| PUT    | /api/v1/bookings/:id        | Update booking    | Yes           | ADMIN, SUPER_ADMIN, TESTER |
| PATCH  | /api/v1/bookings/:id/status | Update status     | Yes           | All                        |
| DELETE | /api/v1/bookings/:id        | Delete booking    | Yes           | ADMIN, SUPER_ADMIN         |

### Protocols

| Method | Endpoint                        | Description        | Auth Required | Roles                                  |
| ------ | ------------------------------- | ------------------ | ------------- | -------------------------------------- |
| GET    | /api/v1/protocols               | Get all protocols  | Yes           | All                                    |
| GET    | /api/v1/protocols/:id           | Get protocol by ID | Yes           | All                                    |
| GET    | /api/v1/protocols/search/:query | Search protocols   | Yes           | All                                    |
| POST   | /api/v1/protocols               | Create protocol    | Yes           | ADMIN, SUPER_ADMIN, TESTER, LAB_WORKER |
| PUT    | /api/v1/protocols/:id           | Update protocol    | Yes           | ADMIN, SUPER_ADMIN, TESTER, LAB_WORKER |
| DELETE | /api/v1/protocols/:id           | Delete protocol    | Yes           | ADMIN, SUPER_ADMIN                     |

### Customers

| Method | Endpoint                                | Description            | Auth Required | Roles                      |
| ------ | --------------------------------------- | ---------------------- | ------------- | -------------------------- |
| GET    | /api/v1/customers                       | Get all customers      | Yes           | ADMIN, SUPER_ADMIN, TESTER |
| GET    | /api/v1/customers/:kundNummer           | Get customer           | Yes           | All (own data)             |
| GET    | /api/v1/customers/:kundNummer/protocols | Get customer protocols | Yes           | All (own data)             |
| GET    | /api/v1/customers/:kundNummer/events    | Get customer events    | Yes           | All (own data)             |

### Users

| Method | Endpoint                   | Description       | Auth Required | Roles              |
| ------ | -------------------------- | ----------------- | ------------- | ------------------ |
| GET    | /api/v1/users              | Get all users     | Yes           | ADMIN, SUPER_ADMIN |
| GET    | /api/v1/users/:id          | Get user by ID    | Yes           | All (own data)     |
| PUT    | /api/v1/users/:id          | Update user       | Yes           | All (own data)     |
| PUT    | /api/v1/users/:id/password | Change password   | Yes           | Owner only         |
| GET    | /api/v1/users/:id/bookings | Get user bookings | Yes           | All (own data)     |

### Notifications

| Method | Endpoint                            | Description         | Auth Required |
| ------ | ----------------------------------- | ------------------- | ------------- |
| GET    | /api/v1/notifications               | Get notifications   | Yes           |
| GET    | /api/v1/notifications/unread-count  | Get unread count    | Yes           |
| PATCH  | /api/v1/notifications/:id/read      | Mark as read        | Yes           |
| POST   | /api/v1/notifications/mark-all-read | Mark all read       | Yes           |
| DELETE | /api/v1/notifications/:id           | Delete notification | Yes           |

### Cylinders

| Method | Endpoint              | Description        | Auth Required | Roles                                |
| ------ | --------------------- | ------------------ | ------------- | ------------------------------------ |
| GET    | /api/v1/cylinders     | Get all cylinders  | Yes           | All                                  |
| GET    | /api/v1/cylinders/:id | Get cylinder by ID | Yes           | All                                  |
| POST   | /api/v1/cylinders     | Create cylinder    | Yes           | ADMIN, SUPER_ADMIN, CYLINDER, TESTER |
| PUT    | /api/v1/cylinders/:id | Update cylinder    | Yes           | ADMIN, SUPER_ADMIN, CYLINDER, TESTER |
| DELETE | /api/v1/cylinders/:id | Delete cylinder    | Yes           | ADMIN, SUPER_ADMIN                   |

### Events

| Method | Endpoint           | Description     | Auth Required | Roles                      |
| ------ | ------------------ | --------------- | ------------- | -------------------------- |
| GET    | /api/v1/events     | Get all events  | Yes           | All                        |
| GET    | /api/v1/events/:id | Get event by ID | Yes           | All                        |
| POST   | /api/v1/events     | Create event    | Yes           | ADMIN, SUPER_ADMIN, TESTER |
| PUT    | /api/v1/events/:id | Update event    | Yes           | ADMIN, SUPER_ADMIN, TESTER |
| DELETE | /api/v1/events/:id | Delete event    | Yes           | ADMIN, SUPER_ADMIN         |

## Mobile Integration Guide

### React Native Example

```javascript
// api.js - API Service
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://localhost:3001/api/v1';

class ApiService {
  async request(endpoint, options = {}) {
    const token = await AsyncStorage.getItem('accessToken');

    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    const response = await fetch(`${API_URL}${endpoint}`, config);

    if (response.status === 401) {
      // Try to refresh token
      const refreshed = await this.refreshToken();
      if (refreshed) {
        return this.request(endpoint, options);
      }
      // Logout user if refresh failed
      await this.logout();
      throw new Error('Session expired');
    }

    return await response.json();
  }

  async login(email, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (data.success) {
      await AsyncStorage.setItem('accessToken', data.data.accessToken);
      await AsyncStorage.setItem('refreshToken', data.data.refreshToken);
      await AsyncStorage.setItem('user', JSON.stringify(data.data.user));
    }

    return data;
  }

  async refreshToken() {
    try {
      const refreshToken = await AsyncStorage.getItem('refreshToken');
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      const data = await response.json();

      if (data.success) {
        await AsyncStorage.setItem('accessToken', data.data.accessToken);
        await AsyncStorage.setItem('refreshToken', data.data.refreshToken);
        return true;
      }

      return false;
    } catch (error) {
      return false;
    }
  }

  async logout() {
    await this.request('/auth/logout', { method: 'POST' });
    await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
  }

  // Bookings
  getBookings(params) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/bookings?${query}`);
  }

  getBooking(id) {
    return this.request(`/bookings/${id}`);
  }

  createBooking(data) {
    return this.request('/bookings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  updateBookingStatus(id, status) {
    return this.request(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  // Protocols
  getProtocols(params) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/protocols?${query}`);
  }

  searchProtocols(query) {
    return this.request(`/protocols/search/${encodeURIComponent(query)}`);
  }

  // Notifications
  getNotifications() {
    return this.request('/notifications');
  }

  getUnreadCount() {
    return this.request('/notifications/unread-count');
  }

  markNotificationRead(id) {
    return this.request(`/notifications/${id}/read`, { method: 'PATCH' });
  }

  markAllRead() {
    return this.request('/notifications/mark-all-read', { method: 'POST' });
  }
}

export default new ApiService();
```

### Flutter/Dart Example

```dart
// api_service.dart
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class ApiService {
  static const String baseUrl = 'http://localhost:3001/api/v1';

  Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('accessToken');
  }

  Future<void> saveTokens(String accessToken, String refreshToken) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('accessToken', accessToken);
    await prefs.setString('refreshToken', refreshToken);
  }

  Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'email': email, 'password': password}),
    );

    final data = jsonDecode(response.body);

    if (data['success']) {
      await saveTokens(
        data['data']['accessToken'],
        data['data']['refreshToken'],
      );
    }

    return data;
  }

  Future<List<dynamic>> getBookings() async {
    final token = await getToken();

    final response = await http.get(
      Uri.parse('$baseUrl/bookings'),
      headers: {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
      },
    );

    final data = jsonDecode(response.body);
    return data['data']['bookings'];
  }
}
```

## Best Practices

### 1. Token Storage

- **React Native**: Use `@react-native-async-storage/async-storage` or `react-native-keychain`
- **Flutter**: Use `flutter_secure_storage` or `shared_preferences`
- **iOS**: Use Keychain
- **Android**: Use EncryptedSharedPreferences

### 2. Error Handling

```javascript
try {
  const data = await api.getBookings();
  // Handle success
} catch (error) {
  if (error.status === 401) {
    // Handle unauthorized (redirect to login)
  } else if (error.status === 403) {
    // Handle forbidden
  } else if (error.status === 404) {
    // Handle not found
  } else {
    // Handle other errors
  }
}
```

### 3. Network State

Always check network connectivity before making requests.

### 4. Caching

Implement caching for frequently accessed data to reduce API calls.

### 5. Pagination

For list endpoints, implement pagination to improve performance.

### 6. Offline Support

Store critical data locally and sync when online.

### 7. Request Cancellation

Implement request cancellation for long-running requests when users navigate away.

## Support

For questions or issues, please contact the development team.
