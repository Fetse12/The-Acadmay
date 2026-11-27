import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

export interface CatalogFilter {
  categoryId?: string;
  category?: string; // category slug or id
  tag?: string; // tag slug
  level?: string;
  priceType?: 'free' | 'paid';
  language?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface DerivedCourseMetrics {
  lessonCount: number;
  totalDurationSeconds: number;
  quizCount: number;
  attachmentCount: number;
  hasQuizzes: boolean;
  hasDownloadableResources: boolean;
  firstLessonId: string | null;
}

const COURSE_APPEARANCE: Record<string, { titleAmharic: string; coverTheme: 'sand' | 'navy' | 'cream' | 'slate'; cardNumber: string }> = {
  'small-business-accounting': { titleAmharic: 'የአነስተኛ ንግድ ሂሳብ', coverTheme: 'sand', cardNumber: '01' },
  'web-design-foundations': { titleAmharic: 'የድር ንድፍ መሠረቶች', coverTheme: 'navy', cardNumber: '02' },
  'climate-smart-farming': { titleAmharic: 'ዘመናዊ ግብርና', coverTheme: 'cream', cardNumber: '03' },
  'nextjs-fullstack': { titleAmharic: 'ሙሉ-ስታክ የድር ልማት', coverTheme: 'slate', cardNumber: '04' },
  'fintech-payments': { titleAmharic: 'የክፍያ ቴክኖሎጂ እና ኢንተግሬሽን', coverTheme: 'navy', cardNumber: '05' },
};

export function deriveCourseMetrics(course: {
  modules?: Array<{
    lessons?: Array<{
      id: string;
      type?: string | null;
      durationSeconds?: number | null;
      attachments?: Array<{ id: string }>;
      quiz?: { id: string; status?: string | null } | null;
    }>;
  }>;
}): DerivedCourseMetrics {
  const modules = course.modules || [];
  let lessonCount = 0;
  let totalDurationSeconds = 0;
  let quizCount = 0;
  let attachmentCount = 0;
  let firstLessonId: string | null = null;

  for (const mod of modules) {
    const lessons = mod.lessons || [];
    for (const lesson of lessons) {
      if (!firstLessonId) firstLessonId = lesson.id;
      lessonCount += 1;
      totalDurationSeconds += lesson.durationSeconds || 0;
      if (lesson.type === 'quiz' || lesson.quiz?.status === 'published') {
        quizCount += 1;
      }
      attachmentCount += lesson.attachments?.length || 0;
    }
  }

  return {
    lessonCount,
    totalDurationSeconds,
    quizCount,
    attachmentCount,
    hasQuizzes: quizCount > 0,
    hasDownloadableResources: attachmentCount > 0,
    firstLessonId,
  };
}

export function getCourseAppearance(slug: string, index = 0) {
  const known = COURSE_APPEARANCE[slug];
  if (known) return known;
  const themes: Array<'sand' | 'navy' | 'cream' | 'slate'> = ['sand', 'navy', 'cream', 'slate'];
  return {
    titleAmharic: undefined,
    coverTheme: themes[index % themes.length],
    cardNumber: String(index + 1).padStart(2, '0'),
  };
}

const catalogInclude = {
  instructor: {
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      bio: true,
      instructorProfile: true,
    },
  },
  categories: { include: { category: true } },
  tags: { include: { tag: true } },
  modules: {
    orderBy: { position: 'asc' as const },
    include: {
      lessons: {
        orderBy: { position: 'asc' as const },
        select: {
          id: true,
          title: true,
          type: true,
          position: true,
          isPreview: true,
          durationSeconds: true,
          attachments: { select: { id: true, fileName: true, sizeBytes: true } },
          quiz: { select: { id: true, status: true, title: true } },
        },
      },
    },
  },
};

export async function getPublishedCourses(filter: CatalogFilter = {}) {
  const {
    categoryId,
    category,
    tag,
    level,
    priceType,
    language,
    search,
    page = 1,
    pageSize = 12,
  } = filter;

  try {
    const where: Prisma.CourseWhereInput = {
      status: 'published',
      deletedAt: null,
    };

    const categoryFilter = category || categoryId;
    if (categoryFilter) {
      where.categories = {
        some: {
          OR: [
            { categoryId: categoryFilter },
            { category: { slug: categoryFilter } },
          ],
        },
      };
    }

    if (tag) {
      where.tags = {
        some: {
          tag: { slug: tag },
        },
      };
    }

    if (level && ['beginner', 'intermediate', 'advanced'].includes(level)) {
      where.level = level as 'beginner' | 'intermediate' | 'advanced';
    }

    if (priceType === 'free') {
      where.priceMinor = 0;
    } else if (priceType === 'paid') {
      where.priceMinor = { gt: 0 };
    }

    if (language) {
      where.language = language;
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { subtitle: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [rawCourses, total, allPublishedCount] = await Promise.all([
      db.course.findMany({
        where,
        orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: catalogInclude,
      }),
      db.course.count({ where }),
      db.course.count({ where: { status: 'published', deletedAt: null } }),
    ]);

    const courses = rawCourses.map((course, idx) => {
      const metrics = deriveCourseMetrics(course);
      const appearance = getCourseAppearance(course.slug, idx);
      return {
        ...course,
        metrics,
        firstLessonId: metrics.firstLessonId,
        titleAmharic: appearance.titleAmharic,
        coverTheme: appearance.coverTheme,
        cardNumber: appearance.cardNumber,
      };
    });

    return {
      courses,
      total,
      allPublishedCount,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      dbOffline: false,
    };
  } catch (error) {
    console.error('Catalog query error:', error);
    return {
      courses: [],
      total: 0,
      allPublishedCount: 0,
      page: 1,
      pageSize,
      totalPages: 1,
      dbOffline: true,
    };
  }
}

export async function getCatalogCategoriesAndTags() {
  try {
    const [categories, tags] = await Promise.all([
      db.category.findMany({
        where: {
          courses: {
            some: {
              course: { status: 'published', deletedAt: null },
            },
          },
        },
        orderBy: { position: 'asc' },
        select: {
          id: true,
          name: true,
          slug: true,
          _count: {
            select: {
              courses: {
                where: { course: { status: 'published', deletedAt: null } },
              },
            },
          },
        },
      }),
      db.tag.findMany({
        where: {
          courses: {
            some: {
              course: { status: 'published', deletedAt: null },
            },
          },
        },
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          slug: true,
        },
      }),
    ]);

    return { categories, tags };
  } catch {
    return { categories: [], tags: [] };
  }
}

export async function getCourseBySlug(
  slug: string,
  options: { allowDraft?: boolean } = {}
) {
  try {
    const where: Prisma.CourseWhereInput = {
      OR: [{ slug }, { id: slug }],
      deletedAt: null,
    };

    if (!options.allowDraft) {
      where.status = 'published';
    }

    const course = await db.course.findFirst({
      where,
      include: {
        ...catalogInclude,
        reviews: {
          where: { status: 'visible' },
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: { user: { select: { name: true, avatarUrl: true } } },
        },
      },
    });
    if (!course) return null;

    const metrics = deriveCourseMetrics(course);
    const appearance = getCourseAppearance(course.slug, 0);

    return {
      ...course,
      metrics,
      firstLessonId: metrics.firstLessonId,
      titleAmharic: appearance.titleAmharic,
      coverTheme: appearance.coverTheme,
      cardNumber: appearance.cardNumber,
    };
  } catch (error) {
    console.error('Course lookup error:', error);
    return null;
  }
}
