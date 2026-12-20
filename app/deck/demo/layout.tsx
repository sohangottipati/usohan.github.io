import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'phone deck',
  description:
    'Old phone, new tricks: two e-waste Android 5 phones turned into a Stream Deck and a tilt steering wheel for my PC, over Wi-Fi with nothing installed on the phone.',
};

export default function DeckDemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
