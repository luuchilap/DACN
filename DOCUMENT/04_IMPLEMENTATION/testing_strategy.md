# TESTING STRATEGY - IELTS PRACTICE SYSTEM

## 🧪 TEST LEVELS

### Unit Tests
- Utility functions (scoring, parsing)
- API controllers
- Database models

### Integration Tests
- Auth flow (register/login/protected routes)
- Test submission and scoring
- AI scoring integration (mocked)
- Payment flow (Stripe test mode)

### End-to-End (E2E)
- User registration to test completion
- Save knowledge and practice exercises
- Purchase course and access content

## 🛠️ TOOLING
```
Frontend: Jest + React Testing Library + Playwright (E2E)
Backend: Jest or Vitest + Supertest
API Mocking: MSW (frontend), nock (backend)
```

## ✅ TEST CASES (MVP)

### Authentication
- Register with valid/invalid data
- Login with correct/incorrect credentials
- Access protected routes with/without token

### Reading/Listening
- Load test content
- Answer submission correctness
- Band score mapping
- Timer and navigation behavior

### Writing/Speaking
- Minimum word count enforcement
- Audio recording start/stop
- AI scoring request/response handling
- Error feedback on AI failure

### Knowledge Bank
- Save vocabulary/grammar
- Search and filter
- Update learning status

### Courses
- List and filter courses
- Purchase with Stripe test card
- Access purchased courses only

## 🔄 CI SETUP
- Run unit tests on every push
- Run integration tests on PRs to main
- Run E2E tests nightly or before release

## 📊 COVERAGE TARGETS (MVP)
- Unit/integration: 70%
- E2E: Critical paths covered
