import { redirect } from 'next/navigation';
import { AdminHomeImagesClient } from '@/components/admin/AdminHomeImagesClient';
import { AdminShell } from '@/components/admin/AdminShell';
import { getHomeDefaultImages, HOME_IMAGE_GROUPS, homeGalleryKey } from '@/data/home-images';
import { getAdminSession } from '@/lib/auth';
import { readHomeGalleries, readProducts, readQuotes } from '@/lib/storage';

export default async function AdminHomeImagesPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const [products, quotes, galleries] = await Promise.all([readProducts(), readQuotes(), readHomeGalleries()]);
  const defaults = Object.fromEntries(HOME_IMAGE_GROUPS.map(({ section, slug }) => [
    homeGalleryKey(section, slug),
    getHomeDefaultImages(section, slug, products),
  ]));

  return (
    <AdminShell
      userEmail={session.email}
      newQuotesCount={quotes.filter((quote) => quote.status === 'nueva').length}
      productsCount={products.length}
    >
      <AdminHomeImagesClient defaults={defaults} initialGalleries={galleries} />
    </AdminShell>
  );
}
