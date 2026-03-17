# Mobile Developer Handover Guide

## Welcome!

This guide will help you integrate the Digital Provprotokoll mobile API into your mobile application.

## 📚 Documentation Order (Read in This Order)

### 1. Start Here: Setup

**File**: `SETUP_GUIDE.md`

Read this first to:

- Set up the API on your local machine
- Configure environment variables
- Understand the project structure
- Run the API server

**Time**: 15 minutes

---

### 2. Main Reference: Complete API Documentation

**File**: `MOBILE_API_COMPLETE_REFERENCE.md`

Your daily reference containing:

- All available endpoints
- Request/response examples
- Authentication flow (JWT-based)
- User roles and permissions
- Mobile integration examples (React Native & Flutter)

**Time**: 30 minutes to skim, reference as needed

---

### 3. Critical: Form Submission Workflow

**File**: `FORM_SUBMISSION_ENDPOINTS.md`

**Must read** before implementing protocol forms:

- Complete form submission workflow
- All required endpoints
- Step-by-step integration guide
- Code examples

**Time**: 20 minutes

---

### 4. Quick Reference

**File**: `QUICK_REFERENCE.md`

Bookmark this for:

- Quick endpoint lookup
- Common curl commands
- Status codes

**Time**: 5 minutes, reference as needed

---

### 5. Advanced: Protocol Integration

**File**: `INTEGRATION_GUIDE.md`

Read when implementing protocol submission:

- How PDF generation works
- API proxy architecture
- Environment configuration

**Time**: 10 minutes

---

## 🚀 Quick Start (5 Minutes)

### 1. Install Dependencies

```bash
cd mobile-api
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=3001
DATABASE_URL="postgresql://..."  # Same as main app
JWT_SECRET="your-secret-key-min-32-chars"
MAIN_API_URL="http://localhost:3000"  # Your Next.js app
```

### 3. Start the API

```bash
npm run dev
```

### 4. Test Health Check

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

---

## 📱 Mobile App Integration

### Authentication Flow

1. **Register User**

```http
POST /api/v1/auth/register
{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name",
  "user_role": "TESTER"  // or CUSTOMER, LAB_WORKER, CYLINDER
}
```

2. **Login**

```http
POST /api/v1/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

Returns:

```json
{
  "success": true,
  "data": {
    "user": { ... },
    "accessToken": "jwt_token_here",
    "refreshToken": "refresh_token_here"
  }
}
```

3. **Store Tokens Securely**

- React Native: Use `@react-native-async-storage/async-storage` or `react-native-keychain`
- Flutter: Use `flutter_secure_storage`

4. **Use Token in Requests**

```
Authorization: Bearer {accessToken}
```

5. **Refresh When Expired**

```http
POST /api/v1/auth/refresh
{
  "refreshToken": "your_refresh_token"
}
```

---

## 🎯 Key Features to Implement

### 1. User Authentication

- Login/Register screens
- Token storage
- Auto-refresh on 401 errors
- Logout functionality

**Endpoints**: See `MOBILE_API_COMPLETE_REFERENCE.md` → Authentication

---

### 2. Dashboard (Admin/Tester View)

- Basic stats (protocols, staff, online users)
- Comprehensive stats (overtime, trends)
- Bookings overview

**Endpoints**: See `MOBILE_API_COMPLETE_REFERENCE.md` → Admin Dashboard

---

### 3. Protocol Form (Most Complex)

This is the core feature. Read `FORM_SUBMISSION_ENDPOINTS.md` carefully!

**Workflow**:

1. Load master data (products, emails, recipients)
2. Search customer by arbetsplats/littro number
3. Validate order number
4. Fill form (multiple lass sections)
5. Add signature
6. Upload images (optional)
7. Submit protocol

**Endpoints**: See `FORM_SUBMISSION_ENDPOINTS.md`

---

### 4. Bookings Management

- View bookings (filtered by status, date, user)
- Create/edit bookings
- Update booking status
- Delete bookings

**Endpoints**: See `MOBILE_API_COMPLETE_REFERENCE.md` → Bookings

---

### 5. Notifications

- List notifications
- Unread count badge
- Mark as read
- Mark all as read

**Endpoints**: See `MOBILE_API_COMPLETE_REFERENCE.md` → Notifications

---

## 🔧 Development Tips

### Error Handling

All errors follow this format:

```json
{
  "error": "Error Type",
  "message": "Detailed error message"
}
```

Handle these status codes:

- `401` - Token expired → Refresh token
- `403` - Forbidden → Show permission error
- `404` - Not found → Show not found message
- `500` - Server error → Show generic error

### Rate Limiting

- Limit: 100 requests per 15 minutes per IP
- When exceeded, show: "Too many requests, please try again later"

### Offline Support

Consider implementing:

- Local caching for frequently accessed data
- Queue for failed requests
- Offline indicators

### Testing

Use Postman or Insomnia with the examples from documentation.

---

## 🏗️ Architecture

```
Mobile App
    ↓
Mobile API (port 3001)
    ↓
├─→ Prisma → PostgreSQL Database
├─→ JWT Authentication
└─→ Main Next.js API (port 3000) for Protocol Submission
        ↓
        ├─→ PDF Generation
        ├─→ Email Sending
        └─→ Supabase Storage
```

---

## 📊 User Roles & Permissions

| Role            | Can Do                          |
| --------------- | ------------------------------- |
| **SUPER_ADMIN** | Everything                      |
| **ADMIN**       | Most operations, manage users   |
| **TESTER**      | Create/edit protocols, bookings |
| **LAB_WORKER**  | Manage lab data, protocols      |
| **CUSTOMER**    | View own protocols only         |
| **CYLINDER**    | Manage cylinder records         |

---

## 🐛 Troubleshooting

### API not starting?

- Check database connection in `.env`
- Ensure port 3001 is not in use
- Run `npm install` first

### 401 Unauthorized?

- Token expired → Use refresh token endpoint
- Token invalid → User needs to login again

### Protocol submission fails?

- Ensure main Next.js app is running (port 3000)
- Check `MAIN_API_URL` in `.env`

### Can't find endpoint?

- Check `MOBILE_API_COMPLETE_REFERENCE.md` for correct path
- Ensure correct HTTP method (GET/POST/PUT/DELETE)

---

## 💡 Best Practices

1. **Always validate tokens** before making requests
2. **Store tokens securely** (use platform-specific secure storage)
3. **Implement retry logic** for network failures
4. **Cache master data** (products, emails, recipients)
5. **Show loading states** for all API calls
6. **Handle errors gracefully** with user-friendly messages
7. **Test on slow networks** (simulate 3G)

---

## 📞 Support

### Documentation Files

- Full API Reference: `MOBILE_API_COMPLETE_REFERENCE.md`
- Setup Guide: `SETUP_GUIDE.md`
- Form Submission: `FORM_SUBMISSION_ENDPOINTS.md`
- Quick Reference: `QUICK_REFERENCE.md`
- Integration Guide: `INTEGRATION_GUIDE.md`

### Questions?

- Check documentation first
- Review code examples in docs
- Test endpoints with curl/Postman

---

## ✅ Integration Checklist

Use this to track your progress:

### Setup

- [ ] API running locally
- [ ] Environment configured
- [ ] Health check working
- [ ] Postman/Insomnia collection created

### Authentication

- [ ] Register endpoint working
- [ ] Login endpoint working
- [ ] Token storage implemented
- [ ] Refresh token flow working
- [ ] Logout working

### Core Features

- [ ] User profile screen
- [ ] Dashboard with stats
- [ ] Bookings list
- [ ] Create/edit booking
- [ ] Notifications list
- [ ] Mark notifications as read

### Protocol Form (Critical)

- [ ] Load master data (products, emails, recipients)
- [ ] Customer search working
- [ ] Order validation working
- [ ] Form with multiple lass sections
- [ ] Signature capture
- [ ] Image upload
- [ ] Protocol submission working
- [ ] Draft save/load working

### Testing

- [ ] Tested on iOS
- [ ] Tested on Android
- [ ] Tested offline behavior
- [ ] Tested error scenarios
- [ ] Tested with slow network

---

## 🎉 You're Ready!

Start with:

1. Read `SETUP_GUIDE.md`
2. Get the API running
3. Implement authentication
4. Build one feature at a time

**Good luck!** 🚀

---

**Last Updated**: 2025-11-30
**API Version**: 1.0.0
**Base URL**: `http://localhost:3001/api/v1`
