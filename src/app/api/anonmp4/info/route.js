import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/requireAuth';

// GET — AnonMP4'ten video bilgilerini çek
export async function GET(req) {
  try {
    await requireRole('uploader', 'admin');
    
    const { searchParams } = new URL(req.url);
    const videoId = searchParams.get('videoId');
    
    if (!videoId) {
      return NextResponse.json({ error: 'videoId zorunlu' }, { status: 400 });
    }

    // AnonMP4 API'den video bilgilerini çek
    const response = await fetch(`https://anonmp4api.xyz/info/${videoId}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData?.error?.message || `AnonMP4 API hatası: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data?.error?.message || 'Video bulunamadı');
    }

    // Video bilgilerini döndür
    return NextResponse.json({
      success: true,
      videoId: videoId,
      title: data.title || null,
      duration: data.duration || null,
      thumbnail: data.thumbnail || null,
      watch_url: data.watch_url || null,
      embed_url: data.embed_url || null,
      upload_date: data.upload_date || null,
      privacy_type: data.privacy_type || null,
      status: data.status || null,
    });
  } catch (err) {
    console.error('[anonmp4/info] Error:', err);
    return NextResponse.json({ error: err.message || 'Sunucu hatası' }, { status: 500 });
  }
}