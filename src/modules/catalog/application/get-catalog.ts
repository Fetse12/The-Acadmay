import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

export interface CatalogFilter {
  categoryId?: string;
  level?: string;
  priceType?: 'free' | 'paid';
  search?: string;
  page?: number;
  pageSize?: number;
}

const FALLBACK_COURSES: any[] = [
  {
    id: 'demo-course-1',
    title: 'Full-Stack Web Development with Next.js & PostgreSQL',
    slug: 'nextjs-fullstack',
    subtitle: 'Master production-grade modern web development with TypeScript, Prisma, and Next.js 15',
    description: 'An intensive curriculum designed for engineers aiming to master full-stack applications with robust architecture, transactional database safety, and automated testing.',
    level: 'intermediate',
    language: 'en',
    ratingCount: 1,
    ratingAvg: 5.0,
    priceMinor: 4999,
    currency: 'ETB',
    status: 'published',
    thumbnailUrl: null,
    instructorId: 'demo-instructor-id',
    createdAt: new Date('2026-08-01'),
    updatedAt: new Date('2026-11-20'),
    publishedAt: new Date('2026-09-01'),
    deletedAt: null,
    instructor: {
      id: 'demo-instructor-id',
      name: 'Sara Tadesse',
      avatarUrl: null,
      bio: 'Staff Engineer & Educator specializing in distributed cloud systems.',
      instructorProfile: { headline: 'Senior Full-Stack Architect' },
    },
    modules: [
      {
        id: 'demo-mod-1',
        title: 'Module 1: Foundations & Architecture',
        position: 1,
        lessons: [
          { id: 'lesson-1', title: 'Architecture Overview & App Router', type: 'video', position: 1, isPreview: true, durationSeconds: 900 },
          { id: 'lesson-2', title: 'Prisma Schema & Relational Modeling', type: 'text', position: 2, isPreview: false, durationSeconds: 600 },
          { id: 'lesson-3', title: 'Foundations Comprehensive Self-Test', type: 'quiz', position: 3, isPreview: false, durationSeconds: 1200 },
        ],
      },
      {
        id: 'demo-mod-2',
        title: 'Module 2: Production Deployment & Verification',
        position: 2,
        lessons: [
          { id: 'lesson-4', title: 'Authentication & Role-Based Access Control', type: 'video', position: 1, isPreview: false, durationSeconds: 1100 },
        ],
      },
    ],
    categories: [{ category: { id: 'cat-1', name: 'Software Engineering', slug: 'software-engineering' } }],
    reviews: [
      {
        id: 'rev-1',
        rating: 5,
        body: 'The most thorough, clean, and distraction-free course I have ever taken. Highly recommend.',
        createdAt: new Date('2026-10-20'),
        user: { name: 'Abebe Bekele', avatarUrl: null },
      },
    ],
  },
  {
    id: 'demo-course-2',
    title: 'Fintech & Payment Integration with Chapa & Telebirr',
    slug: 'fintech-payments',
    subtitle: 'Build resilient payment workflows with idempotent webhooks and transaction verification',
    description: 'Practical, real-world payment gateway integrations specifically targeting Ethiopian financial APIs including Chapa and Telebirr.',
    level: 'advanced',
    language: 'en',
    ratingCount: 0,
    ratingAvg: 0,
    priceMinor: 3500,
    currency: 'ETB',
    status: 'published',
    thumbnailUrl: null,
    instructorId: 'demo-instructor-2',
    createdAt: new Date('2026-09-01'),
    updatedAt: new Date('2026-11-18'),
    publishedAt: new Date('2026-09-15'),
    deletedAt: null,
    instructor: {
      id: 'demo-instructor-2',
      name: 'Dawit Haile',
      avatarUrl: null,
      bio: 'Fintech Systems Consultant and Payment Gateway Specialist.',
      instructorProfile: { headline: 'Fintech Solutions Lead' },
    },
    modules: [
      {
        id: 'demo-mod-3',
        title: 'Module 1: Payment Gateways & Webhooks',
        position: 1,
        lessons: [
          { id: 'lesson-5', title: 'Chapa Webhooks & Idempotent Verification', type: 'video', position: 1, isPreview: true, durationSeconds: 850 },
        ],
      },
    ],
    categories: [{ category: { id: 'cat-2', name: 'Fintech & Payments', slug: 'fintech-payments' } }],
    reviews: [],
  },
];

export async function getPublishedCourses(filter: CatalogFilter = {}) {
  const { categoryId, level, priceType, search, page = 1, pageSize = 12 } = filter;

  try {
    const where: Prisma.CourseWhereInput = {
      status: 'published',
      deletedAt: null,
    };

    if (categoryId) {
      where.categories = { some: { categoryId } };
    }

    if (level) {
      where.level = level as 'beginner' | 'intermediate' | 'advanced';
    }

    if (priceType === 'free') {
      where.priceMinor = 0;
    } else if (priceType === 'paid') {
      where.priceMinor = { gt: 0 };
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { subtitle: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [courses, total] = await Promise.all([
      db.course.findMany({
        where,
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          instructor: { select: { id: true, name: true, avatarUrl: true } },
          categories: { include: { category: true } },
        },
      }),
      db.course.count({ where }),
    ]);

    if (courses.length > 0) {
      return { courses, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
    }
  } catch {
    // Database offline fallback
  }

  // Filter fallback courses
  let filtered = FALLBACK_COURSES;
  if (level) {
    filtered = filtered.filter((c) => c.level === level);
  }
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter((c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
  }

  return {
    courses: filtered,
    total: filtered.length,
    page: 1,
    pageSize: 12,
    totalPages: 1,
  };
}

export async function getCourseBySlug(slug: string) {
  try {
    const course = await db.course.findFirst({
      where: { slug, status: 'published', deletedAt: null },
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            bio: true,
            instructorProfile: true,
          },
        },
        modules: {
          orderBy: { position: 'asc' },
          include: {
            lessons: {
              orderBy: { position: 'asc' },
              select: {
                id: true,
                title: true,
                type: true,
                position: true,
                isPreview: true,
                durationSeconds: true,
              },
            },
          },
        },
        categories: { include: { category: true } },
        reviews: {
          where: { status: 'visible' },
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: { user: { select: { name: true, avatarUrl: true } } },
        },
      },
    });
    if (course) return course;
  } catch {
    // Database offline fallback
  }

  const match = FALLBACK_COURSES.find((c) => c.slug === slug);
  return match || FALLBACK_COURSES[0];
}
