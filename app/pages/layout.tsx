import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'sohan · all pages',
  description: 'Every page on sohan.website: demos, downloads and tools.',
  // A directory for me, not something search engines need to surface.
  robots: { index: false, follow: true },
};

export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
