import fs from 'node:fs';
import path from 'node:path';

import Link from 'next/link';

import { ThemeToggle } from '@/components/ThemeToggle';

/**
 * /pages: a directory of every page on the site.
 *
 * The list of pages is found automatically at build time (every app/**\/page.tsx
 * and every public/**\/*.html), so a new page always shows up here. Give it a
 * title and description by adding it to GROUPS below; until then it's listed
 * under "Other pages" with just its address.
 */

type Entry = {
  href: string;
  title: string;
  note: string;
  tag?: string;
};

type Group = {
  name: string;
  blurb: string;
  entries: Entry[];
  repo?: string;
};

const GROUPS: Group[] = [
  {
    name: 'Site',
    blurb: 'The portfolio itself.',
    entries: [{ href: '/', title: 'Home', note: 'The portfolio, with the scroll-driven 3D phone that lists my projects.' }],
    repo: 'https://github.com/sohangottipati/usohan.github.io',
  },
  {
    name: 'Phone Deck',
    blurb: 'An old Android phone turned into a Stream Deck for my PC.',
    entries: [
      { href: '/deck/demo', title: 'Case study + demo', note: 'How it works, with an interactive deck you can press.' },
      { href: '/deck/download', title: 'Download', note: 'The Windows installer and setup steps.' },
      { href: '/deck/', title: 'Phone launcher', note: 'What the phone opens: enter the PC address and key, then it loads the deck.', tag: 'for the phone' },
      { href: '/deck/app.html', title: 'Deck page (demo copy)', note: 'Copy of the repo’s deck_page.html that the demo embeds.', tag: 'internal' },
    ],
    repo: 'https://github.com/sohangottipati/phone-deck',
  },
  {
    name: 'Phone Steering Wheel',
    blurb: 'Tilt an old phone to steer in PC racing games.',
    entries: [{ href: '/wheel/download', title: 'Download', note: 'The self-updating Windows app and setup steps.' }],
    repo: 'https://github.com/sohangottipati/phone-steering-wheel',
  },
  {
    name: 'Projector wall',
    blurb: 'Projection-mapping live widgets onto my room’s wall.',
    entries: [
      { href: '/projector/demo', title: 'Editor demo', note: 'Login-free copy of the editor with a sample scene. Saves to your browser only.' },
      { href: '/projector/edit', title: 'Editor', note: 'The real editor for my wall.', tag: 'login' },
      { href: '/projector/display/', title: 'Display', note: 'What the projector shows. Open the link the editor generates.', tag: 'for the projector' },
      { href: '/projector/privacy', title: 'Privacy policy', note: 'Privacy policy for Projector Wall.' },
    ],
  },
];

const ROOT = process.cwd();

/** Every route the static export will have, found from the source tree. */
function findRoutes(): string[] {
  const routes = new Set<string>();

  const walkApp = (dir: string, segments: string[]) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.isFile() && /^page\.(tsx|ts|jsx|js|mdx)$/.test(ent.name)) {
        routes.add('/' + segments.join('/'));
      }
      if (!ent.isDirectory()) continue;
      const name = ent.name;
      // private folders, dynamic segments and parallel routes aren't plain addresses
      if (name.startsWith('_') || name.startsWith('[') || name.startsWith('@')) continue;
      // route groups like (marketing) don't appear in the URL
      walkApp(path.join(dir, name), /^\(.*\)$/.test(name) ? segments : [...segments, name]);
    }
  };

  const walkPublic = (dir: string, segments: string[]) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.isDirectory()) walkPublic(path.join(dir, ent.name), [...segments, ent.name]);
      else if (ent.name === 'index.html') routes.add('/' + segments.map((s) => s + '/').join(''));
      else if (ent.name.endsWith('.html')) routes.add('/' + [...segments, ent.name].join('/'));
    }
  };

  walkApp(path.join(ROOT, 'app'), []);
  walkPublic(path.join(ROOT, 'public'), []);
  routes.delete('/pages');
  return [...routes].sort();
}

const card = 'rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6';
const h2 = 'font-serif text-[clamp(24px,2.6vw,32px)] font-semibold leading-[1.1] tracking-[-0.01em] text-[var(--ink)]';
const eyebrow = 'mb-2 text-[13px] font-bold tracking-[0.02em] text-[var(--accent)]';

function PageLink({ entry }: { entry: Entry }) {
  // Pages under public/ are plain HTML files, not Next routes.
  const isStatic = (entry.href !== '/' && entry.href.endsWith('/')) || entry.href.endsWith('.html');
  const className =
    'group -mx-3 block rounded-xl px-3 py-3 transition-colors duration-150 hover:bg-[var(--bg)] focus-visible:bg-[var(--bg)]';
  const inner = (
    <>
      <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-[16px] font-semibold text-[var(--ink)] group-hover:text-[var(--accent)]">{entry.title}</span>
        {entry.title !== entry.href && <code className="text-[13px] text-[var(--sub)]">{entry.href}</code>}
        {entry.tag && (
          <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px] font-semibold text-[var(--sub)]">{entry.tag}</span>
        )}
      </span>
      {entry.note && <span className="mt-1 block text-[14px] leading-relaxed text-[var(--sub)]">{entry.note}</span>}
    </>
  );
  return isStatic ? (
    <a href={entry.href} className={className}>
      {inner}
    </a>
  ) : (
    <Link href={entry.href} className={className}>
      {inner}
    </Link>
  );
}

export default function AllPagesPage() {
  const routes = findRoutes();
  const known = new Set(GROUPS.flatMap((g) => g.entries.map((e) => e.href)));
  const others = routes.filter((r) => !known.has(r));
  // Listed above but no longer in the source tree: hide rather than link to a 404.
  const live = new Set(routes);
  const groups = GROUPS.map((g) => ({ ...g, entries: g.entries.filter((e) => live.has(e.href)) })).filter((g) => g.entries.length);
  const total = groups.reduce((n, g) => n + g.entries.length, 0) + others.length;

  return (
    <main className="min-h-screen bg-[var(--bg)]">
      <div className="mx-auto max-w-[860px] px-6 pb-24 pt-8 md:px-10" style={{ textTransform: 'none' }}>
        <nav className="mb-14 flex items-center justify-between">
          <Link href="/" className="text-[15px] font-semibold text-[var(--sub)] transition-colors hover:text-[var(--ink)]">
            ← Home
          </Link>
          <ThemeToggle />
        </nav>

        <header className="mb-12">
          <p className={eyebrow}>Directory</p>
          <h1 className="mb-4 font-serif text-[clamp(36px,5.5vw,60px)] font-semibold leading-[1.03] tracking-[-0.02em] text-[var(--ink)]">
            All pages
          </h1>
          <p className="max-w-[640px] text-[17px] leading-relaxed text-[var(--sub)]">
            Every page on this site in one place: {total} in all, grouped by project. New pages appear here automatically.
          </p>
        </header>

        <div className="space-y-5">
          {groups.map((g) => (
            <section key={g.name} className={card}>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className={h2}>{g.name}</h2>
                {g.repo && (
                  <a href={g.repo} target="_blank" rel="noopener" className="text-[14px] font-semibold text-[var(--sub)] underline hover:text-[var(--ink)]">
                    GitHub repo
                  </a>
                )}
              </div>
              <p className="mb-2 text-[15px] text-[var(--sub)]">{g.blurb}</p>
              <div>
                {g.entries.map((e) => (
                  <PageLink key={e.href} entry={e} />
                ))}
              </div>
            </section>
          ))}

          {others.length > 0 && (
            <section className={card}>
              <h2 className={`${h2} mb-3`}>Other pages</h2>
              <p className="mb-2 text-[15px] text-[var(--sub)]">Found on the site but not described yet (add them to app/pages/page.tsx).</p>
              {others.map((href) => (
                <PageLink key={href} entry={{ href, title: href, note: '' }} />
              ))}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
