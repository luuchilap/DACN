const express = require('express');
const { 
  getTests, 
  getTestById, 
  startTest, 
  submitTest, 
  getTestResults,
  getMyTestAttempts 
} = require('../controllers/testController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   GET /api/tests
 * @desc    Get all published tests with optional filtering
 * @access  Public (with optional auth for personalization)
 */
router.get('/', optionalAuth, getTests);

/**
 * @route   GET /api/tests/:id
 * @desc    Get single test with sections and questions
 * @access  Public
 */
router.get('/:id', getTestById);

/**
 * @route   POST /api/tests/:id/start
 * @desc    Start a test attempt
 * @access  Private (Student)
 */
router.post('/:id/start', authenticateToken, startTest);

/**
 * @route   POST /api/tests/attempts/:attemptId/submit
 * @desc    Submit test attempt with answers
 * @access  Private (Student)
 */
router.post('/attempts/:attemptId/submit', authenticateToken, submitTest);

/**
 * @route   GET /api/tests/attempts/:attemptId/results
 * @desc    Get test attempt results
 * @access  Private (Student)
 */
router.get('/attempts/:attemptId/results', authenticateToken, getTestResults);

/**
 * @route   GET /api/tests/my-attempts
 * @desc    Get user's test history
 * @access  Private (Student)
 */
router.get('/my-attempts', authenticateToken, getMyTestAttempts);

module.exports = router;
