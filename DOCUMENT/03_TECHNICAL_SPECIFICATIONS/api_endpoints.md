# API ENDPOINTS - IELTS PRACTICE SYSTEM

## 1. AUTHENTICATION

```
POST /api/auth/register
Body: { email, password, firstName, lastName }
Response: { token, user }

POST /api/auth/login
Body: { email, password }
Response: { token, user }

POST /api/auth/logout
Headers: Authorization: Bearer <token>
Response: { success: true }
```

## 2. TESTS

```
GET /api/tests
Query: ?skill=reading&difficulty=intermediate
Response: [{ id, title, skillType, difficulty, duration }]

GET /api/tests/:id
Response: { id, title, sections: [{ id, content, questions: [...] }] }

POST /api/tests/:id/start
Headers: Authorization: Bearer <token>
Response: { attemptId, startTime }

POST /api/tests/attempts/:attemptId/submit
Body: { answers: [{ questionId, answer }] }
Response: { score, bandScore, feedback }
```

## 3. PERSONAL KNOWLEDGE BANK

```
POST /api/vocabulary/save
Body: { word, definition, example, sourceTestId, category }
Response: { id, saved: true }

GET /api/vocabulary
Response: [{ id, word, definition, example, category, status }]

POST /api/grammar/save
Body: { grammarPoint, explanation, example, sourceTestId, category }
Response: { id, saved: true }

GET /api/grammar
Response: [{ id, grammarPoint, explanation, example, category, status }]
```

## 4. PERSONAL EXERCISES

```
GET /api/exercises/vocabulary
Query: ?category=academic&difficulty=intermediate
Response: [{ type, question, options, correctAnswer }]

GET /api/exercises/grammar
Query: ?category=tenses&difficulty=basic
Response: [{ type, question, options, correctAnswer }]

POST /api/exercises/submit
Body: { exerciseId, answers }
Response: { score, feedback, nextExercise }
```

## 5. COURSES

```
GET /api/courses
Query: ?skill=writing&priceRange=0-50
Response: [{ id, title, description, price, instructor_name, difficulty }]

GET /api/courses/:id
Response: { id, title, description, content, lessons, price }

POST /api/courses/:id/purchase (Mock)
Headers: Authorization: Bearer <token>
Body: { mockPayment: true }
Response: { success: false, message: "Payment system coming soon!" }

POST /api/admin/courses/:id/grant-access
Headers: Authorization: Bearer <token> (admin only)
Body: { userId, notes }
Response: { success: true, accessGranted: true }

GET /api/user/courses
Headers: Authorization: Bearer <token>
Response: [{ id, title, progress, purchaseDate }]
```

## 6. AI SERVICES

```
POST /api/ai/score-writing
Body: { task, content, taskType }
Response: { bandScore, feedback: { taskResponse, coherence, lexical, grammar } }

POST /api/ai/score-speaking
Body: { audioFile, questions }
Response: { bandScore, feedback: { fluency, lexical, grammar, pronunciation } }

POST /api/ai/analyze-strengths
Headers: Authorization: Bearer <token>
Response: { strengths, weaknesses, recommendations }

POST /api/ai/generate-exercises
Body: { vocabulary, grammar, difficulty }
Response: [{ type, question, options, explanation }]
```

## 7. ADMIN ENDPOINTS

```
POST /api/admin/tests
Body: { title, skill, difficulty, sections }
Response: { id, created: true }

PUT /api/admin/tests/:id
Body: { title, sections, isPublished }
Response: { updated: true }

GET /api/admin/users
Response: [{ id, email, name, joinDate, testsTaken }]

GET /api/admin/analytics
Response: { totalUsers, testsCompleted, averageScores }
```
