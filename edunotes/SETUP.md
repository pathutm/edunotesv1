# Quick Setup Guide

## Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create `.env` file** (PowerShell):
   ```powershell
   @"
   PORT=3000
   FRONTEND_URL=http://localhost:5173
   JWT_SECRET=your-super-secret-jwt-key-change-this
   "@ | Out-File -FilePath .env -Encoding utf8
   ```

   Or manually create `.env` with:
   ```
   PORT=3000
   FRONTEND_URL=http://localhost:5173
   JWT_SECRET=your-super-secret-jwt-key-change-this
   ```

4. **Start backend server:**
   ```bash
   npm run dev
   ```

## Frontend Setup

1. **Navigate to root directory:**
   ```bash
   cd ..
   ```

2. **Create `.env` file:**
   ```
   VITE_API_URL=http://localhost:3000/api
   ```

3. **Start frontend:**
   ```bash
   npm run dev
   ```

## Default Admin Credentials

- Email: `admin@edunotes.com`
- Password: `admin123`

⚠️ **Change these in production!**

## Troubleshooting

### Backend won't start
- Make sure all dependencies are installed: `npm install`
- Check that `.env` file exists in `backend/` directory
- Verify port 3000 is not in use

### Frontend can't connect to backend
- Ensure backend is running on port 3000
- Check `VITE_API_URL` in frontend `.env` file
- Verify CORS is configured correctly in backend

### Database issues
- Database file is created automatically at `backend/database.json`
- Delete `backend/database.json` to reset database
- Default admin user will be recreated on next start

