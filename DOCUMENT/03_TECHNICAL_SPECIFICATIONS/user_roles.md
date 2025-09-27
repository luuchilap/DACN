# USER ROLES - IELTS PRACTICE SYSTEM

## 🎯 SIMPLIFIED ROLE STRUCTURE

The application has **ONLY 2 ROLES** for maximum simplicity:

---

## 1. 👨‍🎓 **STUDENT ROLE**
**Database:** `role = 'student'` (default)
**Primary user type** - 95% of all users

### ✅ Permissions:
- Take all IELTS tests (Reading, Listening, Writing, Speaking)
- View test results and AI feedback
- Save vocabulary/grammar to personal knowledge bank
- Access personalized exercises and vocabulary games
- Browse course marketplace
- Purchase courses with Stripe
- Access purchased course content
- View personal dashboard and progress
- Participate in leaderboards

### ❌ Restrictions:
- Cannot access admin panel
- Cannot create or manage tests
- Cannot manage other users
- Cannot upload course content

---

## 2. 👨‍💼 **ADMIN ROLE** 
**Database:** `role = 'admin'`
**System manager** - handles all administrative tasks

### ✅ Permissions:
- **Full system access**
- Create/edit/delete IELTS tests
- Upload and manage course content
- Set course pricing and descriptions
- Manage user accounts (view, edit, delete)
- Assign roles (student/admin)
- View system analytics and reports
- Monitor user activity and performance
- Content moderation
- System configuration

### 📝 Course Management:
Admin uploads courses with:
- Course title and description
- **Instructor name** (display only - not a user role)
- Video content and materials
- Pricing information
- Skill focus and difficulty level

**Note:** The business relationship between admin and external instructors is handled outside the app.

---

## 🔒 **ROLE-BASED ACCESS CONTROL**

### Frontend Routes:
```typescript
// Student routes
/dashboard
/tests/*
/results/*
/knowledge-bank
/exercises
/games
/marketplace
/courses/*

// Admin routes (protected)
/admin/*
/admin/tests
/admin/users
/admin/courses
/admin/analytics
```

### Backend Middleware:
```javascript
// Check admin permission
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// Check authenticated user
function requireAuth(req, res, next) {
  // JWT token validation
  // All authenticated users (student/admin) can proceed
}
```

---

## 💾 **DATABASE IMPLEMENTATION**

```sql
-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role VARCHAR(20) DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Courses table (admin-managed)
CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  instructor_name VARCHAR(255), -- Display name only
  price DECIMAL(10,2),
  skill_focus VARCHAR(50),
  difficulty_level VARCHAR(50),
  created_by INTEGER REFERENCES users(id), -- Admin who uploaded
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🚀 **IMPLEMENTATION BENEFITS**

### ✅ Advantages of 2-Role System:
- **Simplicity**: Easy to understand and implement
- **Security**: Clear permission boundaries
- **Scalability**: Can add roles later if needed
- **Development Speed**: Faster to build and test
- **Maintenance**: Fewer edge cases and bugs

### 🔄 **Future Expansion** (if needed):
- **Moderator**: Content review role
- **Super Admin**: System configuration only
- **Organization Admin**: For institutions

---

## 📋 **ROLE ASSIGNMENT PROCESS**

### Default Registration:
- All new users get `role = 'student'`
- Only existing admins can promote users to admin

### Admin Creation:
- First admin created manually in database
- Existing admins can create new admin accounts
- No self-promotion possible

### Role Switching:
- Admin can temporarily "view as student" for testing
- Students cannot access admin features under any circumstances

---

## 🎯 **SUMMARY**

**Simple. Clean. Effective.**

- **Student**: Uses the app for IELTS practice
- **Admin**: Manages everything (tests, courses, users)
- **Course instructors**: Not users in the system - just metadata

This 2-role structure covers 100% of MVP requirements while keeping the system maintainable and secure.
