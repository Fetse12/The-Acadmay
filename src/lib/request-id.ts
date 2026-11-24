import { nanoid } from 'nanoid';
import { headers } from 'next/headers';

export async function getRequestId(): Promise<string> {
  const headersList = await headers();
  return headersList.get('x-request-id') ?? nanoid(16);
}
