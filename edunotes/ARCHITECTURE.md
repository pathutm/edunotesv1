# EduNotes Architecture & Feature Mapping

## User Roles

### 1. **Students** (End Users/Customers)
- **Who**: Students in grades 5-12 who purchase and access study materials
- **Access**: Public storefront + Personal library
- **Authentication**: Email/Phone registration and login
- **Purpose**: Browse, purchase, and access purchased content

### 2. **Admin** (Content Managers)
- **Who**: Developers, Faculty, Content creators
- **Access**: Admin dashboard + All student features
- **Authentication**: Admin credentials (separate from students)
- **Purpose**: Upload content, manage sales, view analytics

---

## Feature Mapping by Role

### 🎓 STUDENT FEATURES (Frontend Only)

#### Authentication
- ✅ **Register Account** (`/login` - Sign Up)
  - Email/Phone registration
  - Password creation
  - Auto-assigned role: `student`
  
- ✅ **Login** (`/login`)
  - Email/Password authentication
  - JWT token storage
  - Session management

#### Storefront (`/store`)
- ✅ **Browse Content**
  - View all published content
  - Grade-based filtering (5-12)
  - Subject-based filtering
  - Search functionality
  
- ✅ **Product Preview**
  - View content title, description
  - See thumbnail/preview
  - View price and purchase count
  
- ✅ **Purchase Content**
  - "Buy Now" button
  - Payment modal (Razorpay/Stripe ready)
  - Transaction creation
  - Automatic library access

#### My Library (`/my-library`)
- ✅ **Access Purchased Content**
  - View all purchased content
  - Filter by subject
  - Search library
  
- ✅ **Read Content**
  - Secure PDF viewer
  - Watermarked content
  - Screenshot/copy protection
  - Offline access (PWA)

#### Home Page (`/`)
- ✅ **Public Information**
  - App features and benefits
  - How it works
  - Subject preview
  - Call-to-action buttons

---

### 👨‍💼 ADMIN FEATURES (Separate Dashboard)

#### Authentication
- ✅ **Admin Login** (Same `/login` but with admin credentials)
  - Separate admin account
  - Role: `admin`
  - Access to admin dashboard

#### Admin Dashboard (`/admin`)
- ✅ **Content Management System (CMS)**
  - Upload PDF files
  - Set content metadata:
    - Title, Description
    - Grade (5-12)
    - Subject
    - Chapter
    - Content Type (Notes/Answer Key/Bundle)
    - Price
    - Thumbnail image
  - Publish/Draft toggle
  - Edit existing content
  - Delete content
  - View content list with search

- ✅ **Sales Dashboard**
  - Total revenue
  - Total sales count
  - Unique customers
  - Published content count
  - Revenue chart (last 7 days)
  - Transaction history table
  - Filter by date, student, status

#### Admin Access to Student Features
- ✅ Admins can also:
  - Browse store (like students)
  - Purchase content (for testing)
  - Access their library

---

## Access Control Logic

### Backend (API Level)

```javascript
// All routes require authentication
router.use(authenticate);

// Admin-only routes
router.post('/', requireAdmin, ...);      // Create content
router.patch('/:id', requireAdmin, ...);  // Update content
router.delete('/:id', requireAdmin, ...); // Delete content

// Student routes (authenticated users)
router.get('/', ...);                     // List content (all users)
router.post('/', ...);                    // Create transaction (all users)
```

### Frontend (UI Level)

```javascript
// Check user role
const isAdmin = user?.role === 'admin';

// Show admin dashboard link only to admins
{isAdmin && (
  <Link to="/admin">Admin Dashboard</Link>
)}

// Redirect non-admins from admin routes
if (currentUser.role !== 'admin') {
  window.location.href = '/';
}
```

---

## Data Flow

### Student Purchase Flow
1. Student browses `/store`
2. Selects grade → Subject → Content
3. Clicks "Buy Now"
4. Payment modal opens
5. Payment processed (simulated)
6. Transaction created in database
7. User's `purchased_content_ids` updated
8. Content appears in `/my-library`
9. Student can read content with watermark

### Admin Content Upload Flow
1. Admin logs in → Redirected to `/admin`
2. Clicks "Upload Content"
3. Fills form:
   - Uploads PDF file
   - Sets metadata (grade, subject, price, etc.)
   - Uploads thumbnail (optional)
4. Content saved to database
5. Admin can publish/draft
6. Published content appears in student store

---

## Database Schema

### Users Table
```javascript
{
  id: string,
  email: string (unique),
  phone: string,
  full_name: string,
  password_hash: string,
  role: 'student' | 'admin',  // Role separation
  purchased_content_ids: string[],  // Array of content IDs
  created_at: timestamp,
  updated_at: timestamp
}
```

### Content Table
```javascript
{
  id: string,
  title: string,
  description: string,
  grade: number (5-12),
  subject: string,
  chapter: string,
  content_type: 'notes' | 'answer_key' | 'bundle',
  price: number,
  file_url: string,
  thumbnail_url: string,
  is_published: boolean,  // Only published content visible to students
  purchase_count: number,
  created_at: timestamp,
  updated_at: timestamp
}
```

### Transactions Table
```javascript
{
  id: string,
  student_email: string,
  student_name: string,
  content_id: string,
  content_title: string,
  amount: number,
  payment_status: 'pending' | 'success' | 'failed',
  payment_id: string,
  payment_method: string,
  created_at: timestamp,
  updated_at: timestamp
}
```

---

## Security & Access Control

### Role-Based Access Control (RBAC)

1. **Public Routes** (No auth required)
   - `/` - Home page
   - `/store` - Browse content (read-only)

2. **Student Routes** (Requires `role: 'student'`)
   - `/my-library` - Personal library
   - Purchase actions
   - Content viewing

3. **Admin Routes** (Requires `role: 'admin'`)
   - `/admin` - Admin dashboard
   - Content CRUD operations
   - Sales analytics

### Middleware Protection

```javascript
// backend/middleware/auth.js
export const authenticate = (req, res, next) => {
  // Verify JWT token
  // Attach user to req.user
};

export const requireAdmin = (req, res, next) => {
  // Check if req.user.role === 'admin'
  // Return 403 if not admin
};
```

---

## Feature Separation Summary

| Feature | Students | Admin |
|---------|----------|-------|
| **Browse Store** | ✅ | ✅ |
| **Purchase Content** | ✅ | ✅ (for testing) |
| **My Library** | ✅ | ✅ |
| **Upload Content** | ❌ | ✅ |
| **Edit Content** | ❌ | ✅ |
| **Delete Content** | ❌ | ✅ |
| **View Sales** | ❌ | ✅ |
| **View Analytics** | ❌ | ✅ |
| **Publish/Draft** | ❌ | ✅ |

---

## Default Accounts

### Admin Account (Pre-created)
- **Email**: `admin@edunotes.com`
- **Password**: `admin123`
- **Role**: `admin`
- **Created**: Automatically on first database init

### Student Account
- **Created**: Via registration form
- **Role**: Auto-assigned as `student`
- **Access**: Store + Library only

---

## API Endpoints by Role

### Public Endpoints
- `GET /api/health` - Health check
- `GET /` - API info

### Student Endpoints (Authenticated)
- `POST /api/auth/register` - Register account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `PATCH /api/auth/me` - Update profile
- `GET /api/entities/Content` - List published content
- `POST /api/entities/Transaction` - Create purchase
- `GET /api/integrations/Core/UploadFile` - (Not used by students)

### Admin Endpoints (Authenticated + Admin Role)
- All student endpoints +
- `POST /api/entities/Content` - Create content
- `PATCH /api/entities/Content/:id` - Update content
- `DELETE /api/entities/Content/:id` - Delete content
- `GET /api/entities/Transaction` - View all transactions
- `POST /api/integrations/Core/UploadFile` - Upload files

---

## Key Design Decisions

1. **Role Separation**: Clear distinction between `student` and `admin` roles
2. **Admin Dashboard**: Separate route (`/admin`) not accessible to students
3. **Content Visibility**: Only `is_published: true` content visible in store
4. **Purchase Tracking**: Transactions linked to student email
5. **Library Access**: Based on `purchased_content_ids` array in user record
6. **Security**: JWT-based auth with role verification on both frontend and backend

---

## Future Enhancements

- [ ] Faculty role (separate from admin, can upload but not delete)
- [ ] Student grade verification
- [ ] Content versioning
- [ ] Bulk content upload
- [ ] Content categories/tags
- [ ] Student progress tracking
- [ ] Reviews and ratings

