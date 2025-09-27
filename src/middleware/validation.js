const { body } = require('express-validator');

/**
 * Validation rules for user registration
 */
const validateRegister = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/(?=.*[a-z])/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/(?=.*[A-Z])/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/(?=.*\d)/)
    .withMessage('Password must contain at least one number')
    .matches(/(?=.*[@$!%*?&])/)
    .withMessage('Password must contain at least one special character (@$!%*?&)'),
  
  body('firstName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First name can only contain letters and spaces'),
  
  body('lastName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last name can only contain letters and spaces'),
];

/**
 * Validation rules for user login
 */
const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

/**
 * Validation rules for profile update
 */
const validateProfileUpdate = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First name can only contain letters and spaces'),
  
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last name can only contain letters and spaces'),
  
  body('targetBandScore')
    .optional()
    .isFloat({ min: 1.0, max: 9.0 })
    .withMessage('Target band score must be between 1.0 and 9.0'),
  
  body('currentLevel')
    .optional()
    .trim()
    .isIn(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'])
    .withMessage('Current level must be BEGINNER, INTERMEDIATE, or ADVANCED'),
  
  body('studyGoals')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Study goals must not exceed 500 characters'),
  
  body('preferredStudyTime')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Preferred study time must not exceed 100 characters'),
];

/**
 * Validation rules for test creation
 */
const validateTestCreation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Test title must be between 5 and 200 characters'),
  
  body('skillType')
    .isIn(['READING', 'LISTENING', 'WRITING', 'SPEAKING'])
    .withMessage('Skill type must be READING, LISTENING, WRITING, or SPEAKING'),
  
  body('difficultyLevel')
    .isIn(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'])
    .withMessage('Difficulty level must be BEGINNER, INTERMEDIATE, or ADVANCED'),
  
  body('duration')
    .optional()
    .isInt({ min: 1, max: 300 })
    .withMessage('Duration must be between 1 and 300 minutes'),
  
  body('instructions')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Instructions must not exceed 2000 characters'),
];

/**
 * Validation rules for test section creation
 */
const validateTestSection = [
  body('sectionNumber')
    .isInt({ min: 1, max: 10 })
    .withMessage('Section number must be between 1 and 10'),
  
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Section title must be between 3 and 200 characters'),
  
  body('instructions')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Instructions must not exceed 1000 characters'),
  
  body('content')
    .optional()
    .trim()
    .isLength({ max: 10000 })
    .withMessage('Content must not exceed 10000 characters'),
  
  body('contentType')
    .optional()
    .isIn(['text', 'audio', 'image'])
    .withMessage('Content type must be text, audio, or image'),
];

/**
 * Validation rules for question creation
 */
const validateQuestion = [
  body('questionNumber')
    .isInt({ min: 1, max: 50 })
    .withMessage('Question number must be between 1 and 50'),
  
  body('questionType')
    .isIn([
      'MCQ', 'TRUE_FALSE_NG', 'MATCHING', 'SENTENCE_COMPLETION',
      'SUMMARY_COMPLETION', 'DIAGRAM_COMPLETION', 'MAP_LABELING',
      'FORM_COMPLETION', 'SHORT_ANSWER', 'ESSAY',
      'SPEAKING_PART_1', 'SPEAKING_PART_2', 'SPEAKING_PART_3'
    ])
    .withMessage('Invalid question type'),
  
  body('questionText')
    .trim()
    .isLength({ min: 5, max: 2000 })
    .withMessage('Question text must be between 5 and 2000 characters'),
  
  body('correctAnswers')
    .isArray({ min: 1 })
    .withMessage('At least one correct answer is required'),
  
  body('points')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Points must be between 1 and 10'),
  
  body('explanation')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Explanation must not exceed 1000 characters'),
];

/**
 * Validation rules for vocabulary saving
 */
const validateVocabulary = [
  body('word')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Word must be between 1 and 100 characters'),
  
  body('definition')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Definition must be between 5 and 500 characters'),
  
  body('exampleSentence')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Example sentence must not exceed 500 characters'),
  
  body('category')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Category must not exceed 50 characters'),
];

/**
 * Validation rules for grammar saving
 */
const validateGrammar = [
  body('grammarPoint')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Grammar point must be between 5 and 200 characters'),
  
  body('explanation')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Explanation must be between 10 and 1000 characters'),
  
  body('example')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Example must not exceed 500 characters'),
  
  body('category')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Category must not exceed 50 characters'),
];

module.exports = {
  validateRegister,
  validateLogin,
  validateProfileUpdate,
  validateTestCreation,
  validateTestSection,
  validateQuestion,
  validateVocabulary,
  validateGrammar,
};
