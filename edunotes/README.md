# EduNotes - Tuition App MVP

A comprehensive tuition app for selling study materials (notes, answer keys) to students in grades 9-10.

## Features

### Admin Features
- Secure admin login
- Content Management System (CMS)
  - PDF uploader
  - Categorization by Grade, Subject, Chapter
  - Price tagging
  - Publish/Draft toggle
- Sales Dashboard
  - Revenue tracking
  - Transaction history
  - Sales analytics

### Student Features
- User authentication (Email/Phone)
- Storefront
  - Grade-based filtering
  - Subject folders
  - Product preview
  - Search functionality
- Integrated Payment Gateway (Razorpay/Stripe ready)
- My Library - Lifetime access to purchased content

### Content Protection
- In-app PDF viewer
- Screenshot/copy prevention
- Watermarking with student name/email

### PWA Features
- Add to Home Screen
- Offline access (cached PDFs)

## Tech Stack

### Frontend
- React 18 + Vite
- React Router v6
- TanStack Query (React Query)
- Tailwind CSS + shadcn/ui components
- Framer Motion
- Recharts
- Lucide React icons
- PWA support

### Backend
- Node.js + Express
- SQLite database
- JWT authentication
- Multer for file uploads
- RESTful API

## Quick Start

### 1. Install Dependencies

**Frontend:**
```bash
npm install
```

**Backend:**
```bash
cd backend
npm install
```

### 2. Configure Backend

Create `backend/.env`:
```env
PORT=3000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your-super-secret-jwt-key
```

### 3. Start Backend Server

```bash
cd backend
npm run dev
```

The backend will:
- Initialize SQLite database
- Create default admin user: `admin@edunotes.com` / `admin123`

### 4. Configure Frontend

Create `.env` in root:
```env
VITE_API_URL=http://localhost:3000/api
```

### 5. Start Frontend

```bash
npm run dev
```

## Default Credentials

**Admin:**
- Email: `admin@edunotes.com`
- Password: `admin123`

⚠️ **Change these in production!**

## Project Structure

```
edunotes/
├── backend/                 # Backend API
│   ├── routes/             # API routes
│   ├── database/           # Database setup
│   ├── middleware/         # Auth middleware
│   ├── uploads/            # Uploaded files
│   └── server.js           # Express server
├── src/                    # Frontend
│   ├── api/               # API client
│   ├── components/        # React components
│   ├── pages/             # Page components
│   └── lib/               # Utilities
└── public/                # Static assets
```

## API Documentation

See `backend/README.md` for complete API documentation.

## Payment Integration

Update `src/components/store/PurchaseModal.jsx` to integrate with Razorpay/Stripe.

## Production Deployment

1. Update environment variables
2. Change default admin password
3. Set up proper file storage (S3, Cloudinary)
4. Enable HTTPS
5. Configure CORS properly
6. Consider PostgreSQL/MySQL for production

## License

All rights reserved.
