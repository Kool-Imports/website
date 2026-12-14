import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { readProducts, readQuotes } from '@/lib/storage';
import { getCatalogBrands } from '@/data/portfolio';
import { getPublishedCategories } from '@/data/categories';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminProductsClient } from '@/components/admin/AdminProductsClient';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<{ nuevo?: string }>;

export default async function AdminProductsPage(props: { searchParams: SearchParams }) {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const searchParams = await props.searchParams;
  const [products, quotes] = await Promise.all([readProducts(), readQuotes()]);
  const newQuotesCount = quotes.filter((q) => q.status === 'nueva').length;

  return (
    <AdminShell
      userEmail={session.email}
      newQuotesCount={newQuotesCount}
      productsCount={products.length}
    >
      <AdminProductsClient
        initialProducts={products}
        brands={getCatalogBrands(products)}
        categories={getPublishedCategories()}
        openCreateOnLoad={searchParams.nuevo === '1'}
      />
    </AdminShell>
  );
}
