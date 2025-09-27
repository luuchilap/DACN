const express = require('express');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all user routes
router.use(authenticateToken);

/**
 * @route   GET /api/user/dashboard
 * @desc    Get user dashboard data
 * @access  Private
 */
router.get('/dashboard', async (req, res) => {
  try {
    const { prisma } = require('../config/database');
    const userId = req.user.id;

    // Get user with profile
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
      },
    });

    // Get recent test attempts
    const recentAttempts = await prisma.testAttempt.findMany({
      where: { userId },
      take: 5,
      orderBy: { startedAt: 'desc' },
      include: {
        test: {
          select: {
            title: true,
            skillType: true,
          },
        },
      },
    });

    // Get statistics
    const stats = {
      totalAttempts: await prisma.testAttempt.count({
        where: { userId },
      }),
      completedAttempts: await prisma.testAttempt.count({
        where: { 
          userId,
          status: 'COMPLETED',
        },
      }),
      savedVocabulary: await prisma.savedVocabulary.count({
        where: { userId },
      }),
      savedGrammar: await prisma.savedGrammar.count({
        where: { userId },
      }),
    };

    // Calculate average band score
    const completedAttempts = await prisma.testAttempt.findMany({
      where: { 
        userId,
        status: 'COMPLETED',
        bandScore: { not: null },
      },
      select: { bandScore: true },
    });

    const averageBandScore = completedAttempts.length > 0
      ? completedAttempts.reduce((sum, attempt) => sum + attempt.bandScore, 0) / completedAttempts.length
      : null;

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          profile: user.profile,
        },
        stats: {
          ...stats,
          averageBandScore: averageBandScore ? Math.round(averageBandScore * 10) / 10 : null,
        },
        recentAttempts,
      },
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
});

/**
 * @route   GET /api/user/stats
 * @desc    Get detailed user statistics
 * @access  Private
 */
router.get('/stats', async (req, res) => {
  try {
    const { prisma } = require('../config/database');
    const userId = req.user.id;

    // Get test attempts by skill
    const attemptsBySkill = await prisma.testAttempt.groupBy({
      by: ['test'],
      where: {
        userId,
        status: 'COMPLETED',
      },
      _count: {
        id: true,
      },
      _avg: {
        bandScore: true,
      },
    });

    // Get recent progress (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentProgress = await prisma.testAttempt.findMany({
      where: {
        userId,
        status: 'COMPLETED',
        completedAt: {
          gte: thirtyDaysAgo,
        },
      },
      select: {
        completedAt: true,
        bandScore: true,
        test: {
          select: {
            skillType: true,
          },
        },
      },
      orderBy: {
        completedAt: 'asc',
      },
    });

    res.status(200).json({
      success: true,
      data: {
        attemptsBySkill,
        recentProgress,
      },
    });

  } catch (error) {
    console.error('User stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
});

module.exports = router;
