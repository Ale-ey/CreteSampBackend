# What's New - Complete Mobile API Update

## Summary

The mobile API has been significantly enhanced to include **ALL** existing functionality from your Next.js application, including the critical features you mentioned:

## ✅ New Features Added

### 1. **Admin Dashboard Endpoints** ✨

Complete admin dashboard statistics and management:

- **GET `/api/v1/admin/stats/basic`** - Quick stats (protocols, staff, online users)
- **GET `/api/v1/admin/stats`** - Comprehensive dashboard (overtime, trends, customer data)
- **GET `/api/v1/admin/workers`** - List all staff members
- **GET `/api/v1/admin/customer-management`** - Pending customer approvals
- **POST `/api/v1/admin/customer-management/:id/verify`** - Approve customers
- **DELETE `/api/v1/admin/customer-management/:id/reject`** - Reject registrations

**File**: `src/routes/admin.routes.js`

### 2. **Customer Search Functionality** 🔍

Advanced customer lookup by multiple criteria:

- **GET `/api/v1/customers/search?littroNumber=L123`** - Search by littro number
- **GET `/api/v1/customers/search?arbetsplatsNumber=ARB001`** - Search by workplace
- **GET `/api/v1/customers/search?kundNummer=KUND001`** - Search by customer number
- **GET `/api/v1/customers/search?kundName=Name`** - Search by name

**File**: `src/routes/customer.routes.js` (updated)

### 3. **Protocol Submission with PDF & Email** 📄

Complete protocol submission workflow:

- **POST `/api/v1/protocol-submission`** - Submit protocol (generates PDF, sends email)
- **POST `/api/v1/protocol-submission/draft`** - Save as draft

**Features:**

- ✅ PDF generation (external and internal versions)
- ✅ Email sending with attachments
- ✅ Supabase storage integration
- ✅ Automatic customer/product creation
- ✅ Booking status updates
- ✅ Notification creation

**File**: `src/routes/protocol-submission.routes.js`

### 4. **Universal User Authentication** 🔐

Authentication now supports **ALL** user types (not just customers):

- **Tester** registration and login
- **Lab Worker** registration and login
- **Customer** registration and login
- **Cylinder** user registration and login

**Updated Endpoint:**

```http
POST /api/v1/auth/register
{
  "email": "tester@example.com",
  "password": "password123",
  "name": "Tester Name",
  "phone": "+46123456789",
  "user_role": "TESTER"  // TESTER | CUSTOMER | LAB_WORKER | CYLINDER
}
```

**File**: `src/routes/auth.routes.js` (updated)

---

## 📁 Updated File Structure

```
mobile-api/
├── src/
│   ├── routes/
│   │   ├── auth.routes.js              ✅ UPDATED - All user types
│   │   ├── admin.routes.js             🆕 NEW - Dashboard stats
│   │   ├── customer.routes.js          ✅ UPDATED - Search added
│   │   ├── protocol-submission.routes.js 🆕 NEW - PDF & Email
│   │   ├── booking.routes.js
│   │   ├── protocol.routes.js
│   │   ├── user.routes.js
│   │   ├── notification.routes.js
│   │   ├── cylinder.routes.js
│   │   └── event.routes.js
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── utils/
│   │   └── jwt.util.js
│   └── server.js                       ✅ UPDATED - New routes added
├── .env.example                        ✅ UPDATED - New variables
├── INTEGRATION_GUIDE.md                🆕 NEW - Protocol submission guide
├── MOBILE_API_COMPLETE_REFERENCE.md   🆕 NEW - Full API reference
├── README.md
├── API_DOCUMENTATION.md
├── SETUP_GUIDE.md
├── QUICK_REFERENCE.md
└── CHANGELOG.md

```
