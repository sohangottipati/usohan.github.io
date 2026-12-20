import type { ReactNode } from 'react';

export type PhoneProject =
  | { id: string; name: string; tagline: string; meta: string; demo: string; icon: ReactNode; soon?: false }
  | { id: string; name: string; tagline: string; soon: true };

/**
 * Apps shown on the phone screen. To add a project, replace one of the
 * "Coming soon" entries with an object that has a `demo` URL — tapping it
 * opens that URL.
 */
export const PHONE_PROJECTS: PhoneProject[] = [
  {
    id: 'studispot',
    name: 'Studispot',
    tagline: 'Rank study spots head-to-head. Elo-style scores surface the best place to focus.',
    meta: 'React Native · Expo',
    demo: 'https://demo.sohan.website',
    icon: (
      <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden>
        <path d="M15 27s9-8.2 9-15A9 9 0 0 0 6 12c0 6.8 9 15 9 15Z" fill="#fff" />
        <path
          d="M10.5 11.2c1.6-.9 3.1-.9 4.5 0 1.4-.9 2.9-.9 4.5 0v5.6c-1.6-.9-3.1-.9-4.5 0-1.4-.9-2.9-.9-4.5 0v-5.6Z"
          fill="#1877ae"
        />
        <path d="M15 11.2v5.6" stroke="#fff" strokeWidth="1" />
      </svg>
    ),
  },
  {
    id: 'projector',
    name: 'Projector wall',
    tagline: 'Projection-map my room: drag, warp and pin live widgets onto real objects on the wall.',
    meta: 'Next.js · Cloudflare',
    demo: '/projector/demo',
    icon: (
      <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden>
        {/* projector body + lens, throwing a warped quad of light */}
        <path d="M14 9.5 27 6v18l-13-3.5z" fill="#fff" opacity=".35" />
        <rect x="3" y="10" width="13" height="10" rx="2.5" fill="#fff" />
        <circle cx="12" cy="15" r="2.6" fill="#1877ae" />
        <circle cx="6.5" cy="13" r="1" fill="#1877ae" />
      </svg>
    ),
  },
  {
    id: 'phone-deck',
    name: 'Phone Deck',
    tagline: 'An old Android 5 phone turned into a Stream Deck for my PC, over Wi-Fi with no app install.',
    meta: 'Python · WebSockets',
    demo: '/deck/demo',
    icon: (
      <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden>
        {/* a 3x3 grid of deck buttons */}
        {[0, 1, 2].flatMap((r) =>
          [0, 1, 2].map((c) => (
            <rect key={`${r}${c}`} x={5 + c * 7} y={5 + r * 7} width="6" height="6" rx="1.6" fill="#fff" opacity={r === 1 && c === 1 ? 1 : 0.75} />
          ))
        )}
      </svg>
    ),
  },
];
