# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an **IELTS Practice System Backend API** - a Node.js/Express application for comprehensive IELTS test preparation with authentication, test engine, admin functionality, and course marketplace features.

## Development Commands

```bash
# Development server with hot reload
npm run dev

# Production server
npm start

# Database operations
npm run db:generate    # Generate Prisma client after schema changes
npm run db:push       # Push schema changes to database (development)
npm run db:migrate    # Run database migrations (production)
npm run db:seed       # Seed database with sample data

# Testing
npm test             # Run Jest tests
```

## Architecture Overview

### MVC Structure
- **Controllers** (`src/controllers/`): Handle HTTP requests and responses
- **Routes** (`src/routes/`): Define API endpoints and middleware
- **Middleware** (`src/middleware/`): Authentication, validation, error handling
- **Utils** (`src/utils/`): Shared utilities (JWT, password hashing)
- **Config** (`src/config/`): Database configuration and Prisma client

### Key Components

**Authentication System:**
- JWT-based auth with 24h token expiry
- Role-based access control (STUDENT/ADMIN)
- Middleware: `authenticateToken`, `requireAdmin`, `requireStudent`

**Test Engine Architecture:**
- Tests contain Sections, Sections contain Questions
- Support for all IELTS question types (MCQ, True/False/NG, etc.)
- Test attempts track user progress and scoring
- Automatic band score calculation based on percentage

**Database Design:**
- PostgreSQL with Prisma ORM
- Comprehensive schema at `prisma/schema.prisma`
- JSON fields for flexible question/answer storage
- Proper relationships and cascading deletes

## Database Schema Key Points

**User Management:**
- `User` -> `UserProfile` (1:1)
- `User` -> `TestAttempt[]` (1:many)
- `User` -> `SavedVocabulary[]`, `SavedGrammar[]` (1:many)

**Test System:**
- `Test` -> `TestSection[]` -> `Question[]` (hierarchical)
- `TestAttempt` -> `UserAnswer[]` (attempt tracking)
- Questions support multiple correct answers via JSON array

**Learning System:**
- Personal knowledge bank for vocabulary and grammar
- Learning status tracking (NEW, LEARNING, NEED_REVIEW, MASTERED)

## API Structure

**Public Endpoints:**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/tests` - Get published tests (with filtering)
- `GET /api/tests/:id` - Get test details

**Protected Student Endpoints:**
- `POST /api/tests/:id/start` - Start test attempt
- `POST /api/tests/attempts/:id/submit` - Submit answers
- `GET /api/tests/attempts/:id/results` - Get results
- `GET /api/user/dashboard` - User dashboard data

**Admin Endpoints:**
- `POST /api/admin/tests` - Create tests
- `POST /api/admin/tests/:id/sections` - Add sections
- `GET /api/admin/users` - User management

## Environment Setup

Required environment variables:
```
DATABASE_URL=postgresql://...
JWT_SECRET=your_secure_secret
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## Testing Strategy

**Test Accounts (after seeding):**
- Admin: `admin@ielts.com` / `Admin123!`
- Student: `student@test.com` / `Student123!`

**Sample Data Includes:**
- 2 Tests (Reading & Listening)
- Multiple question types
- Vocabulary and grammar samples
- Course marketplace data

## Key Implementation Details

**IELTS Band Score Calculation:**
- Located in `testController.js:calculateBandScore()`
- Maps percentage scores to 1.0-9.0 band scale
- Simplified version of actual IELTS scoring

**Answer Checking Logic:**
- Flexible answer matching in `testController.js:checkAnswer()`
- Supports multiple correct answers
- Case-insensitive string comparison

**Security Features:**
- Password hashing with bcrypt
- JWT token verification
- Rate limiting and CORS
- Input validation with express-validator

## File Upload Handling

- Static file serving from `/uploads` directory
- Multer middleware for file processing
- Support for audio files, images, and documents

## Common Development Patterns

**Error Handling:**
- Consistent error response format
- Development vs production error details
- Prisma error code handling (P2002, P2025)

**Database Operations:**
- Always use Prisma client from `src/config/database.js`
- Include proper select/include clauses
- Handle cascade deletes properly

**Authentication Flow:**
- Extract token from `Authorization: Bearer <token>`
- Verify JWT and fetch user from database
- Attach user object to `req.user`

## Common Issues & Solutions

**Database Connection:**
- Ensure PostgreSQL is running
- Check DATABASE_URL format
- Run `npm run db:generate` after schema changes

**Authentication Errors:**
- Check JWT_SECRET is set
- Verify token format in requests
- Ensure user exists in database

**Test Submission:**
- Questions must belong to test sections
- Answers array format: `[{questionId, answer}]`
- Band score calculation requires valid percentage