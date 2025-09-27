require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { hashPassword } = require('../utils/password');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  try {
    // Create admin user
    const adminPasswordHash = await hashPassword('Admin123!');
    const admin = await prisma.user.create({
      data: {
        email: 'admin@ielts.com',
        passwordHash: adminPasswordHash,
        firstName: 'Admin',
        lastName: 'User',
        role: 'ADMIN',
      },
    });

    // Create admin profile
    await prisma.userProfile.create({
      data: {
        userId: admin.id,
      },
    });

    // Create test student user
    const studentPasswordHash = await hashPassword('Student123!');
    const student = await prisma.user.create({
      data: {
        email: 'student@test.com',
        passwordHash: studentPasswordHash,
        firstName: 'Test',
        lastName: 'Student',
        role: 'STUDENT',
      },
    });

    // Create student profile
    await prisma.userProfile.create({
      data: {
        userId: student.id,
        targetBandScore: 7.0,
        currentLevel: 'INTERMEDIATE',
        studyGoals: 'I want to achieve IELTS band 7.0 for university admission',
        preferredStudyTime: 'Evening after work',
      },
    });

    // Create sample Reading test
    const readingTest = await prisma.test.create({
      data: {
        title: 'IELTS Academic Reading Practice Test 1',
        skillType: 'READING',
        difficultyLevel: 'INTERMEDIATE',
        duration: 60,
        instructions: 'Read the passages and answer the questions. You have 60 minutes to complete all sections.',
        createdBy: admin.id,
        isPublished: true,
      },
    });

    // Create reading test section
    const readingSection = await prisma.testSection.create({
      data: {
        testId: readingTest.id,
        sectionNumber: 1,
        title: 'Passage 1: Climate Change Effects',
        instructions: 'Read the passage about climate change and answer questions 1-13.',
        content: `Climate change refers to long-term shifts in global or regional climate patterns. It has been particularly evident since the mid-20th century due to increased levels of greenhouse gases produced by human activities, particularly the use of fossil fuels.

The effects of climate change are already visible worldwide. Rising global temperatures have led to melting ice caps, rising sea levels, and more frequent extreme weather events. These changes pose significant challenges to ecosystems, human societies, and economic systems globally.

Scientists agree that immediate action is needed to mitigate these effects and adapt to unavoidable changes. This includes transitioning to renewable energy sources, improving energy efficiency, and developing sustainable practices across all sectors of society.`,
        contentType: 'text',
      },
    });

    // Create sample questions for the reading section
    const questions = [
      {
        questionNumber: 1,
        questionType: 'MCQ',
        questionText: 'According to the passage, climate change has been particularly evident since:',
        options: [
          'A) The early 20th century',
          'B) The mid-20th century', 
          'C) The late 20th century',
          'D) The 21st century'
        ],
        correctAnswers: ['B', 'B) The mid-20th century'],
        points: 1,
        explanation: 'The passage states that climate change has been particularly evident since the mid-20th century.'
      },
      {
        questionNumber: 2,
        questionType: 'TRUE_FALSE_NG',
        questionText: 'Scientists are uncertain about the need for immediate action on climate change.',
        options: ['True', 'False', 'Not Given'],
        correctAnswers: ['False'],
        points: 1,
        explanation: 'The passage clearly states that scientists agree immediate action is needed.'
      },
      {
        questionNumber: 3,
        questionType: 'SENTENCE_COMPLETION',
        questionText: 'Climate change effects include melting ice caps, rising sea levels, and more frequent _____ events.',
        correctAnswers: ['extreme weather', 'extreme weather events'],
        points: 1,
        explanation: 'The passage mentions "more frequent extreme weather events".'
      }
    ];

    for (const questionData of questions) {
      await prisma.question.create({
        data: {
          ...questionData,
          sectionId: readingSection.id,
        },
      });
    }

    // Create sample Listening test
    const listeningTest = await prisma.test.create({
      data: {
        title: 'IELTS Listening Practice Test 1',
        skillType: 'LISTENING',
        difficultyLevel: 'INTERMEDIATE',
        duration: 40,
        instructions: 'Listen to the audio recordings and answer the questions. You have 30 minutes for listening and 10 minutes to transfer your answers.',
        createdBy: admin.id,
        isPublished: true,
      },
    });

    // Create listening test section
    const listeningSection = await prisma.testSection.create({
      data: {
        testId: listeningTest.id,
        sectionNumber: 1,
        title: 'Section 1: University Accommodation',
        instructions: 'Listen to a conversation between a student and accommodation officer.',
        content: 'Audio file: conversation about university accommodation booking',
        contentType: 'audio',
        filePath: '/audio/listening-section1.mp3', // This would be uploaded separately
      },
    });

    // Create sample listening questions
    await prisma.question.create({
      data: {
        sectionId: listeningSection.id,
        questionNumber: 1,
        questionType: 'FORM_COMPLETION',
        questionText: 'Student Name: ___________',
        correctAnswers: ['Sarah Johnson', 'Johnson'],
        points: 1,
        explanation: 'The student introduces herself as Sarah Johnson.'
      },
    });

    // Create sample vocabulary for the student
    await prisma.savedVocabulary.create({
      data: {
        userId: student.id,
        word: 'mitigate',
        definition: 'To make less severe or serious',
        exampleSentence: 'We need to mitigate the effects of climate change.',
        sourceTestId: readingTest.id,
        category: 'Academic',
        learningStatus: 'LEARNING',
      },
    });

    await prisma.savedVocabulary.create({
      data: {
        userId: student.id,
        word: 'ecosystem',
        definition: 'A biological community and its physical environment',
        exampleSentence: 'Climate change threatens many ecosystems worldwide.',
        sourceTestId: readingTest.id,
        category: 'Academic',
        learningStatus: 'NEW',
      },
    });

    // Create sample grammar points
    await prisma.savedGrammar.create({
      data: {
        userId: student.id,
        grammarPoint: 'Present Perfect Continuous',
        explanation: 'Used for actions that started in the past and continue to the present',
        example: 'Scientists have been studying climate change for decades.',
        sourceTestId: readingTest.id,
        category: 'Tenses',
        learningStatus: 'LEARNING',
      },
    });

    // Create sample courses
    const course1 = await prisma.course.create({
      data: {
        title: 'IELTS Writing Mastery: From Band 5 to Band 7',
        description: 'Comprehensive course covering both Task 1 and Task 2 writing strategies, with practice exercises and expert feedback.',
        instructorName: 'Dr. Emma Richardson',
        price: 99.99,
        skillFocus: 'WRITING',
        difficultyLevel: 'INTERMEDIATE',
        createdBy: admin.id,
        isPublished: true,
      },
    });

    const course2 = await prisma.course.create({
      data: {
        title: 'IELTS Speaking Confidence Builder',
        description: 'Build confidence in IELTS speaking tests with practical exercises, pronunciation tips, and mock interviews.',
        instructorName: 'James Cooper',
        price: 79.99,
        skillFocus: 'SPEAKING',
        difficultyLevel: 'BEGINNER',
        createdBy: admin.id,
        isPublished: true,
      },
    });

    // Grant course access to student for testing
    await prisma.userCourseAccess.create({
      data: {
        userId: student.id,
        courseId: course1.id,
        hasAccess: true,
        grantedBy: admin.id,
        grantedDate: new Date(),
        mockPurchasePrice: 99.99,
        notes: 'Test access granted for demo purposes',
      },
    });

    console.log('✅ Database seeded successfully!');
    console.log('\n📋 Test Accounts Created:');
    console.log('👨‍💼 Admin: admin@ielts.com / Admin123!');
    console.log('👨‍🎓 Student: student@test.com / Student123!');
    console.log('\n📚 Sample Data Created:');
    console.log(`- ${2} Tests (Reading & Listening)`);
    console.log(`- ${4} Questions`);
    console.log(`- ${2} Vocabulary words`);
    console.log(`- ${1} Grammar point`);
    console.log(`- ${2} Courses`);
    console.log(`- ${1} Course access granted`);

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
