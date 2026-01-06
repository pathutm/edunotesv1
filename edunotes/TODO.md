# EduNotes Setup Tasks

## Database Setup (URGENT - Required for signup to work)
- [x] Create database tables in Supabase dashboard
  - Go to https://supabase.com/dashboard/project/lpnbedhxrumvmbpvifsw
  - Navigate to SQL Editor
  - Copy and paste contents of `backend/database/init.sql`
  - Click Run to execute
  - Restart backend server after creating tables

## Environment Configuration
- [ ] Create `.env` file in root directory with:
  ```
  VITE_API_URL=http://localhost:3000/api
  ```
- [ ] Create `.env` file in `backend/` directory with:
  ```
  PORT=3000
  FRONTEND_URL=http://localhost:5176
  JWT_SECRET=your-super-secret-jwt-key-change-this
  ```

## Testing
- [ ] Test user signup functionality
- [ ] Test user login functionality
- [ ] Test content upload (admin)
- [ ] Test content purchase flow

## Current Status
- ✅ Frontend dev server running on http://localhost:5176
- ✅ Backend server running on http://localhost:3000
- ✅ Supabase client configured
- ✅ Database tables created in Supabase
- ✅ Backend API routes working
- ❌ Supabase email validation failing - needs project configuration

## Supabase Configuration Issue (URGENT)
The authentication is failing because Supabase is rejecting email addresses. This is likely due to:
1. Email domain restrictions in Supabase Auth settings
2. Authentication not properly enabled in the Supabase project
3. Missing SMTP configuration for email verification

**Action Required:**
1. Go to https://supabase.com/dashboard/project/lpnbedhxrumvmbpvifsw
2. Navigate to Authentication > Settings
3. Ensure "Enable email confirmations" is OFF for development
4. Check if there are any email domain restrictions
5. Verify SMTP settings are configured (optional for development)
6. Try creating a test user manually in Authentication > Users
