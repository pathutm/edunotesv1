# EduNotes Feature Map by User Role

## 🎯 User Roles

### 👨‍🎓 STUDENTS (End Users/Customers)
- **Who**: Students in grades 5-12
- **Purpose**: Purchase and access study materials
- **No Admin Access Required**: Students work independently

### 👨‍💼 ADMIN (Content Managers)
- **Who**: Developers, Faculty, Content creators
- **Purpose**: Upload content, manage sales, view analytics
- **Has Student Access**: Admins can also use student features

---

## 📋 Feature Comparison Table

| Feature | Students | Admin | Notes |
|---------|----------|-------|-------|
| **🔐 Authentication** |
| Register Account | ✅ | ❌ | Students register themselves |
| Login | ✅ | ✅ | Same login page, different credentials |
| **🏪 Storefront** |
| Browse Store | ✅ | ✅ | View published content |
| Filter by Grade | ✅ | ✅ | Grades 5-12 |
| Filter by Subject | ✅ | ✅ | All subjects |
| Search Content | ✅ | ✅ | Search titles/descriptions |
| View Product Details | ✅ | ✅ | Preview before purchase |
| **💰 Purchasing** |
| Buy Content | ✅ | ✅ | Payment integration |
| View Purchase History | ✅ | ✅ | In My Library |
| **📚 My Library** |
| Access Purchased Content | ✅ | ✅ | Lifetime access |
| Read PDFs | ✅ | ✅ | Secure viewer with watermark |
| Filter Library | ✅ | ✅ | By subject, search |
| **📊 Admin Dashboard** |
| View Dashboard | ❌ | ✅ | **Admin Only** |
| Upload Content | ❌ | ✅ | **Admin Only** |
| Edit Content | ❌ | ✅ | **Admin Only** |
| Delete Content | ❌ | ✅ | **Admin Only** |
| Publish/Draft Toggle | ❌ | ✅ | **Admin Only** |
| View Sales Analytics | ❌ | ✅ | **Admin Only** |
| View Transactions | ❌ | ✅ | **Admin Only** |
| View Revenue Charts | ❌ | ✅ | **Admin Only** |

---

## 🔒 Access Control Logic

### Frontend Protection

```javascript
// Admin Dashboard - Only admins can access
if (currentUser.role !== 'admin') {
  window.location.href = '/';  // Redirect to home
}

// Navigation - Admin link only shown to admins
{isAdmin && (
  <Link to="/admin">Admin Dashboard</Link>
)}
```

### Backend Protection

```javascript
// All routes require authentication
router.use(authenticate);

// Admin-only routes require admin role
router.post('/', requireAdmin, ...);  // Create content
router.patch('/:id', requireAdmin, ...);  // Update content
router.delete('/:id', requireAdmin, ...);  // Delete content
```

---

## 🚀 User Flows

### Student Flow (No Admin Needed)

```
1. Visit Home Page (/)
   ↓
2. Browse Store (/store)
   - Select Grade
   - Select Subject
   - View Content
   ↓
3. Purchase Content
   - Click "Buy Now"
   - Complete Payment
   ↓
4. Access Library (/my-library)
   - View Purchased Content
   - Read PDFs
   - Offline Access (PWA)
```

### Admin Flow

```
1. Login with Admin Credentials
   ↓
2. Access Admin Dashboard (/admin)
   - View Sales Analytics
   - Manage Content
   ↓
3. Upload New Content
   - Fill Content Form
   - Upload PDF
   - Set Price & Metadata
   - Publish
   ↓
4. Content Appears in Student Store
   ↓
5. Monitor Sales & Revenue
```

---

## 🎨 UI/UX Separation

### Student-Facing Pages
- **Home** (`/`) - Public landing page
- **Store** (`/store`) - Browse and purchase
- **My Library** (`/my-library`) - Personal content
- **Login** (`/login`) - Authentication

### Admin-Facing Pages
- **Admin Dashboard** (`/admin`) - Content & sales management
  - Content Management Tab
  - Transactions Tab
  - Sales Analytics

### Navigation Logic
- **Students**: See Home, Store, My Library (when logged in)
- **Admins**: See Home, Store, My Library, **+ Admin Dashboard**

---

## 🔐 Security Implementation

### Role-Based Access Control (RBAC)

1. **JWT Token** contains user role
2. **Frontend** checks role before showing admin features
3. **Backend** validates role on protected routes
4. **Middleware** blocks non-admin access to admin endpoints

### Protection Layers

```
┌─────────────────────────────────────┐
│  Frontend UI                        │
│  - Hide admin links from students   │
│  - Redirect non-admins from /admin │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  API Request with JWT Token        │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Backend Middleware                 │
│  - authenticate() - Verify token    │
│  - requireAdmin() - Check role      │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Route Handler                      │
│  - Process request                  │
│  - Return data                      │
└─────────────────────────────────────┘
```

---

## 📊 Data Access by Role

### Students Can Access:
- ✅ Published content only (`is_published: true`)
- ✅ Their own purchase history
- ✅ Their own library
- ✅ Public store information

### Students CANNOT Access:
- ❌ Draft/unpublished content
- ❌ Other students' purchases
- ❌ Sales analytics
- ❌ Content management
- ❌ Admin dashboard

### Admins Can Access:
- ✅ All content (published + draft)
- ✅ All transactions
- ✅ All sales data
- ✅ Content CRUD operations
- ✅ All student features

---

## 🎯 Key Design Principles

1. **Separation of Concerns**
   - Student features = Frontend storefront
   - Admin features = Separate dashboard

2. **No Admin Dependency for Students**
   - Students can register independently
   - Students can purchase without admin intervention
   - Students can access library without admin

3. **Role-Based UI**
   - Admin links only visible to admins
   - Student features available to all authenticated users
   - Public features available to everyone

4. **Security First**
   - Frontend checks role (UX)
   - Backend validates role (Security)
   - Double protection layer

---

## 📝 Registration & Role Assignment

### Student Registration
```javascript
// When student registers
{
  email: "student@example.com",
  password: "hashed_password",
  role: "student",  // Auto-assigned
  purchased_content_ids: []
}
```

### Admin Account
```javascript
// Pre-created admin account
{
  email: "admin@edunotes.com",
  password: "admin123",
  role: "admin",  // Manually set
  purchased_content_ids: []
}
```

**Note**: New registrations are always `student` role. Admin accounts must be created manually or via database.

---

## ✅ Current Implementation Status

### ✅ Implemented
- [x] Student registration/login
- [x] Student storefront
- [x] Student library
- [x] Admin dashboard
- [x] Role-based access control
- [x] Content upload (admin)
- [x] Sales analytics (admin)
- [x] Secure PDF viewer
- [x] Payment flow (simulated)

### 🔄 Ready for Enhancement
- [ ] Real payment gateway integration
- [ ] Email notifications
- [ ] Content versioning
- [ ] Bulk upload
- [ ] Faculty role (separate from admin)

---

## 🎓 Summary

**Students** = Independent users who can:
- Register themselves
- Browse and purchase content
- Access their library
- **No admin intervention needed**

**Admin** = Content managers who can:
- Upload and manage content
- View sales and analytics
- Control content visibility
- **Also has access to all student features**

The system is designed so **students work completely independently** - they don't need admin access or intervention to use the app!

