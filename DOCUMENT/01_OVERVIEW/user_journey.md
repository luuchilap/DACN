# USER JOURNEY - IELTS PRACTICE SYSTEM

## 👤 USER TYPES

### Student (End User)
- Takes tests and practices skills
- Buys courses and tracks progress
- Saves vocabulary and uses games

### Admin (System Manager)
- Creates and manages tests
- Uploads and manages course content (admin-only)
- Manages users and system settings

## 🗺️ STUDENT USER JOURNEY

### 1. Registration & Onboarding
```
Landing Page → Register → Profile Setup → Dashboard
```

**Steps:**
1. User visits landing page
2. Clicks "Sign Up" 
3. Fills registration form (email, password, name)
4. Sets learning goals and target band score
5. Redirected to main dashboard

### 2. Taking a Practice Test
```
Dashboard → Select Test → Take Test → View Results → Save Knowledge
```

**Detailed Flow:**
1. **Test Selection**
   - Browse available tests by skill (Reading/Listening/Writing/Speaking)
   - Filter by difficulty level
   - Click "Start Test"

2. **Test Taking**
   - Reading: 60 minutes, highlight text, take notes
   - Listening: 30min + 10min transfer, audio controls
   - Writing: Task 1 (20min) + Task 2 (40min), rich editor
   - Speaking: Part 1-3, record responses

3. **Results & Feedback**
   - Immediate scoring for Reading/Listening
   - AI analysis for Writing/Speaking (2-3 minutes)
   - Band score + detailed feedback
   - Strengths/weaknesses analysis

4. **Knowledge Saving**
   - Highlight vocabulary during test review
   - Right-click → "Save to Knowledge Bank"
   - System categorizes automatically

### 3. Personal Practice
```
Dashboard → Knowledge Bank → Practice Exercises → Games
```

**Workflow:**
1. Access saved vocabulary/grammar
2. Generate personalized exercises
3. Practice with games (Hangman, Word Hunt, etc.)
4. Track learning progress

### 4. Course Shopping
```
Marketplace → Browse Courses → Purchase → Access Content
```

**Steps:**
1. View AI-recommended courses based on weaknesses
2. Browse course catalog by skill/level
3. Read course details and reviews
4. Purchase with Stripe payment
5. Access course content immediately

## 🛠️ ADMIN USER JOURNEY

### 1. Test Creation
```
Admin Panel → Create Test → Add Content → Publish
```

**Workflow:**
1. Login to admin panel
2. Select skill type (R/L/W/S)
3. Add sections and questions
4. Upload content (audio files, images)
5. Set answer keys and scoring
6. Preview and publish

### 2. User Management
```
Admin Panel → Users → View Analytics → Generate Reports
```

**Features:**
- View user list and activity
- Monitor test completion rates
- Track system usage statistics
- Generate performance reports

## 📱 KEY USER INTERACTIONS

### Interactive Test Features
- **Text Highlighting**: Select and highlight important information
- **Note Taking**: Side panel for writing notes
- **Audio Controls**: Play/pause/volume for listening tests  
- **Timer**: Always visible countdown
- **Save Progress**: Auto-save every 30 seconds

### Knowledge Management
- **Quick Save**: Right-click context menu
- **Smart Categorization**: Auto-detect word types and topics  
- **Search & Filter**: Find saved items easily
- **Learning Status**: Track mastery level (New/Learning/Mastered)

### Gamification Elements
- **Points System**: Earn points for activities
- **Streaks**: Daily practice streaks
- **Achievements**: Unlock badges for milestones
- **Leaderboards**: Compete with other users

## 🔄 TYPICAL USER SESSION

### New User (First Visit)
1. Land on homepage
2. View demo/features
3. Register account
4. Complete profile setup
5. Take diagnostic test
6. View AI recommendations
7. Browse suggested courses

### Returning User (Practice Session)
1. Login to dashboard
2. Check progress summary
3. Take practice test
4. Review results and save new vocabulary
5. Play vocabulary games with saved words
6. Check leaderboard position

### Power User (Study Session)
1. Login and check study plan
2. Complete multiple tests
3. Analyze detailed performance trends
4. Purchase recommended courses
5. Practice with personalized exercises
6. Participate in community features

## 📊 SUCCESS METRICS

### User Engagement
- Tests completed per user per month
- Knowledge bank items saved
- Game sessions played
- Course completion rates

### Learning Outcomes
- Band score improvements over time
- Vocabulary mastery progression
- Skill-specific performance trends

### Business Metrics
- User retention rate
- Course purchase conversion
- Revenue per user
- System uptime and performance
