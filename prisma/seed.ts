import { db } from '@/lib/db';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create admin user
  const argon2 = await import('argon2');
  const passwordHash = await argon2.hash('admin123456');

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      passwordHash,
      role: 'admin',
      status: 'active',
      emailVerifiedAt: new Date(),
    },
  });

  console.log('✅ Admin created:', admin.email);

  // Create a sample category
  const category = await prisma.category.upsert({
    where: { slug: 'web-development' },
    update: {},
    create: {
      name: 'Web Development',
      slug: 'web-development',
      description: 'Learn modern web development',
    },
  });

  console.log('✅ Category created:', category.name);

  // Create instructor
  const instructor = await prisma.user.upsert({
    where: { email: 'instructor@example.com' },
    update: {},
    create: {
      email: 'instructor@example.com',
      name: 'Sample Instructor',
      passwordHash,
      role: 'instructor',
      status: 'active',
      emailVerifiedAt: new Date(),
      instructorProfile: {
        create: {
          headline: 'Expert Web Developer',
          approved: true,
        },
      },
    },
  });

  console.log('✅ Instructor created:', instructor.email);

  console.log('🌱 Seed complete!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
