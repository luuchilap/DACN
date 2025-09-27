# IELTS Practice System - Backend API

A comprehensive Node.js backend for an IELTS practice platform with authentication, test engine, and admin functionality.

## 🚀 Features

- **Authentication System**: JWT-based auth with role management (Student/Admin)
- **Test Engine**: Complete IELTS test management for all 4 skills
- **Admin Panel**: Test creation, user management, and analytics
- **Personal Learning**: Vocabulary and grammar saving system
- **Course Marketplace**: Mock course system with access control
- **Band Score Calculation**: Automated IELTS scoring algorithm

## 📋 Prerequisites

- Node.js 18+ LTS
- PostgreSQL 14+
- Git

## 🛠️ Installation & Setup

### 1. Clone and Install Dependencies

```bash
# Install dependencies
npm install
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb ielts_practice

# Copy environment variables
cp .env.example .env

# Edit .env file with your database credentials
# DATABASE_URL="postgresql://username:password@localhost:5432/ielts_practice?schema=public"
# JWT_SECRET=your_super_secure_jwt_secret_key_here
```

### 3. Generate Database Schema

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push
```

### 4. Seed Sample Data

```bash
# Run database seeding
npm run db:seed
```

### 5. Start Development Server

```bash
# Start development server with hot reload
npm run dev

# Or start production server
npm start
```

The server will start on `http://localhost:4000`

## 📋 Test Accounts

After seeding, you can use these test accounts:

- **Admin**: `admin@ielts.com` / `Admin123!`
- **Student**: `student@test.com` / `Student123!`

## 📚 API Documentation

### Authentication Endpoints

```bash
# Register new user
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}

# Login
POST /api/auth/login
{
  "email": "user@example.com", 
  "password": "SecurePass123!"
}

# Get user profile
GET /api/auth/profile
Headers: Authorization: Bearer <token>

# Update profile
PUT /api/auth/profile
Headers: Authorization: Bearer <token>
```

### Test Endpoints (Students)

```bash
# Get all published tests
GET /api/tests?skill=reading&difficulty=intermediate&page=1&limit=10

# Get single test details
GET /api/tests/:testId

# Start test attempt
POST /api/tests/:testId/start
Headers: Authorization: Bearer <token>

# Submit test answers
POST /api/tests/attempts/:attemptId/submit
Headers: Authorization: Bearer <token>
{
  "answers": [
    {"questionId": "q1", "answer": "B"},
    {"questionId": "q2", "answer": "True"}
  ]
}

# Get test results
GET /api/tests/attempts/:attemptId/results
Headers: Authorization: Bearer <token>

# Get user's test history
GET /api/tests/my-attempts
Headers: Authorization: Bearer <token>
```

### Admin Endpoints

```bash
# Create new test
POST /api/admin/tests
Headers: Authorization: Bearer <admin-token>
{
  "title": "IELTS Reading Test 1",
  "skillType": "READING", 
  "difficultyLevel": "INTERMEDIATE",
  "duration": 60,
  "instructions": "Test instructions"
}

# Get all tests (including unpublished)
GET /api/admin/tests

# Create test section
POST /api/admin/tests/:testId/sections
{
  "sectionNumber": 1,
  "title": "Section 1", 
  "instructions": "Read the passage",
  "content": "Passage text..."
}

# Create question
POST /api/admin/tests/sections/:sectionId/questions
{
  "questionNumber": 1,
  "questionType": "MCQ",
  "questionText": "What is the main idea?",
  "options": ["A) Option 1", "B) Option 2"],
  "correctAnswers": ["A"],
  "points": 1
}

# Get users list
GET /api/admin/users

# Get analytics
GET /api/admin/analytics
```

### User Dashboard

```bash
# Get dashboard data
GET /api/user/dashboard
Headers: Authorization: Bearer <token>

# Get detailed statistics
GET /api/user/stats
Headers: Authorization: Bearer <token>
```

## 🗂️ Project Structure

```
src/
├── controllers/        # Request handlers
│   ├── authController.js
│   ├── testController.js
│   └── adminController.js
├── middleware/         # Express middleware
│   ├── auth.js        # Authentication middleware
│   └── validation.js   # Input validation
├── routes/            # Route definitions
│   ├── authRoutes.js
│   ├── testRoutes.js
│   ├── adminRoutes.js
│   └── userRoutes.js
├── utils/             # Helper functions
│   ├── jwt.js         # JWT utilities
│   └── password.js    # Password hashing
├── config/            # Configuration files
│   └── database.js    # Prisma client setup
├── database/          # Database scripts
│   └── seed.js        # Sample data seeding
└── server.js          # Express app entry point

prisma/
└── schema.prisma      # Database schema

uploads/               # File storage directory
```

## 🎯 Key Features Explained

### 1. Authentication System
- JWT-based authentication with 24h token expiry
- Role-based access control (Student/Admin)
- Password validation with bcrypt hashing
- Profile management with optional user details

### 2. Test Engine
- Support for all IELTS question types (MCQ, True/False/NG, etc.)
- Automatic scoring with band score calculation
- Test attempt tracking and progress monitoring
- Detailed results with explanations

### 3. Admin Functions
- Complete test creation workflow
- User management and analytics
- Content management with file uploads
- System monitoring and reporting

### 4. Database Design
- Comprehensive schema for IELTS system
- Efficient relationships and indexes
- JSON fields for flexible question/answer storage
- Audit trails and timestamps

## 🔧 Development Commands

```bash
# Start development server
npm run dev

# Generate Prisma client
npm run db:generate

# Push schema changes
npm run db:push

# Run migrations
npm run db:migrate

# Seed database
npm run db:seed

# Run tests
npm test
```

## 🌱 Environment Variables

```bash
# Server Configuration
PORT=4000
NODE_ENV=development

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/ielts_practice?schema=public"

# JWT Authentication  
JWT_SECRET=your_super_secure_jwt_secret_key_here
JWT_EXPIRES_IN=24h

# AI Services (Add later)
OPENAI_API_KEY=sk-your_openai_api_key_here

# File Storage
FILE_STORAGE_PATH=./uploads
MAX_FILE_SIZE=10485760

# CORS
FRONTEND_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 🚦 Next Steps

1. **Set up your environment variables**
2. **Install PostgreSQL and create database**
3. **Run the setup commands above**
4. **Start the development server**
5. **Test with the provided endpoints**
6. **Add OpenAI API key when ready for AI features**

## 📊 Sample Data

The seed script creates:
- 2 test accounts (Admin & Student)
- 2 sample tests (Reading & Listening)  
- 4 sample questions
- 2 vocabulary words
- 1 grammar point
- 2 courses with mock pricing
- 1 course access grant

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting
- CORS configuration
- SQL injection prevention via Prisma ORM
- Role-based access control

## 🤝 Contributing

1. Follow the MVC pattern
2. Add proper validation for new endpoints
3. Include error handling
4. Update this README for new features
5. Test thoroughly before committing

---

**Ready to build an amazing IELTS practice platform! 🚀**
