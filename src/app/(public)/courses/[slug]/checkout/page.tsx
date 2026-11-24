import { redirect } from 'next/navigation';

export default async function CourseCheckoutRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/checkout/${slug}`);
}
