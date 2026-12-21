import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'phone deck · download',
  description: 'Download Phone Deck for Windows and turn an old Android phone into a Stream Deck for your PC, with setup steps.',
};

export default function DeckDownloadLayout({ children }: { children: React.ReactNode }) {
  return children;
}
