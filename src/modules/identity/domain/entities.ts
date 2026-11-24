import type { User } from '@prisma/client';

export interface UserEntity {
  id: string;
  email: string;
  name: string;
  role: User['role'];
  status: User['status'];
  emailVerifiedAt: Date | null;
  avatarUrl: string | null;
  bio: string | null;
  locale: string;
  createdAt: Date;
}
