const { validationResult } = require('express-validator');
const { prisma } = require('../config/database');

/**
 * Create a new test
 * POST /api/admin/tests
 */
const createTest = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { title, skillType, difficultyLevel, duration, instructions } = req.body;
    const createdBy = req.user.id;

    const test = await prisma.test.create({
      data: {
        title,
        skillType: skillType.toUpperCase(),
        difficultyLevel: difficultyLevel.toUpperCase(),
        duration: duration ? parseInt(duration) : null,
        instructions,
        createdBy,
        isPublished: false, // Default to unpublished
      },
      include: {
        creator: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Test created successfully',
      data: { test },
    });

  } catch (error) {
    console.error('Create test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create test',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Get all tests (including unpublished) for admin
 * GET /api/admin/tests
 */
const getAdminTests = async (req, res) => {
  try {
    const { 
      skill, 
      difficulty, 
      page = 1, 
      limit = 10,
      search,
      published 
    } = req.query;

    const where = {
      ...(skill && { skillType: skill.toUpperCase() }),
      ...(difficulty && { difficultyLevel: difficulty.toUpperCase() }),
      ...(search && { 
        title: { 
          contains: search, 
          mode: 'insensitive' 
        } 
      }),
      ...(published !== undefined && { isPublished: published === 'true' }),
    };

    const tests = await prisma.test.findMany({
      where,
      include: {
        creator: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        _count: {
          select: {
            sections: true,
            testAttempts: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit),
    });

    const total = await prisma.test.count({ where });

    res.status(200).json({
      success: true,
      data: {
        tests,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit),
        },
      },
    });

  } catch (error) {
    console.error('Get admin tests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tests',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Get single test with full details for admin
 * GET /api/admin/tests/:id
 */
const getAdminTestById = async (req, res) => {
  try {
    const { id } = req.params;

    const test = await prisma.test.findUnique({
      where: { id },
      include: {
        sections: {
          orderBy: { sectionNumber: 'asc' },
          include: {
            questions: {
              orderBy: { questionNumber: 'asc' },
              // Include correct answers for admin
            },
          },
        },
        creator: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        _count: {
          select: {
            testAttempts: true,
          },
        },
      },
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found',
      });
    }

    res.status(200).json({
      success: true,
      data: { test },
    });

  } catch (error) {
    console.error('Get admin test by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch test',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Update test
 * PUT /api/admin/tests/:id
 */
const updateTest = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { id } = req.params;
    const { title, skillType, difficultyLevel, duration, instructions, isPublished } = req.body;

    const existingTest = await prisma.test.findUnique({
      where: { id },
    });

    if (!existingTest) {
      return res.status(404).json({
        success: false,
        message: 'Test not found',
      });
    }

    const updatedTest = await prisma.test.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(skillType && { skillType: skillType.toUpperCase() }),
        ...(difficultyLevel && { difficultyLevel: difficultyLevel.toUpperCase() }),
        ...(duration !== undefined && { duration: duration ? parseInt(duration) : null }),
        ...(instructions !== undefined && { instructions }),
        ...(isPublished !== undefined && { isPublished: Boolean(isPublished) }),
      },
      include: {
        creator: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: 'Test updated successfully',
      data: { test: updatedTest },
    });

  } catch (error) {
    console.error('Update test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update test',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Delete test
 * DELETE /api/admin/tests/:id
 */
const deleteTest = async (req, res) => {
  try {
    const { id } = req.params;

    const test = await prisma.test.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            testAttempts: true,
          },
        },
      },
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found',
      });
    }

    // Check if test has attempts
    if (test._count.testAttempts > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete test with existing attempts',
      });
    }

    await prisma.test.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: 'Test deleted successfully',
    });

  } catch (error) {
    console.error('Delete test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete test',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Create test section
 * POST /api/admin/tests/:testId/sections
 */
const createTestSection = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { testId } = req.params;
    const { sectionNumber, title, instructions, content, contentType, filePath } = req.body;

    // Check if test exists
    const test = await prisma.test.findUnique({
      where: { id: testId },
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found',
      });
    }

    // Check if section number already exists
    const existingSection = await prisma.testSection.findFirst({
      where: {
        testId,
        sectionNumber: parseInt(sectionNumber),
      },
    });

    if (existingSection) {
      return res.status(400).json({
        success: false,
        message: 'Section number already exists for this test',
      });
    }

    const section = await prisma.testSection.create({
      data: {
        testId,
        sectionNumber: parseInt(sectionNumber),
        title,
        instructions,
        content,
        contentType,
        filePath,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Test section created successfully',
      data: { section },
    });

  } catch (error) {
    console.error('Create test section error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create test section',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Create question
 * POST /api/admin/tests/sections/:sectionId/questions
 */
const createQuestion = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { sectionId } = req.params;
    const { 
      questionNumber, 
      questionType, 
      questionText, 
      options, 
      correctAnswers, 
      points = 1,
      explanation 
    } = req.body;

    // Check if section exists
    const section = await prisma.testSection.findUnique({
      where: { id: sectionId },
    });

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found',
      });
    }

    // Check if question number already exists in this section
    const existingQuestion = await prisma.question.findFirst({
      where: {
        sectionId,
        questionNumber: parseInt(questionNumber),
      },
    });

    if (existingQuestion) {
      return res.status(400).json({
        success: false,
        message: 'Question number already exists in this section',
      });
    }

    const question = await prisma.question.create({
      data: {
        sectionId,
        questionNumber: parseInt(questionNumber),
        questionType: questionType.toUpperCase(),
        questionText,
        options: options || null,
        correctAnswers: Array.isArray(correctAnswers) ? correctAnswers : [correctAnswers],
        points: parseInt(points),
        explanation,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Question created successfully',
      data: { question },
    });

  } catch (error) {
    console.error('Create question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create question',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Get all users for admin
 * GET /api/admin/users
 */
const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, search } = req.query;

    const where = {
      ...(role && { role: role.toUpperCase() }),
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            testAttempts: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit),
    });

    const total = await prisma.user.count({ where });

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit),
        },
      },
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Get system analytics
 * GET /api/admin/analytics
 */
const getAnalytics = async (req, res) => {
  try {
    // Basic analytics
    const totalUsers = await prisma.user.count();
    const totalTests = await prisma.test.count();
    const totalAttempts = await prisma.testAttempt.count();
    const completedAttempts = await prisma.testAttempt.count({
      where: { status: 'COMPLETED' },
    });

    // Recent activity
    const recentAttempts = await prisma.testAttempt.findMany({
      take: 10,
      orderBy: { startedAt: 'desc' },
      include: {
        user: {
          select: { firstName: true, lastName: true },
        },
        test: {
          select: { title: true, skillType: true },
        },
      },
    });

    // Test popularity
    const popularTests = await prisma.test.findMany({
      take: 10,
      orderBy: {
        testAttempts: {
          _count: 'desc',
        },
      },
      include: {
        _count: {
          select: { testAttempts: true },
        },
      },
    });

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalTests,
          totalAttempts,
          completedAttempts,
          completionRate: totalAttempts > 0 ? ((completedAttempts / totalAttempts) * 100).toFixed(1) : 0,
        },
        recentActivity: recentAttempts,
        popularTests,
      },
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

module.exports = {
  createTest,
  getAdminTests,
  getAdminTestById,
  updateTest,
  deleteTest,
  createTestSection,
  createQuestion,
  getUsers,
  getAnalytics,
};
