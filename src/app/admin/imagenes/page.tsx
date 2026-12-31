import { redirect } from 'next/navigation';
import { AdminHomeImagesClient } from '@/components/admin/AdminHomeImagesClient';
import { AdminShell } from '@/components/admin/AdminShell';
import { getHomeDefaultImage, HOME_IMAGE_GROUPS, homeImageKey } from '@/data/home-images';
import { getAdminSession } from '@/lib/auth';
import { readHomeImages, readProducts, readQuotes } from '@/lib/storage';

export default async function AdminHomeImagesPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const [products, quotes, images] = await Promise.all([readProducts(), readQuotes(), readHomeImages()]);
  const defaults = Object.fromEntries(HOME_IMAGE_GROUPS.map(({ section, slug }) => [
    homeImageKey(section, slug),
    getHomeDefaultImage(section, slug),
  ]));

  return (
    <AdminShell
      userEmail={session.email}
      newQuotesCount={quotes.filter((quote) => quote.status === 'nueva').length}
      productsCount={products.length}
    >
      <AdminHomeImagesClient defaults={defaults} initialImages={images} />
    </AdminShell>
  );
}
