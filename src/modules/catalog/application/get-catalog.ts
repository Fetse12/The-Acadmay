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
    id: 'demo-course-sba',
    title: 'Small Business Accounting',
    titleAmharic: 'የአነስተኛ ንግድ ሂሳብ',
    slug: 'small-business-accounting',
    subtitle: 'Practical accounting, bookkeeping, and tax compliance for Ethiopian small businesses and startups',
    description: 'Master day-to-day balance sheets, cashflow management, VAT and revenue tracking tailored to Ethiopian regulatory frameworks.',
    level: 'beginner',
    language: 'am',
    ratingCount: 14,
    ratingAvg: 4.9,
    priceMinor: 120000,
    currency: 'ETB',
    status: 'published',
    thumbnailUrl: null,
    instructorId: 'inst-meron',
    cardNumber: '01',
    coverTheme: 'sand',
    instructor: {
      id: 'inst-meron',
      name: 'Meron Bekele',
      avatarUrl: null,
      bio: 'Senior Financial Controller & Business Consultant.',
      instructorProfile: { headline: 'Chartered Accountant & Financial Trainer' },
    },
    modules: [
      {
        id: 'mod-sba-1',
        title: 'Module 1: Bookkeeping & Cashflow Fundamentals',
        position: 1,
        lessons: [
          { id: 'lesson-sba-1', title: 'Introduction to Business Bookkeeping', type: 'video', position: 1, isPreview: true, durationSeconds: 900 },
          { id: 'lesson-sba-2', title: 'Income & Expense Tracking in ETB', type: 'text', position: 2, isPreview: false, durationSeconds: 650 },
        ],
      },
    ],
    categories: [{ category: { id: 'cat-bus', name: 'business', slug: 'business' } }],
    reviews: [],
  },
  {
    id: 'demo-course-wdf',
    title: 'Web Design Foundations',
    titleAmharic: 'የድር ዲዛይን መሠረቶች',
    slug: 'web-design-foundations',
    subtitle: 'From visual design principles to modern responsive HTML, CSS, and modern UI implementation',
    description: 'Learn to design and build accessible, fast-loading, beautiful digital interfaces for modern desktop and mobile browsers.',
    level: 'beginner',
    language: 'en',
    ratingCount: 22,
    ratingAvg: 5.0,
    priceMinor: 160000,
    currency: 'ETB',
    status: 'published',
    thumbnailUrl: null,
    instructorId: 'inst-dawit-t',
    cardNumber: '02',
    coverTheme: 'navy',
    instructor: {
      id: 'inst-dawit-t',
      name: 'Dawit Tadesse',
      avatarUrl: null,
      bio: 'Lead Product Designer & Frontend Architect.',
      instructorProfile: { headline: 'Senior Design Technologist' },
    },
    modules: [
      {
        id: 'mod-wdf-1',
        title: 'Module 1: Layouts & Visual Hierarchy',
        position: 1,
        lessons: [
          { id: 'lesson-wdf-1', title: 'Typography, Contrast, and Responsive Design', type: 'video', position: 1, isPreview: true, durationSeconds: 1100 },
        ],
      },
    ],
    categories: [{ category: { id: 'cat-tech', name: 'technology', slug: 'technology' } }],
    reviews: [],
  },
  {
    id: 'demo-course-csf',
    title: 'Climate-Smart Farming',
    titleAmharic: 'ዘመናዊ ግብርና',
    slug: 'climate-smart-farming',
    subtitle: 'High-yield, sustainable agricultural techniques and water-smart practices for regional farmers',
    description: 'Practical, community-tested techniques to improve soil health, conserve water, and maximize crop resilience.',
    level: 'all',
    language: 'am',
    ratingCount: 38,
    ratingAvg: 4.8,
    priceMinor: 0,
    currency: 'ETB',
    status: 'published',
    thumbnailUrl: null,
    instructorId: 'inst-selam',
    cardNumber: '03',
    coverTheme: 'cream',
    instructor: {
      id: 'inst-selam',
      name: 'Selam Tesfaye',
      avatarUrl: null,
      bio: 'Agronomist and Sustainable Agriculture Extension Specialist.',
      instructorProfile: { headline: 'Agricultural Extension Lead' },
    },
    modules: [
      {
        id: 'mod-csf-1',
        title: 'Module 1: Water Conservation & Soil Prep',
        position: 1,
        lessons: [
          { id: 'lesson-csf-1', title: 'Principles of Modern Soil Management', type: 'video', position: 1, isPreview: true, durationSeconds: 850 },
        ],
      },
    ],
    categories: [{ category: { id: 'cat-agri', name: 'agriculture', slug: 'agriculture' } }],
    reviews: [],
  },
  {
    id: 'demo-course-1',
    title: 'Full-Stack Web Development with Next.js',
    titleAmharic: 'ሙሉ-ስታክ የድር ልማት',
    slug: 'nextjs-fullstack',
    subtitle: 'Master production-grade modern web development with TypeScript, Prisma, and Next.js 15',
    description: 'An intensive curriculum designed for engineers aiming to master full-stack applications with robust architecture, transactional database safety, and automated testing.',
    level: 'intermediate',
    language: 'en',
    ratingCount: 19,
    ratingAvg: 5.0,
    priceMinor: 240000,
    currency: 'ETB',
    status: 'published',
    thumbnailUrl: null,
    instructorId: 'demo-instructor-id',
    cardNumber: '04',
    coverTheme: 'slate',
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
    ],
    categories: [{ category: { id: 'cat-1', name: 'technology', slug: 'technology' } }],
    reviews: [],
  },
  {
    id: 'demo-course-2',
    title: 'Fintech & Payment Integration with Chapa & Telebirr',
    titleAmharic: 'የክፍያ ቴክኖሎጂ እና ኢንተግሬሽን',
    slug: 'fintech-payments',
    subtitle: 'Build resilient payment workflows with idempotent webhooks and transaction verification',
    description: 'Practical, real-world payment gateway integrations specifically targeting Ethiopian financial APIs including Chapa and Telebirr.',
    level: 'advanced',
    language: 'en',
    ratingCount: 8,
    ratingAvg: 4.9,
    priceMinor: 350000,
    currency: 'ETB',
    status: 'published',
    thumbnailUrl: null,
    instructorId: 'demo-instructor-2',
    cardNumber: '05',
    coverTheme: 'navy',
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
    categories: [{ category: { id: 'cat-2', name: 'fintech', slug: 'fintech' } }],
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
