import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No video file provided' }, { status: 400 });
    }

    // Validate video MIME type and extension
    const isVideoMime = file.type.startsWith('video/');
    const hasVideoExt = file.name.match(/\.(mp4|webm|mov|m4v|mkv|avi)$/i);

    if (!isVideoMime && !hasVideoExt) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload a standard video file (MP4, WebM, MOV).' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Target upload folder in public/uploads/videos
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'videos');
    await mkdir(uploadDir, { recursive: true });

    // Sanitize file name and prepend unique timestamp
    const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const uniqueFilename = `${Date.now()}_${cleanName}`;
    const filePath = path.join(uploadDir, uniqueFilename);

    await writeFile(filePath, buffer);

    const publicUrl = `/uploads/videos/${uniqueFilename}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: file.name,
      fileSize: file.size,
      provider: 'local',
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Video upload failed' },
      { status: 500 }
    );
  }
}
