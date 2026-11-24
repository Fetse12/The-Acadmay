import type { User, Order } from '@prisma/client';

export function canRefundOrder(user: User): boolean {
  return user.role === 'admin';
}

export function canViewOrder(user: User, order: Order): boolean {
  return user.role === 'admin' || order.userId === user.id;
}
