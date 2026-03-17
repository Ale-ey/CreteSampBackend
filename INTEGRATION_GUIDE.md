# Integration Guide - Protocol Submission with PDF Generation

## Overview

Protocol submission in the mobile API requires integration with the existing PDF generation and email utilities from the main Next.js application. This guide explains how to set this up.

## Why This Integration is Needed

The protocol submission flow involves:

1. Creating/updating protocol in the database
2. Generating PDF documents (external and internal versions)
3. Uploading PDFs to Supabase storage
4. Sending email notifications with PDF attachments
5. Creating notifications

These utilities already exist in your main project and should be reused.

## Integration Steps

### Step 1: Link Utilities

The mobile API needs access to these utilities from your main project:

- `utils/pdf-generator.js` - PDF generation
- `utils/email.ts` - Email sending
- `utils/notification.ts` - Notification creation
- `lib/supabase.ts` - Supabase client

**Option 1: Symbolic Link (Recommended for Development)**

```bash
# From the mobile-api directory
cd src
ln -s ../../utils ./utils
ln -s ../../lib ./lib
```

**Option 2: Copy Files**

```bash
# From the mobile-api directory
cp -r ../utils ./src/utils
cp -r ../lib ./src/lib
```

**Option 3: Shared Package (Recommended for Production)**

Create a shared package that both projects can use:

```bash
# Create a shared utilities package
mkdir ../shared-utils
cd ../shared-utils
npm init -y

# Move utilities to shared package
mv ../utils/* ./
mv ../lib/* ./

# Link to both projects
cd ../mobile-api
npm link ../shared-utils

cd ../
npm link ../shared-utils
```

### Step 2: Install Additional Dependencies

The mobile API needs these additional packages for protocol submission:

```bash
cd mobile-api
npm install @supabase/supabase-js date-fns
```

### Step 3: Create Protocol Submission Endpoint

Create the protocol submission route that uses the shared utilities.

The endpoint is already created at: `src/routes/protocol-submission.routes.js`

### Step 4: Update Environment Variables

Add Supabase configuration to your `.env`:

```env
# Supabase Configuration (from main project)
NEXT_PUBLIC_SUPABASE_URL="your_supabase_url"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your_supabase_anon_key"
SUPABASE_SERVICE_ROLE_KEY="your_service_role_key"

# SendGrid Configuration (for emails)
SENDGRID_API_KEY="your_sendgrid_api_key"
SENDGRID_FROM_EMAIL="noreply@yourdomain.com"
```

### Step 5: Register the Route

The route is already registered in `src/server.js`:

```javascript
const protocolSubmissionRoutes = require('./routes/protocol-submission.routes');
app.use(`${API_PREFIX}/protocol-submission`, protocolSubmissionRoutes);
```

## API Usage

### Submit Protocol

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
    "testingType": [...],
    "lassData": {...},
    "provtagningsdatum": "2025-12-01T10:00:00Z",
    "startTime": "09:00",
    "endTime": "15:30",
    "createdBy": "Tester Name",
    "extraInfo": "Notes"
  },
  "signatureData": "data:image/png;base64,...",
  "imageFiles": [],
  "bookingId": "booking-uuid" // Optional
}
```

### Response

```json
{
  "success": true,
  "message": "Protocol submitted successfully",
  "data": {
    "id": "protocol-uuid",
    "orderNumber": "ORD123",
    "pdfUrl": "https://...",
    "internalPdfUrl": "https://...",
    "emailsSent": true,
    "bookingStatus": "COMPLETED"
  }
}
```

## File Structure After Integration

```
mobile-api/
├── src/
│   ├── routes/
│   │   ├── protocol-submission.routes.js  // New
│   │   └── ...
│   ├── utils/                             // Linked/copied from main
│   │   ├── pdf-generator.js
│   │   ├── email.ts
│   │   └── notification.ts
│   ├── lib/                               // Linked/copied from main
│   │   ├── supabase.ts
│   │   └── prisma.ts
│   └── server.js
└── package.json
```

## Alternative Approach: API Proxy

If you don't want to duplicate utilities, you can proxy protocol submission requests to the main Next.js API:

```javascript
// In mobile-api/src/routes/protocol-submission.routes.js
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Forward request to main API
    const response = await fetch(
      `${process.env.MAIN_API_URL}/api/submit-form`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(req.body),
      }
    );

    const data = await response.json();

    return res.status(response.status).json(data);
  } catch (error) {
    console.error('Protocol submission error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to submit protocol',
    });
  }
});
```

Add to `.env`:

```env
MAIN_API_URL="http://localhost:3000"  # Your main Next.js app URL
```

This approach:

- ✅ No code duplication
- ✅ Maintains single source of truth
- ✅ Easier to maintain
- ❌ Requires main app to be running
- ❌ Additional network hop

## Testing Protocol Submission

### Test with curl:

```bash
# 1. Login to get token
TOKEN=$(curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"tester@example.com","password":"password123"}' \
  | jq -r '.data.accessToken')

# 2. Submit protocol
curl -X POST http://localhost:3001/api/v1/protocol-submission \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d @protocol-data.json
```

### Test with Postman:

1. Create a POST request to `/api/v1/protocol-submission`
2. Add Authorization header: `Bearer {token}`
3. Set body to JSON with the protocol data
4. Send request

## Troubleshooting

### Error: Cannot find module 'utils/pdf-generator'

**Solution**: Ensure utilities are properly linked or copied. Check that the path is correct.

### Error: Supabase client not initialized

**Solution**: Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set in `.env`

### Error: Failed to send email

**Solution**: Check SendGrid API key and verify email configuration.

### PDF generation fails

**Solution**: Ensure all required dependencies are installed:

```bash
npm install @react-pdf/renderer pdfkit pdfkit-table
```

## Production Deployment

For production:

1. Use environment-specific URLs for Supabase and main API
2. Set up proper CORS between mobile API and main app
3. Consider using a reverse proxy (nginx) to route requests
4. Use a shared utilities package or monorepo structure
5. Implement proper error logging and monitoring

## Support

For issues with protocol submission integration, check:

- Main app's `app/api/submit-form/route.ts` for reference implementation
- `utils/pdf-generator.js` for PDF generation logic
- `utils/email.ts` for email sending logic
- Environment variables are correctly set
