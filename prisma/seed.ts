import { PrismaClient, CourseLevel } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting comprehensive database seed for Timhirt Academy...');

  const passwordHash = await argon2.hash('student123');
  const instructorHash = await argon2.hash('instructor123');
  const adminHash = await argon2.hash('admin123');

  // 1. Seed Categories
  const catBusiness = await prisma.category.upsert({
    where: { slug: 'business-accounting' },
    update: {},
    create: {
      name: 'Business & Accounting',
      slug: 'business-accounting',
      description: 'Practical business management, bookkeeping, and tax compliance',
    },
  });

  const catDesign = await prisma.category.upsert({
    where: { slug: 'design-technology' },
    update: {},
    create: {
      name: 'Design & Tech',
      slug: 'design-technology',
      description: 'Web design, visual communication, and full-stack software',
    },
  });

  const catAgri = await prisma.category.upsert({
    where: { slug: 'agriculture' },
    update: {},
    create: {
      name: 'Agriculture',
      slug: 'agriculture',
      description: 'Modern climate-smart agriculture and regional farming',
    },
  });

  console.log('✅ Categories seeded');

  // 2. Seed Users
  const student = await prisma.user.upsert({
    where: { email: 'student@academy.com' },
    update: {},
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

  const instructor = await prisma.user.upsert({
    where: { email: 'instructor@academy.com' },
    update: {},
    create: {
      id: 'demo-instructor-id',
      email: 'instructor@academy.com',
      name: 'Sara Tadesse',
      passwordHash: instructorHash,
      role: 'instructor',
      status: 'active',
      emailVerifiedAt: new Date(),
      instructorProfile: {
        create: {
          headline: 'Senior Technology & Finance Educator',
          approved: true,
        },
      },
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@academy.com' },
    update: {},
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

  console.log('✅ Users seeded:', { student: student.email, instructor: instructor.email, admin: admin.email });

  // 3. Seed Courses
  const coursesData = [
    {
      id: 'demo-course-sba',
      slug: 'small-business-accounting',
      title: 'Small Business Accounting',
      titleAmharic: 'የአነስተኛ ንግድ ሂሳብ',
      subtitle: 'Practical accounting, bookkeeping, and tax compliance for Ethiopian small businesses and startups',
      description: 'Master bookkeeping, VAT calculations, profit/loss tracking, and annual reporting according to Ethiopian tax regulations.',
      level: 'beginner',
      language: 'am',
      priceMinor: 120000, // 1,200 ETB
      currency: 'ETB',
      status: 'published',
      publishedAt: new Date(),
      instructorId: instructor.id,
      categoryId: catBusiness.id,
      lessons: [
        { title: 'Introduction to Ethiopian Tax & Invoicing', durationSeconds: 600, isPreview: true },
        { title: 'Setting Up Your General Ledger', durationSeconds: 900, isPreview: false },
        { title: 'Managing Payroll & Withholding Tax', durationSeconds: 1200, isPreview: false },
        { title: 'Annual Tax Declaration & Reconciliation', durationSeconds: 1500, isPreview: false },
      ],
    },
    {
      id: 'demo-course-wdf',
      slug: 'web-design-foundations',
      title: 'Web Design Foundations',
      titleAmharic: 'የድር ንድፍ መሠረቶች',
      subtitle: 'From visual design principles to modern responsive HTML, CSS, and modern UI implementation',
      description: 'Learn typography, color theory, layout grids, and responsive frontend design using Tailwind CSS and Figma.',
      level: 'beginner',
      language: 'en',
      priceMinor: 160000, // 1,600 ETB
      currency: 'ETB',
      status: 'published',
      publishedAt: new Date(),
      instructorId: instructor.id,
      categoryId: catDesign.id,
      lessons: [
        { title: 'Visual Hierarchy & Typography Rules', durationSeconds: 720, isPreview: true },
        { title: 'Color Theory and High-Contrast Accessibility', durationSeconds: 840, isPreview: false },
        { title: 'Figma to Code: Auto-Layout Implementation', durationSeconds: 1100, isPreview: false },
      ],
    },
    {
      id: 'demo-course-csf',
      slug: 'climate-smart-farming',
      title: 'Climate-Smart Farming',
      titleAmharic: 'ዘመናዊ ግብርና',
      subtitle: 'High-yield, sustainable agricultural techniques and water-smart practices for regional farmers',
      description: 'Essential practices for soil preservation, drip irrigation, and drought-resistant crop cultivation in East Africa.',
      level: 'beginner',
      language: 'am',
      priceMinor: 0, // Free
      currency: 'ETB',
      status: 'published',
      publishedAt: new Date(),
      instructorId: instructor.id,
      categoryId: catAgri.id,
      lessons: [
        { title: 'Water Harvesting & Drip Irrigation Fundamentals', durationSeconds: 540, isPreview: true },
        { title: 'Soil Nutrition and Organic Composting', durationSeconds: 650, isPreview: true },
      ],
    },
    {
      id: 'demo-course-nextjs',
      slug: 'nextjs-fullstack',
      title: 'Full-Stack Web Development with Next.js',
      titleAmharic: 'ሙሉ-ስታክ የድር ልማት',
      subtitle: 'Master production-grade modern web development with TypeScript, Prisma, and Next.js 15',
      description: 'Build robust, transactional web applications with modern architecture, database modeling, and secure payments.',
      level: 'intermediate',
      language: 'en',
      priceMinor: 240000, // 2,400 ETB
      currency: 'ETB',
      status: 'published',
      publishedAt: new Date(),
      instructorId: instructor.id,
      categoryId: catDesign.id,
      lessons: [
        { title: 'App Router Architecture & Server Actions', durationSeconds: 900, isPreview: true },
        { title: 'PostgreSQL Relational Modeling with Prisma', durationSeconds: 1200, isPreview: false },
        { title: 'Deploying High-Availability Web Apps to Vercel', durationSeconds: 1400, isPreview: false },
      ],
    },
  ];

  for (const c of coursesData) {
    const createdCourse = await prisma.course.upsert({
      where: { slug: c.slug },
      update: {
        title: c.title,
        priceMinor: c.priceMinor,
        currency: c.currency,
        status: 'published',
      },
      create: {
        id: c.id,
        slug: c.slug,
        title: c.title,
        subtitle: c.subtitle,
        description: c.description,
        level: c.level as CourseLevel,
        language: c.language,
        priceMinor: c.priceMinor,
        currency: c.currency,
        status: 'published',
        publishedAt: c.publishedAt,
        instructorId: c.instructorId,
      },
    });

    // Link category
    await prisma.courseCategory.upsert({
      where: { courseId_categoryId: { courseId: createdCourse.id, categoryId: c.categoryId } },
      update: {},
      create: { courseId: createdCourse.id, categoryId: c.categoryId },
    });

    // Create a module with lessons
    const defaultModule = await prisma.module.upsert({
      where: { id: `mod-${createdCourse.id}` },
      update: {},
      create: {
        id: `mod-${createdCourse.id}`,
        courseId: createdCourse.id,
        title: 'Core Curriculum',
        position: 1,
      },
    });

    for (let i = 0; i < c.lessons.length; i++) {
      const l = c.lessons[i];
      await prisma.lesson.upsert({
        where: { id: `lesson-${createdCourse.id}-${i + 1}` },
        update: {},
        create: {
          id: `lesson-${createdCourse.id}-${i + 1}`,
          moduleId: defaultModule.id,
          title: l.title,
          type: 'video',
          position: i + 1,
          durationSeconds: l.durationSeconds,
          isPreview: l.isPreview,
          content: l.title,
        },
      });
    }

    console.log(`✅ Course seeded: ${createdCourse.title} (${createdCourse.slug})`);
  }

  console.log('🎉 Database successfully seeded with all users, courses, and lessons!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
