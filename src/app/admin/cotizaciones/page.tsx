import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { readProducts, readQuotes } from '@/lib/storage';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminQuotesClient } from '@/components/admin/AdminQuotesClient';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<{ id?: string }>;

export default async function AdminQuotesPage(props: { searchParams: SearchParams }) {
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
      <AdminQuotesClient initialQuotes={quotes} initialSelectedId={searchParams.id || ''} />
    </AdminShell>
  );
}
