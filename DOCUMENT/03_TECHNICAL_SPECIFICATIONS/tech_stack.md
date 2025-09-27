# TECH STACK - IELTS PRACTICE SYSTEM

## 🎯 MVP TECH STACK (Keep It Simple)

### Frontend
```
React.js 18+ with TypeScript
├── UI Framework: Material-UI (MUI) or Ant Design
├── State Management: Redux Toolkit or Zustand
├── Routing: React Router
├── HTTP Client: Axios
├── Audio Recording: MediaRecorder API
├── File Upload: react-dropzone
└── Rich Text Editor: Quill.js or Draft.js
```

### Backend
```
Node.js with Express.js (OR Python with FastAPI)
├── Database: PostgreSQL 14+
├── ORM: Prisma (Node.js) or SQLAlchemy (Python)
├── Authentication: JWT + bcrypt
├── File Upload: Multer (Node.js) or FastAPI File Upload
├── AI Integration: OpenAI/Anthropic API clients
└── Payment: Stripe SDK
```

### Database
```
PostgreSQL (Primary)
├── User data and profiles
├── Test content and questions
├── User responses and scores
├── Course content and purchases
└── Knowledge bank (vocabulary/grammar)

File Storage (Local for MVP, Cloud later)
├── Audio files (.mp3, .wav)
├── Images (.jpg, .png)
├── Documents (.pdf)
└── User uploads
```

### External Services
```
AI Services
├── OpenAI GPT-4 (Writing/Speaking scoring)
└── Anthropic Claude (Alternative/backup)

Payment Processing
└── Stripe (Credit cards, subscriptions)

Email (Optional for MVP)
└── SendGrid or similar
```

## 🚀 DEPLOYMENT (MVP)

### Simple Deployment Options
```
Option 1: Heroku (Easiest)
├── Frontend: Heroku static site
├── Backend: Heroku dynos
├── Database: Heroku PostgreSQL addon
└── Files: Local storage (temporary)

Option 2: Vercel + Railway
├── Frontend: Vercel
├── Backend: Railway
├── Database: Railway PostgreSQL
└── Files: Local storage

Option 3: Digital Ocean Droplet (More control)
├── Single server setup
├── PostgreSQL on same server
├── Nginx reverse proxy
└── PM2 for process management
```

## 📊 DEVELOPMENT ENVIRONMENT

### Required Software
```
Node.js 18+ LTS
PostgreSQL 14+
Git
Code Editor (VS Code recommended)
Postman (API testing)
```

### Development Setup
```bash
# Frontend
npm create react-app ielts-frontend --template typescript
npm install @mui/material @emotion/react @emotion/styled
npm install axios react-router-dom @reduxjs/toolkit

# Backend (Node.js)
npm init -y
npm install express prisma @prisma/client bcryptjs jsonwebtoken
npm install multer stripe openai
npm install -D @types/node typescript ts-node nodemon

# Database
createdb ielts_practice
npx prisma generate
npx prisma db push
```

## 🔧 KEY TECHNICAL DECISIONS

### Why These Choices?

**Frontend: React + TypeScript**
- ✅ Large community and ecosystem
- ✅ Good for complex interactive test interfaces
- ✅ TypeScript for better code quality
- ✅ Excellent material libraries available

**Backend: Node.js + Express**
- ✅ JavaScript everywhere (same language)
- ✅ Good for real-time features
- ✅ Excellent npm packages for file handling
- ✅ Easy AI API integration

**Database: PostgreSQL**
- ✅ ACID compliance for user data
- ✅ JSON support for flexible question/answer storage
- ✅ Good performance for read-heavy workloads
- ✅ Free tier available on most hosting platforms

**Alternative: Python + FastAPI**
- ✅ Better for AI/ML integration
- ✅ Excellent async performance
- ✅ Auto-generated API documentation
- ✅ Strong typing support

## 📁 PROJECT STRUCTURE

### Frontend Structure
```
src/
├── components/
│   ├── common/
│   ├── test/
│   ├── dashboard/
│   └── marketplace/
├── pages/
├── hooks/
├── services/
├── store/
├── types/
└── utils/
```

### Backend Structure
```
src/
├── controllers/
├── middleware/
├── models/
├── routes/
├── services/
├── utils/
├── config/
└── uploads/
```

## 🔒 BASIC SECURITY

### Authentication
- JWT tokens with 24h expiry
- Password hashing with bcrypt (12 rounds)
- Secure HTTP headers with helmet.js

### Data Protection
- Input validation and sanitization
- SQL injection prevention (use ORM)
- File upload restrictions (size, type)
- CORS configuration

### Basic Monitoring
- Request logging
- Error tracking
- Basic performance metrics

## 🎯 PERFORMANCE TARGETS (MVP)

### Acceptable Performance
- Page load time: < 5 seconds
- API response time: < 2 seconds
- File upload: < 30 seconds for 10MB
- Concurrent users: 100+ (can scale later)

### Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile responsive (iOS/Android)
