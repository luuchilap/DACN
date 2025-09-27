# DATA MODELS - IELTS PRACTICE SYSTEM

## 1. USER DATA

### User Table
```sql
users:
- id (primary key)
- email (unique)
- password_hash
- first_name
- last_name
- role (student/admin) -- Only 2 roles for MVP
- created_at
- updated_at
```

### User Profile
```sql
user_profiles:
- user_id (foreign key)
- target_band_score
- current_level
- study_goals
- preferred_study_time
```

## 2. TEST DATA

### Tests Table
```sql
tests:
- id (primary key)
- title
- skill_type (reading/listening/writing/speaking)
- difficulty_level
- created_by (admin_id)
- is_published (boolean)
- created_at
```

### Test Sections
```sql
test_sections:
- id (primary key)
- test_id (foreign key)
- section_number
- title
- instructions
- content (text/audio file path)
```

### Questions
```sql
questions:
- id (primary key)
- section_id (foreign key)
- question_number
- question_type (mcq/true_false/completion/etc)
- question_text
- options (JSON for MCQ)
- correct_answers (JSON array)
- points
```

## 3. USER RESPONSES

### Test Attempts
```sql
test_attempts:
- id (primary key)
- user_id (foreign key)
- test_id (foreign key)
- started_at
- completed_at
- overall_score
- band_score
```

### User Answers
```sql
user_answers:
- id (primary key)
- attempt_id (foreign key)
- question_id (foreign key)
- user_answer (text/JSON)
- is_correct (boolean)
- points_earned
```

## 4. PERSONAL KNOWLEDGE BANK

### Saved Vocabulary
```sql
saved_vocabulary:
- id (primary key)
- user_id (foreign key)
- word
- definition
- example_sentence
- source_test_id
- category (academic/general/business)
- learning_status (new/learning/mastered)
- created_at
```

### Saved Grammar
```sql
saved_grammar:
- id (primary key)
- user_id (foreign key)
- grammar_point
- explanation
- example
- source_test_id
- category
- learning_status
- created_at
```

## 5. COURSE MARKETPLACE

### Courses
```sql
courses:
- id (primary key)
- title
- description
- instructor_name (display name only, not a user role)
- price
- skill_focus
- difficulty_level
- created_by (admin_id who uploaded the course)
- is_published
- created_at
```

### User Course Access (Mock System)
```sql
user_course_access:
- id (primary key)
- user_id (foreign key)
- course_id (foreign key)
- has_access (boolean) -- Admin-controlled for MVP
- granted_by (admin_id) -- Which admin granted access
- granted_date
- mock_purchase_price (for demo purposes)
- notes (admin notes)
```
