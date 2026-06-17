import AnimeBannerClient from '@/components/AnimeBanner/AnimeBannerClient';
import { getSession } from '@/lib/auth';
import { getBannerSlides, getWatchHistoryForUser, getHomepageCategories } from '@/lib/homeData';
import HomeRailsClient from './HomeRailsClient';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const session = await getSession();
  const userId = session?.id ?? null;

  const [bannerSlides, watchItems, categories] = await Promise.all([
    getBannerSlides(),
    getWatchHistoryForUser(userId),
    getHomepageCategories(),
  ]);

  return (
    <>
      <AnimeBannerClient slides={bannerSlides} />
      <HomeRailsClient watchItems={watchItems} categories={categories} />
    </>
  );
}
