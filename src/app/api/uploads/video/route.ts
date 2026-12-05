import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user?.id || !['instructor', 'admin'].includes(user.role ?? '')) {
      return NextResponse.json({ error: 'Instructor authentication required' }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No video file provided' }, { status: 400 });
    }

    const isVideoMime = file.type.startsWith('video/');
    const hasVideoExt = file.name.match(/\.(mp4|webm|mov|m4v|mkv|avi)$/i);

    if (!isVideoMime && !hasVideoExt) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload a standard video file (MP4, WebM, MOV).' },
        { status: 400 }
      );
    }

    if (file.size > 4.5 * 1024 * 1024) {
      return NextResponse.json(
        {
          error:
            'File exceeds 4.5 MB direct upload limit. Please host larger videos on YouTube (Unlisted) or Bunny Stream and paste the link in External URL mode.',
        },
        { status: 413 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    try {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'videos');
      await mkdir(uploadDir, { recursive: true });

      const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const uniqueFilename = `${Date.now()}_${cleanName}`;
      const filePath = path.join(uploadDir, uniqueFilename);

      await writeFile(filePath, buffer);

      return NextResponse.json({
        success: true,
        url: `/uploads/videos/${uniqueFilename}`,
        fileName: file.name,
        fileSize: file.size,
        provider: 'local',
      });
    } catch {
      return NextResponse.json(
        {
          error:
            'Direct local disk storage is read-only in this cloud deployment. Switch to "External URL / Embed" and paste a YouTube Unlisted, Bunny Stream, or hosted MP4 link.',
        },
        { status: 422 }
      );
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Video upload failed' },
      { status: 500 }
    );
  }
}
