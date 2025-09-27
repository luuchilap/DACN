# AI REQUIREMENTS - IELTS PRACTICE SYSTEM

## 1. AI FOR WRITING SCORING

### 1.1. Functional Requirements
- **Input:** User’s writing (Task 1 and Task 2)  
- **Output:** Band score (1-9) and detailed feedback based on 4 IELTS criteria  

### 1.2. Band Descriptors

#### Task 1 (Academic Writing)

**Task Achievement (25%)**
- Fulfillment of task requirements  
- Accuracy in describing data  
- Ability to summarize key information  

**Coherence & Cohesion (25%)**
- Logical organization of ideas  
- Appropriate use of linking words  
- Clear paragraph structure  

**Lexical Resource (25%)**
- Rich vocabulary  
- Accuracy in word usage  
- Ability to paraphrase  

**Grammatical Range & Accuracy (25%)**
- Variety of grammatical structures  
- Grammar accuracy  
- Complexity of sentences  

#### Task 2 (Essay Writing)

**Task Response (25%)**
- Fully addressing the question  
- Clear development of ideas  
- Persuasive argumentation  

**Coherence & Cohesion (25%)**  
Same as Task 1  

**Lexical Resource (25%)**  
Same as Task 1  

**Grammatical Range & Accuracy (25%)**  
Same as Task 1  

### 1.3. Required LLM Technologies

**Large Language Model Integration**
- Use of LLMs such as GPT-4, Claude
- API integration for real-time scoring  
- Prompt engineering for IELTS criteria-based assessment

### 1.4. Basic Implementation Approach

**Simple Prompt Templates**
```
Writing Task 1 Prompt:
"Please evaluate this IELTS Writing Task 1 response based on these 4 criteria:
1. Task Achievement (25%): [criteria details]
2. Coherence & Cohesion (25%): [criteria details] 
3. Lexical Resource (25%): [criteria details]
4. Grammatical Range & Accuracy (25%): [criteria details]

Response: [user's writing]

Provide:
- Band score (1-9) for each criterion
- Overall band score
- 2-3 specific improvement suggestions per criterion"
```

**Basic Error Handling**
- If AI service fails: return "Scoring temporarily unavailable"
- If response is too short: "Please write at least [minimum] words"
- If response is off-topic: "Please address the given task"

**LLM-based Assessment**
- Holistic scoring through natural language understanding  
- Context-aware feedback generation  
- Automated rubric application with detailed explanations  

**Advanced LLM Features**
- Few-shot learning with IELTS sample essays  
- Chain-of-thought reasoning for detailed feedback  
- Multi-criteria evaluation in a single API call  

### 1.4. Training Data Requirements
- **Scored Essays:** Dataset of examiner-graded essays  
- **Band Descriptors:** Detailed descriptors for each band score  
- **Error Patterns:** Database of common mistakes and classification methods  

---

## 2. AI FOR SPEAKING SCORING

### 2.1. Processing Workflow
- **Speech-to-Text:** Convert recordings to text  
- **Text Analysis:** Analyze content of responses  
- **Pronunciation Assessment:** Evaluate pronunciation (if available)  
- **Band Score Calculation:** Compute scores based on 4 criteria  

### 2.2. Band Descriptors

**Fluency & Coherence (25%)**

*Fluency Indicators*
- Speech rate (words per minute)  
- Frequency of pauses/hesitations  
- Length of responses  

*Coherence Indicators*
- Logical organization of ideas  
- Use of linking words  
- Ability to expand on topics  

**Lexical Resource (25%)**
- Vocabulary range  
- Accuracy and appropriateness of word choice  
- Ability to paraphrase and vary expressions  

**Grammatical Range & Accuracy (25%)**
- Variety of grammatical structures  
- Grammar accuracy  
- Sentence complexity  

**Pronunciation (25%)**
- Clarity of speech  
- Word and sentence stress  
- Intonation patterns  

---

## 3. AI FOR STRENGTHS/WEAKNESSES ANALYSIS

### 3.1. General Analysis

**Input Data**
- Detailed results for each skill (Reading, Listening, Writing, Speaking)  
- Score breakdown per section/part  
- Time management and answering patterns  
- Test history  

**Analysis Framework**

*Strengths Identification*
- High-performing skills/areas  
- Improvement trends over time  
- Consistently strong areas  

*Weaknesses Identification*
- Low-performing skills/areas  
- Recurring error patterns  
- Time management issues  

### 3.2. Skill-specific Analysis

**Reading Analysis**
- **Question Type Performance:** Accuracy by question type  
- **Time Management:** Time spent per section  
- **Strategy Effectiveness:** Answering patterns  
- **Vocabulary Gaps:** Missing topic-specific vocabulary  

**Listening Analysis**
- **Section Performance:** Score by section  
- **Audio Processing:** Ability to handle different audio speeds  
- **Note-taking Effectiveness:** Quality of notes  
- **Accent Adaptation:** Performance across different accents  

**Writing Analysis**
- **Task-specific Issues:** Differences between Task 1 and Task 2 problems  
- **Linguistic Analysis:** Grammar, vocabulary, coherence patterns  
- **Time Allocation:** Planning, writing, and checking distribution  
- **Content Development:** Ability to develop ideas  

**Speaking Analysis**
- **Fluency Patterns:** Hesitations, pace, rhythm issues  
- **Vocabulary Range:** Breadth and appropriateness of vocabulary  
- **Grammar Complexity:** Use of complex structures  
- **Pronunciation Issues:** Specific sounds or stress patterns  

### 3.3. Recommendation Engine

**General Improvement Suggestions**
- **Priority Areas:** Which skills to focus on first  
- **Study Plan:** Suggested timeline and milestones  
- **Resource Recommendations:** Recommended learning materials  
- **Practice Strategies:** Effective study methods  

**Specific Improvement Areas**

*Vocabulary Enhancement*
- Topic-specific word lists  
- Academic vocabulary focus  
- Collocations and phrasal verbs  

*Grammar Improvement*
- Targeted grammar points  
- Practice exercises  
- Common error correction  

---

## 4. AI FOR PERSONALIZED EXERCISES

### 4.1. Content Generation

**Input Processing**
- **Personal Knowledge Bank:** Saved vocabulary/grammar list  
- **Learning History:** User’s past learning data  
- **Learning Goals:** Specific skills or areas for improvement  

### 4.2. Exercise Type Generation

**Vocabulary Exercises**
- **Contextual Usage:** Example sentences with target vocabulary  
- **Semantic Relationships:** Synonyms, antonyms, word families  
- **Collocation Practice:** Natural word combinations  
- **Gap-fill Generation:** Intelligent cloze tests  

**Grammar Exercises**
- **Structure Practice:** Targeted grammar-focused exercises  
- **Error Correction:** Sentences with common mistakes to correct  
- **Transformation Tasks:** Rewrite tasks with different structures  
- **Contextual Grammar:** Grammar in real communication contexts  

**Integrated Skills**
- **Reading Comprehension:** Passages using personal vocabulary  
- **Listening Practice:** Audio exercises with target language  
- **Writing Prompts:** Customized prompts requiring target items  
- **Speaking Practice:** Scenario-based conversations using user’s knowledge  
