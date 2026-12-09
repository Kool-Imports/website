import type { Metadata } from 'next';
import './admin.css';

export const metadata: Metadata = {
  title: 'Portal Interno | KOOL IMPORTS',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
