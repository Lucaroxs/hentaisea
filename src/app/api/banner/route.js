import { NextResponse } from 'next/server';
import { getBannerSlides } from '@/lib/homeData';

export async function GET() {
  try {
    const slides = await getBannerSlides();
    return NextResponse.json({ slides });
  } catch (err) {
    console.error('Banner API error:', err);
    return NextResponse.json({ slides: [] }, { status: 500 });
  }
}
