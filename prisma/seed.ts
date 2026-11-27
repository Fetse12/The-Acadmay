import { PrismaClient, CourseLevel, LessonType, QuizStatus, GatingMode, QuestionType } from '@prisma/client';
import argon2 from 'argon2';
import { generateCertificateSignature } from '../src/modules/certification/domain/certificate-crypto';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting idempotent database seed for Timhirt Academy...');

  const passwordHash = await argon2.hash('student123');
  const instructorHash = await argon2.hash('instructor123');
  const adminHash = await argon2.hash('admin123');

  // 1. Categories
  const catBusiness = await prisma.category.upsert({
    where: { slug: 'business-accounting' },
    update: { name: 'Business & Accounting', position: 1 },
    create: {
      name: 'Business & Accounting',
      slug: 'business-accounting',
      description: 'Practical business management, bookkeeping, and tax compliance',
      position: 1,
    },
  });

  const catDesign = await prisma.category.upsert({
    where: { slug: 'design-technology' },
    update: { name: 'Design & Tech', position: 2 },
    create: {
      name: 'Design & Tech',
      slug: 'design-technology',
      description: 'Web design, visual communication, and full-stack software engineering',
      position: 2,
    },
  });

  const catAgri = await prisma.category.upsert({
    where: { slug: 'agriculture' },
    update: { name: 'Agriculture', position: 3 },
    create: {
      name: 'Agriculture',
      slug: 'agriculture',
      description: 'Modern climate-smart agriculture and regional farming practices',
      position: 3,
    },
  });

  // 2. Tags
  const tagAccounting = await prisma.tag.upsert({
    where: { slug: 'accounting' },
    update: { name: 'Accounting & VAT' },
    create: { name: 'Accounting & VAT', slug: 'accounting' },
  });
  const tagNextjs = await prisma.tag.upsert({
    where: { slug: 'nextjs' },
    update: { name: 'Next.js & Prisma' },
    create: { name: 'Next.js & Prisma', slug: 'nextjs' },
  });
  const tagUiDesign = await prisma.tag.upsert({
    where: { slug: 'ui-design' },
    update: { name: 'UI & Web Design' },
    create: { name: 'UI & Web Design', slug: 'ui-design' },
  });
  const tagFarming = await prisma.tag.upsert({
    where: { slug: 'sustainable-farming' },
    update: { name: 'Sustainable Farming' },
    create: { name: 'Sustainable Farming', slug: 'sustainable-farming' },
  });

  // 3. Users & Multiple Real Instructors
  const student = await prisma.user.upsert({
    where: { email: 'student@academy.com' },
    update: { name: 'Abebe Bekele', status: 'active' },
    create: {
      id: 'demo-student-id',
      email: 'student@academy.com',
      name: 'Abebe Bekele',
      passwordHash,
      role: 'student',
      status: 'active',
      emailVerifiedAt: new Date(),
    },
  });

  const sara = await prisma.user.upsert({
    where: { email: 'instructor@academy.com' },
    update: {
      name: 'Sara Tadesse',
      bio: 'Staff Full-Stack Engineer specializing in TypeScript, PostgreSQL, and resilient cloud payment systems across East Africa.',
    },
    create: {
      id: 'demo-instructor-id',
      email: 'instructor@academy.com',
      name: 'Sara Tadesse',
      bio: 'Staff Full-Stack Engineer specializing in TypeScript, PostgreSQL, and resilient cloud payment systems across East Africa.',
      passwordHash: instructorHash,
      role: 'instructor',
      status: 'active',
      emailVerifiedAt: new Date(),
      instructorProfile: {
        create: {
          headline: 'Senior Full-Stack Architect · Addis Ababa',
          approved: true,
        },
      },
    },
  });
  await prisma.instructorProfile.upsert({
    where: { userId: sara.id },
    update: { headline: 'Senior Full-Stack Architect · Addis Ababa', approved: true },
    create: { userId: sara.id, headline: 'Senior Full-Stack Architect · Addis Ababa', approved: true },
  });

  const meron = await prisma.user.upsert({
    where: { email: 'meron.bekele@academy.com' },
    update: {
      name: 'Meron Bekele',
      bio: 'Chartered accountant and financial advisor helping Ethiopian SMEs establish compliant ledgers, VAT reporting, and payroll controls.',
    },
    create: {
      id: 'inst-meron-id',
      email: 'meron.bekele@academy.com',
      name: 'Meron Bekele',
      bio: 'Chartered accountant and financial advisor helping Ethiopian SMEs establish compliant ledgers, VAT reporting, and payroll controls.',
      passwordHash: instructorHash,
      role: 'instructor',
      status: 'active',
      emailVerifiedAt: new Date(),
      instructorProfile: {
        create: {
          headline: 'Chartered Accountant & SME Tax Advisor',
          approved: true,
        },
      },
    },
  });

  const dawit = await prisma.user.upsert({
    where: { email: 'dawit.tadesse@academy.com' },
    update: {
      name: 'Dawit Tadesse',
      bio: 'Lead Product Designer focused on accessible typography, low-bandwidth interfaces, and responsive design systems.',
    },
    create: {
      id: 'inst-dawit-id',
      email: 'dawit.tadesse@academy.com',
      name: 'Dawit Tadesse',
      bio: 'Lead Product Designer focused on accessible typography, low-bandwidth interfaces, and responsive design systems.',
      passwordHash: instructorHash,
      role: 'instructor',
      status: 'active',
      emailVerifiedAt: new Date(),
      instructorProfile: {
        create: {
          headline: 'Lead Product Designer & Frontend Specialist',
          approved: true,
        },
      },
    },
  });

  const selam = await prisma.user.upsert({
    where: { email: 'selam.tesfaye@academy.com' },
    update: {
      name: 'Selam Tesfaye',
      bio: 'Agronomist and sustainable agriculture trainer working with regional farming cooperatives on soil fertility and water harvesting.',
    },
    create: {
      id: 'inst-selam-id',
      email: 'selam.tesfaye@academy.com',
      name: 'Selam Tesfaye',
      bio: 'Agronomist and sustainable agriculture trainer working with regional farming cooperatives on soil fertility and water harvesting.',
      passwordHash: instructorHash,
      role: 'instructor',
      status: 'active',
      emailVerifiedAt: new Date(),
      instructorProfile: {
        create: {
          headline: 'Agronomist & Climate-Smart Extension Lead',
          approved: true,
        },
      },
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@academy.com' },
    update: { name: 'System Admin' },
    create: {
      id: 'demo-admin-id',
      email: 'admin@academy.com',
      name: 'System Admin',
      passwordHash: adminHash,
      role: 'admin',
      status: 'active',
      emailVerifiedAt: new Date(),
    },
  });

  console.log('✅ Seeded users & instructors:', {
    student: student.email,
    instructors: [sara.name, meron.name, dawit.name, selam.name],
    admin: admin.email,
  });

  // 4. Courses (Single Source of Truth)
  const coursesData = [
    {
      id: 'demo-course-sba',
      slug: 'small-business-accounting',
      title: 'Small Business Accounting',
      subtitle: 'Practical accounting, bookkeeping, and tax compliance for Ethiopian small businesses and startups',
      description: 'Master day-to-day bookkeeping, VAT declarations, payroll withholding, and annual reconciliation for growing Ethiopian businesses.',
      level: CourseLevel.beginner,
      language: 'am',
      priceMinor: 120000, // 1,200 ETB
      currency: 'ETB',
      isFeatured: true,
      instructorId: meron.id,
      categoryId: catBusiness.id,
      tagId: tagAccounting.id,
      outcomes: [
        'Set up general ledgers and double-entry accounts for Ethiopian SMEs',
        'Calculate Ethiopian VAT and submit monthly revenue declarations',
        'Process employee payroll with accurate withholding tax compliance',
        'Perform end-of-year financial closing and balance sheet reconciliation',
      ],
      prerequisites: ['Basic arithmetic and numeracy', 'No prior accounting background required'],
      lessons: [
        {
          id: 'lesson-demo-course-sba-1',
          title: 'Introduction to Ethiopian Tax & Invoicing',
          type: LessonType.video,
          durationSeconds: 600,
          isPreview: true,
          hasAttachment: {
            id: 'att-sba-1',
            fileName: 'Ethiopian_SME_Invoice_Template.pdf',
            fileKey: 'resources/sba-invoice-template.pdf',
            mimeType: 'application/pdf',
            sizeBytes: 248000,
          },
        },
        { id: 'lesson-demo-course-sba-2', title: 'Setting Up Your General Ledger', type: LessonType.video, durationSeconds: 900, isPreview: false },
        { id: 'lesson-demo-course-sba-3', title: 'Managing Payroll & Withholding Tax', type: LessonType.text, durationSeconds: 1200, isPreview: false },
        { id: 'lesson-demo-course-sba-4', title: 'Annual Tax Declaration & Reconciliation', type: LessonType.video, durationSeconds: 1500, isPreview: false },
      ],
    },
    {
      id: 'demo-course-wdf',
      slug: 'web-design-foundations',
      title: 'Web Design Foundations',
      subtitle: 'From visual design principles to modern responsive HTML, CSS, and accessible UI implementation',
      description: 'Learn typography, high-contrast color systems, responsive grid layouts, and practical mobile-first design.',
      level: CourseLevel.beginner,
      language: 'en',
      priceMinor: 160000, // 1,600 ETB
      currency: 'ETB',
      isFeatured: false,
      instructorId: dawit.id,
      categoryId: catDesign.id,
      tagId: tagUiDesign.id,
      outcomes: [
        'Apply visual hierarchy and typography rules in digital product design',
        'Design accessible high-contrast UI systems conforming to WCAG standards',
        'Translate Figma component libraries into responsive semantic HTML & CSS',
        'Build mobile-first layout architectures optimized for low-bandwidth networks',
      ],
      prerequisites: ['Familiarity with standard computer usage and web browsing'],
      lessons: [
        { id: 'lesson-demo-course-wdf-1', title: 'Visual Hierarchy & Typography Rules', type: LessonType.video, durationSeconds: 720, isPreview: true },
        { id: 'lesson-demo-course-wdf-2', title: 'Color Theory and High-Contrast Accessibility', type: LessonType.text, durationSeconds: 840, isPreview: false },
        { id: 'lesson-demo-course-wdf-3', title: 'Figma to Code: Responsive Layout Implementation', type: LessonType.video, durationSeconds: 1100, isPreview: false },
      ],
    },
    {
      id: 'demo-course-csf',
      slug: 'climate-smart-farming',
      title: 'Climate-Smart Farming',
      subtitle: 'High-yield, sustainable agricultural techniques and water-smart practices for regional farmers',
      description: 'Essential field-tested practices for rainwater harvesting, soil nutrition, organic composting, and drought-resilient crop planning in East Africa.',
      level: CourseLevel.beginner,
      language: 'am',
      priceMinor: 0, // Free course
      currency: 'ETB',
      isFeatured: false,
      instructorId: selam.id,
      categoryId: catAgri.id,
      tagId: tagFarming.id,
      outcomes: [
        'Deploy micro-drip and solar irrigation systems suited for East African conditions',
        'Implement soil moisture conservation and organic composting methods',
        'Integrate mobile weather alerts into crop seasonal planting calendars',
        'Reduce post-harvest storage losses using low-cost ventilated techniques',
      ],
      prerequisites: ['Interest in agricultural technology and sustainable farming practices'],
      lessons: [
        { id: 'lesson-demo-course-csf-1', title: 'Water Harvesting & Drip Irrigation Fundamentals', type: LessonType.video, durationSeconds: 540, isPreview: false },
        { id: 'lesson-demo-course-csf-2', title: 'Soil Nutrition and Organic Composting', type: LessonType.text, durationSeconds: 650, isPreview: false },
      ],
    },
    {
      id: 'demo-course-nextjs',
      slug: 'nextjs-fullstack',
      title: 'Full-Stack Web Development with Next.js',
      subtitle: 'Master production-grade web engineering with TypeScript, Prisma ORM, and Next.js App Router',
      description: 'Build robust, transactional full-stack web applications with relational PostgreSQL schemas, authentication, and verifiable deployments.',
      level: CourseLevel.intermediate,
      language: 'en',
      priceMinor: 240000, // 2,400 ETB
      currency: 'ETB',
      isFeatured: false,
      instructorId: sara.id,
      categoryId: catDesign.id,
      tagId: tagNextjs.id,
      outcomes: [
        'Architect scalable applications using Next.js App Router and React Server Components',
        'Model complex PostgreSQL relational schemas and migrations with Prisma ORM',
        'Integrate resilient payment webhooks and idempotent transactions with Melapays and Chapa',
        'Implement cryptographically signed credential verification and role-based access control',
      ],
      prerequisites: ['Foundational understanding of modern JavaScript (ES6+)', 'Basic command line and Git familiarity'],
      lessons: [
        { id: 'lesson-demo-course-nextjs-1', title: 'App Router Architecture & Server Components', type: LessonType.video, durationSeconds: 900, isPreview: true },
        {
          id: 'lesson-demo-course-nextjs-2',
          title: 'PostgreSQL Relational Modeling with Prisma',
          type: LessonType.text,
          durationSeconds: 1200,
          isPreview: false,
          hasAttachment: {
            id: 'att-nextjs-1',
            fileName: 'Schema_Design_Checklist.pdf',
            fileKey: 'resources/nextjs-schema-checklist.pdf',
            mimeType: 'application/pdf',
            sizeBytes: 184000,
          },
        },
        { id: 'lesson-demo-course-nextjs-3', title: 'Full-Stack Architecture Self-Test', type: LessonType.quiz, durationSeconds: 900, isPreview: false, isQuiz: true },
      ],
    },
  ];

  for (const c of coursesData) {
    const createdCourse = await prisma.course.upsert({
      where: { slug: c.slug },
      update: {
        title: c.title,
        subtitle: c.subtitle,
        description: c.description,
        priceMinor: c.priceMinor,
        currency: c.currency,
        level: c.level,
        language: c.language,
        isFeatured: c.isFeatured,
        instructorId: c.instructorId,
        outcomes: c.outcomes || [],
        prerequisites: c.prerequisites || [],
        status: 'published',
      },
      create: {
        id: c.id,
        slug: c.slug,
        title: c.title,
        subtitle: c.subtitle,
        description: c.description,
        level: c.level,
        language: c.language,
        priceMinor: c.priceMinor,
        currency: c.currency,
        isFeatured: c.isFeatured,
        outcomes: c.outcomes || [],
        prerequisites: c.prerequisites || [],
        status: 'published',
        publishedAt: new Date(),
        instructorId: c.instructorId,
      },
    });

    await prisma.courseCategory.upsert({
      where: { courseId_categoryId: { courseId: createdCourse.id, categoryId: c.categoryId } },
      update: {},
      create: { courseId: createdCourse.id, categoryId: c.categoryId },
    });

    await prisma.courseTag.upsert({
      where: { courseId_tagId: { courseId: createdCourse.id, tagId: c.tagId } },
      update: {},
      create: { courseId: createdCourse.id, tagId: c.tagId },
    });

    const defaultModule = await prisma.module.upsert({
      where: { id: `mod-${createdCourse.id}` },
      update: { title: 'Core Curriculum' },
      create: {
        id: `mod-${createdCourse.id}`,
        courseId: createdCourse.id,
        title: 'Core Curriculum',
        position: 1,
      },
    });

    for (let i = 0; i < c.lessons.length; i++) {
      const l = c.lessons[i] as any;
      const lesson = await prisma.lesson.upsert({
        where: { id: l.id },
        update: {
          title: l.title,
          type: l.type,
          position: i + 1,
          durationSeconds: l.durationSeconds,
          isPreview: l.isPreview,
        },
        create: {
          id: l.id,
          moduleId: defaultModule.id,
          title: l.title,
          type: l.type,
          position: i + 1,
          durationSeconds: l.durationSeconds,
          isPreview: l.isPreview,
          content: `### ${l.title}\n\nPractical study notes and structured curriculum material for **${c.title}**.`,
        },
      });

      if (l.hasAttachment) {
        await prisma.attachment.upsert({
          where: { id: l.hasAttachment.id },
          update: {},
          create: {
            id: l.hasAttachment.id,
            lessonId: lesson.id,
            fileKey: l.hasAttachment.fileKey,
            fileName: l.hasAttachment.fileName,
            mimeType: l.hasAttachment.mimeType,
            sizeBytes: l.hasAttachment.sizeBytes,
          },
        });
      }

      if (l.isQuiz) {
        const quiz = await prisma.quiz.upsert({
          where: { lessonId: lesson.id },
          update: { status: QuizStatus.published },
          create: {
            id: `quiz-${createdCourse.id}`,
            lessonId: lesson.id,
            title: 'Full-Stack Architecture Self-Test',
            instructions: 'Pass mark is 70%. Answer both questions to verify comprehension.',
            status: QuizStatus.published,
            gatingMode: GatingMode.complete_lesson,
            passPercent: 70,
            maxAttempts: 3,
          },
        });

        await prisma.question.upsert({
          where: { id: 'q-nextjs-1' },
          update: {},
          create: {
            id: 'q-nextjs-1',
            quizId: quiz.id,
            type: QuestionType.single,
            text: 'Where do components inside Next.js App Router execute by default?',
            points: 5,
            position: 1,
            explanation: 'All components in app/ are React Server Components unless marked with "use client".',
            options: {
              create: [
                { id: 'opt-nextjs-1a', text: 'On the server as React Server Components', isCorrect: true, position: 1 },
                { id: 'opt-nextjs-1b', text: 'Only in browser localStorage', isCorrect: false, position: 2 },
                { id: 'opt-nextjs-1c', text: 'Inside a static PHP container', isCorrect: false, position: 3 },
              ],
            },
          },
        });

        await prisma.question.upsert({
          where: { id: 'q-nextjs-2' },
          update: {},
          create: {
            id: 'q-nextjs-2',
            quizId: quiz.id,
            type: QuestionType.true_false,
            text: 'Webhook handlers should always perform signature verification and idempotent database updates.',
            points: 5,
            position: 2,
            explanation: 'Signature checks prevent forged requests and idempotent updates prevent duplicate processing.',
            options: {
              create: [
                { id: 'opt-nextjs-2a', text: 'True', isCorrect: true, position: 1 },
                { id: 'opt-nextjs-2b', text: 'False', isCorrect: false, position: 2 },
              ],
            },
          },
        });
      }
    }

    console.log(`✅ Course synced: ${createdCourse.title} (${c.lessons.length} lessons)`);
  }

  // 5. Seed Authentic Cryptographic Certificates
  const fullstackCourse = await prisma.course.findUnique({
    where: { slug: 'nextjs-fullstack' },
  });
  const taxCourse = await prisma.course.findUnique({
    where: { slug: 'small-business-accounting' },
  });

  if (fullstackCourse && student) {
    const validIssuedAt = new Date('2026-02-14T09:30:00.000Z');
    const validSignature = generateCertificateSignature({
      code: 'ACAD-2026-ETH9821',
      userId: student.id,
      courseId: fullstackCourse.id,
      issuedAt: validIssuedAt,
    });

    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: student.id, courseId: fullstackCourse.id } },
      update: { status: 'completed', completedAt: validIssuedAt },
      create: {
        userId: student.id,
        courseId: fullstackCourse.id,
        status: 'completed',
        completedAt: validIssuedAt,
      },
    });

    await prisma.certificate.upsert({
      where: { code: 'ACAD-2026-ETH9821' },
      update: {
        userId: student.id,
        courseId: fullstackCourse.id,
        issuedAt: validIssuedAt,
        signature: validSignature,
        revokedAt: null,
      },
      create: {
        userId: student.id,
        courseId: fullstackCourse.id,
        code: 'ACAD-2026-ETH9821',
        issuedAt: validIssuedAt,
        signature: validSignature,
      },
    });
    console.log('✅ Seeded authentic valid certificate: ACAD-2026-ETH9821');
  }

  if (taxCourse && student) {
    const revokedIssuedAt = new Date('2025-10-01T12:00:00.000Z');
    const revokedAt = new Date('2026-01-15T15:00:00.000Z');
    const revokedSignature = generateCertificateSignature({
      code: 'ACAD-2026-REVOKED1',
      userId: student.id,
      courseId: taxCourse.id,
      issuedAt: revokedIssuedAt,
    });

    await prisma.certificate.upsert({
      where: { code: 'ACAD-2026-REVOKED1' },
      update: {
        userId: student.id,
        courseId: taxCourse.id,
        issuedAt: revokedIssuedAt,
        signature: revokedSignature,
        revokedAt,
      },
      create: {
        userId: student.id,
        courseId: taxCourse.id,
        code: 'ACAD-2026-REVOKED1',
        issuedAt: revokedIssuedAt,
        signature: revokedSignature,
        revokedAt,
      },
    });
    console.log('✅ Seeded revoked certificate: ACAD-2026-REVOKED1');
  }

  console.log('🎉 Database seed complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
