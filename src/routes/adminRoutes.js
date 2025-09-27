const express = require('express');
const { 
  createTest,
  getAdminTests,
  getAdminTestById,
  updateTest,
  deleteTest,
  createTestSection,
  createQuestion,
  getUsers,
  getAnalytics,
} = require('../controllers/adminController');
const { 
  validateTestCreation,
  validateTestSection,
  validateQuestion 
} = require('../middleware/validation');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Apply admin authentication to all routes
router.use(authenticateToken, requireAdmin);

/**
 * Test Management Routes
 */

/**
 * @route   POST /api/admin/tests
 * @desc    Create a new test
 * @access  Private (Admin)
 */
router.post('/tests', validateTestCreation, createTest);

/**
 * @route   GET /api/admin/tests
 * @desc    Get all tests (including unpublished)
 * @access  Private (Admin)
 */
router.get('/tests', getAdminTests);

/**
 * @route   GET /api/admin/tests/:id
 * @desc    Get single test with full details
 * @access  Private (Admin)
 */
router.get('/tests/:id', getAdminTestById);

/**
 * @route   PUT /api/admin/tests/:id
 * @desc    Update test
 * @access  Private (Admin)
 */
router.put('/tests/:id', updateTest);

/**
 * @route   DELETE /api/admin/tests/:id
 * @desc    Delete test (only if no attempts)
 * @access  Private (Admin)
 */
router.delete('/tests/:id', deleteTest);

/**
 * @route   POST /api/admin/tests/:testId/sections
 * @desc    Create test section
 * @access  Private (Admin)
 */
router.post('/tests/:testId/sections', validateTestSection, createTestSection);

/**
 * @route   POST /api/admin/tests/sections/:sectionId/questions
 * @desc    Create question for a section
 * @access  Private (Admin)
 */
router.post('/tests/sections/:sectionId/questions', validateQuestion, createQuestion);

/**
 * User Management Routes
 */

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with pagination
 * @access  Private (Admin)
 */
router.get('/users', getUsers);

/**
 * Analytics Routes
 */

/**
 * @route   GET /api/admin/analytics
 * @desc    Get system analytics and statistics
 * @access  Private (Admin)
 */
router.get('/analytics', getAnalytics);

module.exports = router;
