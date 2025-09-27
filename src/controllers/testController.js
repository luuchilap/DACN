const { validationResult } = require('express-validator');
const { prisma } = require('../config/database');

/**
 * Get all published tests with optional filtering
 * GET /api/tests
 */
const getTests = async (req, res) => {
  try {
    const { 
      skill, 
      difficulty, 
      page = 1, 
      limit = 10,
      search 
    } = req.query;

    const where = {
      isPublished: true,
      ...(skill && { skillType: skill.toUpperCase() }),
      ...(difficulty && { difficultyLevel: difficulty.toUpperCase() }),
      ...(search && { 
        title: { 
          contains: search, 
          mode: 'insensitive' 
        } 
      }),
    };

    const tests = await prisma.test.findMany({
      where,
      select: {
        id: true,
        title: true,
        skillType: true,
        difficultyLevel: true,
        duration: true,
        instructions: true,
        createdAt: true,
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
    console.error('Get tests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tests',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Get single test with sections and questions
 * GET /api/tests/:id
 */
const getTestById = async (req, res) => {
  try {
    const { id } = req.params;

    const test = await prisma.test.findUnique({
      where: { 
        id,
        isPublished: true,
      },
      include: {
        sections: {
          orderBy: { sectionNumber: 'asc' },
          include: {
            questions: {
              orderBy: { questionNumber: 'asc' },
              select: {
                id: true,
                questionNumber: true,
                questionType: true,
                questionText: true,
                options: true,
                points: true,
                explanation: true,
                // Don't include correct answers for students
              },
            },
          },
        },
        creator: {
          select: {
            firstName: true,
            lastName: true,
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
    console.error('Get test by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch test',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Start a test attempt
 * POST /api/tests/:id/start
 */
const startTest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if test exists and is published
    const test = await prisma.test.findUnique({
      where: { 
        id,
        isPublished: true,
      },
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test not found',
      });
    }

    // Check if user already has an in-progress attempt
    const existingAttempt = await prisma.testAttempt.findFirst({
      where: {
        userId,
        testId: id,
        status: 'IN_PROGRESS',
      },
    });

    if (existingAttempt) {
      return res.status(200).json({
        success: true,
        message: 'Test attempt already in progress',
        data: {
          attemptId: existingAttempt.id,
          startTime: existingAttempt.startedAt,
        },
      });
    }

    // Create new test attempt
    const testAttempt = await prisma.testAttempt.create({
      data: {
        userId,
        testId: id,
        startedAt: new Date(),
        status: 'IN_PROGRESS',
      },
    });

    res.status(201).json({
      success: true,
      message: 'Test started successfully',
      data: {
        attemptId: testAttempt.id,
        startTime: testAttempt.startedAt,
      },
    });

  } catch (error) {
    console.error('Start test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start test',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Submit test attempt
 * POST /api/tests/attempts/:attemptId/submit
 */
const submitTest = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const { answers } = req.body;
    const userId = req.user.id;

    // Validate request
    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: 'Answers array is required',
      });
    }

    // Find test attempt
    const testAttempt = await prisma.testAttempt.findUnique({
      where: { id: attemptId },
      include: {
        test: {
          include: {
            sections: {
              include: {
                questions: true,
              },
            },
          },
        },
      },
    });

    if (!testAttempt) {
      return res.status(404).json({
        success: false,
        message: 'Test attempt not found',
      });
    }

    if (testAttempt.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to test attempt',
      });
    }

    if (testAttempt.status === 'COMPLETED') {
      return res.status(400).json({
        success: false,
        message: 'Test attempt already completed',
      });
    }

    // Process answers and calculate score
    const userAnswers = [];
    let totalQuestions = 0;
    let correctAnswers = 0;
    let totalPoints = 0;
    let earnedPoints = 0;

    for (const section of testAttempt.test.sections) {
      for (const question of section.questions) {
        totalQuestions++;
        totalPoints += question.points;

        const userAnswer = answers.find(a => a.questionId === question.id);
        if (userAnswer) {
          const isCorrect = checkAnswer(question, userAnswer.answer);
          const points = isCorrect ? question.points : 0;

          if (isCorrect) correctAnswers++;
          earnedPoints += points;

          userAnswers.push({
            attemptId,
            questionId: question.id,
            userAnswer: userAnswer.answer,
            isCorrect,
            pointsEarned: points,
          });
        }
      }
    }

    // Save all user answers
    await prisma.userAnswer.createMany({
      data: userAnswers,
    });

    // Calculate scores
    const overallScore = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;
    const bandScore = calculateBandScore(overallScore, testAttempt.test.skillType);

    // Update test attempt
    await prisma.testAttempt.update({
      where: { id: attemptId },
      data: {
        completedAt: new Date(),
        overallScore,
        bandScore,
        status: 'COMPLETED',
      },
    });

    res.status(200).json({
      success: true,
      message: 'Test submitted successfully',
      data: {
        attemptId,
        overallScore: Math.round(overallScore * 100) / 100,
        bandScore: Math.round(bandScore * 10) / 10,
        correctAnswers,
        totalQuestions,
        earnedPoints,
        totalPoints,
      },
    });

  } catch (error) {
    console.error('Submit test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit test',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Get test attempt results
 * GET /api/tests/attempts/:attemptId/results
 */
const getTestResults = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const userId = req.user.id;

    const testAttempt = await prisma.testAttempt.findUnique({
      where: { id: attemptId },
      include: {
        test: {
          select: {
            id: true,
            title: true,
            skillType: true,
            difficultyLevel: true,
          },
        },
        userAnswers: {
          include: {
            question: {
              select: {
                id: true,
                questionText: true,
                questionType: true,
                correctAnswers: true,
                explanation: true,
                points: true,
              },
            },
          },
        },
      },
    });

    if (!testAttempt) {
      return res.status(404).json({
        success: false,
        message: 'Test attempt not found',
      });
    }

    if (testAttempt.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to test results',
      });
    }

    res.status(200).json({
      success: true,
      data: { testAttempt },
    });

  } catch (error) {
    console.error('Get test results error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch test results',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Get user's test history
 * GET /api/tests/my-attempts
 */
const getMyTestAttempts = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10, skill, status } = req.query;

    const where = {
      userId,
      ...(skill && { 
        test: { 
          skillType: skill.toUpperCase() 
        } 
      }),
      ...(status && { status: status.toUpperCase() }),
    };

    const attempts = await prisma.testAttempt.findMany({
      where,
      include: {
        test: {
          select: {
            id: true,
            title: true,
            skillType: true,
            difficultyLevel: true,
          },
        },
      },
      orderBy: {
        startedAt: 'desc',
      },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit),
    });

    const total = await prisma.testAttempt.count({ where });

    res.status(200).json({
      success: true,
      data: {
        attempts,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit),
        },
      },
    });

  } catch (error) {
    console.error('Get my test attempts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch test attempts',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Helper function to check if answer is correct
 * @param {Object} question - Question object
 * @param {*} userAnswer - User's answer
 * @returns {Boolean} - True if correct
 */
function checkAnswer(question, userAnswer) {
  const correctAnswers = question.correctAnswers;
  
  if (!Array.isArray(correctAnswers)) {
    return false;
  }

  // Convert user answer to string for comparison
  const userAnswerStr = String(userAnswer).trim().toLowerCase();
  
  // Check if user answer matches any correct answer
  return correctAnswers.some(correctAnswer => {
    const correctAnswerStr = String(correctAnswer).trim().toLowerCase();
    return userAnswerStr === correctAnswerStr;
  });
}

/**
 * Helper function to calculate IELTS band score
 * @param {Number} percentage - Overall percentage score
 * @param {String} skillType - Type of skill (READING, LISTENING, etc.)
 * @returns {Number} - Band score (1-9)
 */
function calculateBandScore(percentage, skillType) {
  // Basic IELTS band score mapping
  // This is a simplified version - real IELTS scoring is more complex
  
  if (percentage >= 95) return 9.0;
  if (percentage >= 90) return 8.5;
  if (percentage >= 85) return 8.0;
  if (percentage >= 80) return 7.5;
  if (percentage >= 75) return 7.0;
  if (percentage >= 70) return 6.5;
  if (percentage >= 65) return 6.0;
  if (percentage >= 60) return 5.5;
  if (percentage >= 55) return 5.0;
  if (percentage >= 50) return 4.5;
  if (percentage >= 45) return 4.0;
  if (percentage >= 40) return 3.5;
  if (percentage >= 35) return 3.0;
  if (percentage >= 30) return 2.5;
  if (percentage >= 25) return 2.0;
  if (percentage >= 20) return 1.5;
  
  return 1.0;
}

module.exports = {
  getTests,
  getTestById,
  startTest,
  submitTest,
  getTestResults,
  getMyTestAttempts,
};
