# EduNotes Backend API

Custom backend API for the EduNotes tuition app.

## Features

- **Authentication**: JWT-based auth with login, register, and user management
- **Content Management**: Full CRUD operations for study materials
- **Transaction Management**: Purchase tracking and sales analytics
- **File Uploads**: Secure file upload with multer
- **SQLite Database**: Lightweight database for development and production

## Setup

1. Install dependencies:
```bash
cd backend
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration:
```env
PORT=3000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

4. Start the server:
```bash
npm run dev
```

The server will:
- Initialize the SQLite database
- Create necessary tables
- Create a default admin user (admin@edunotes.com / admin123)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)
- `PATCH /api/auth/me` - Update current user (requires auth)
- `POST /api/auth/logout` - Logout user

### Content
- `GET /api/entities/Content` - List all content
- `GET /api/entities/Content?is_published=true&grade=10` - Filter content
- `GET /api/entities/Content/:id` - Get single content
- `POST /api/entities/Content` - Create content (Admin only)
- `PATCH /api/entities/Content/:id` - Update content (Admin only)
- `DELETE /api/entities/Content/:id` - Delete content (Admin only)

### Transactions
- `GET /api/entities/Transaction` - List all transactions
- `GET /api/entities/Transaction?student_email=...` - Filter transactions
- `POST /api/entities/Transaction` - Create transaction
- `PATCH /api/entities/Transaction/:id` - Update transaction

### File Upload
- `POST /api/integrations/Core/UploadFile` - Upload file (requires auth)

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Default Admin User

On first run, a default admin user is created:
- Email: `admin@edunotes.com`
- Password: `admin123`

**⚠️ Change this password in production!**

## Database

The app uses SQLite by default. The database file is created at `backend/database.sqlite`.

### Tables
- `users` - User accounts and authentication
- `content` - Study materials and notes
- `transactions` - Purchase records

## File Uploads

Uploaded files are stored in `backend/uploads/` directory. Make sure this directory exists and has write permissions.

Supported file types:
- PDFs
- Images (JPEG, PNG, GIF)

Max file size: 50MB

## Production Deployment

1. Change `JWT_SECRET` to a strong random string
2. Update `FRONTEND_URL` to your production frontend URL
3. Consider using PostgreSQL or MySQL for production
4. Set up proper file storage (S3, Cloudinary, etc.)
5. Enable HTTPS
6. Set up proper CORS configuration

## Development

The server uses `node --watch` for auto-reload during development. For production, use:
```bash
npm start
```

