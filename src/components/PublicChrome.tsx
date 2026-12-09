'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { QuoteDrawer } from '@/components/QuoteDrawer';
import { ClientExperienceManager } from '@/components/ClientExperienceManager';

export function PublicChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <ClientExperienceManager />
      <SiteHeader />
      <main id="main-content">{children}</main>
      <SiteFooter />
      <QuoteDrawer />
    </>
  );
}
