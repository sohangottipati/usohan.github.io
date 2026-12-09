import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'wall · demo',
  description: 'Try the projector-mapping editor: drag, warp and snap live widgets onto a wall. Runs entirely in your browser.',
};

export default function ProjectorDemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
