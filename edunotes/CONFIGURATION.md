# Base44 API Configuration Guide

## Step 1: Create Environment File

Create a `.env` file in the root directory of your project:

```bash
# .env
VITE_BASE44_URL=https://your-base44-api-url.com
```

**Important:** Replace `https://your-base44-api-url.com` with your actual Base44 API endpoint.

## Step 2: Verify API Endpoints

The Base44 client expects the following API structure:

### Authentication Endpoints
- `GET ${BASE_URL}/auth/me` - Get current user
- `PATCH ${BASE_URL}/auth/me` - Update user profile
- `POST ${BASE_URL}/auth/logout` - Logout user
- `GET ${BASE_URL}/auth/login?redirect=...` - Login redirect

### Content Entity Endpoints
- `GET ${BASE_URL}/entities/Content` - List all content
- `GET ${BASE_URL}/entities/Content?sort=...&filter=...` - Filter content
- `POST ${BASE_URL}/entities/Content` - Create content
- `PATCH ${BASE_URL}/entities/Content/:id` - Update content
- `DELETE ${BASE_URL}/entities/Content/:id` - Delete content

### Transaction Entity Endpoints
- `GET ${BASE_URL}/entities/Transaction` - List transactions
- `GET ${BASE_URL}/entities/Transaction?filter=...` - Filter transactions
- `POST ${BASE_URL}/entities/Transaction` - Create transaction

### File Upload Endpoint
- `POST ${BASE_URL}/integrations/Core/UploadFile` - Upload file (returns `{ url: "..." }` or `{ file_url: "..." }`)

## Step 3: Authentication Token

The app expects the authentication token to be stored in `localStorage` with one of these keys:
- `auth_token` (preferred)
- `token` (fallback)

The token should be a Bearer token format and will be sent in the `Authorization` header:
```
Authorization: Bearer <token>
```

## Step 4: Customize API Client (Optional)

If your Base44 API has a different structure, you can modify `src/api/base44Client.js`:

1. Update the `BASE_URL` constant or use environment variable
2. Adjust endpoint paths to match your API
3. Modify request/response handling as needed

## Testing the Configuration

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Check the browser console for any API errors
3. Try logging in - the app should redirect to your Base44 login page
4. After login, verify that user data loads correctly

## Troubleshooting

### API calls failing
- Verify `VITE_BASE44_URL` is set correctly in `.env`
- Check that your Base44 API is accessible
- Ensure CORS is configured on your API server
- Verify authentication token is being stored correctly

### Authentication not working
- Check that login redirect URL is correct
- Verify token is being saved to localStorage after login
- Ensure token format matches what your API expects

### File uploads failing
- Verify the upload endpoint accepts FormData
- Check that the response format matches expected structure
- Ensure file size limits are configured on your server

## Example .env File

```env
# Base44 API Configuration
VITE_BASE44_URL=https://api.base44.com

# Optional: Add other environment variables
# VITE_APP_NAME=EduNotes
# VITE_PAYMENT_GATEWAY=razorpay
```

