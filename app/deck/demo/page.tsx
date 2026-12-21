import Link from 'next/link';

import { DeckDemo } from '@/components/deck/DeckDemo';
import { ThemeToggle } from '@/components/ThemeToggle';

const REPO = 'https://github.com/sohangottipati/phone-deck';

const STACK = ['Python', 'aiohttp', 'WebSockets', 'pynput', 'vgamepad / ViGEmBus', 'cryptography', 'tkinter', 'PyInstaller', 'Vanilla JS (ES5)', 'DeviceMotion API'];

const HIGHLIGHTS: [string, string][] = [
  ['Plain ES5 for a 2015 browser', 'No let, arrow functions or modules, prefixed CSS, and layout done in JS with absolute positioning so the buttons always fill the whole screen, portrait or landscape.'],
  ['WebSocket, not HTTP requests', 'One open socket per phone keeps presses well under a frame of latency and lets the PC push updates back.'],
  ['The server owns every action', 'The phone only gets labels, colors and icon names, and sends {"press": [page, button]}. It can never ask the PC to run something that isn’t already in deck.json.'],
  ['Live-reloading config', 'The server watches deck.json. Save it and every connected phone re-renders a second later.'],
  ['Secret link', 'Every request needs a random key in the URL, or it gets a 403. Other devices on the Wi-Fi can’t press anything.'],
  ['Fullscreen first', 'The deck opens on a big “tap to go fullscreen” splash, because browsers only allow fullscreen after a tap. Then the grid animates in.'],
  ['A real app on the PC', 'A small window (tkinter) runs the server on a background thread, shows the address and key, logs presses, and can add itself to Windows startup. PyInstaller and an Inno Setup installer turn it into a normal Windows app that updates itself.'],
  ['Feel it, don’t look at it', 'One short tap when an action works, a rough double buzz when it fails, so you never have to glance down to know.'],
  ['“Claude Code is done” buzz', 'A Claude Code hook posts to the deck when a task finishes or needs an answer. The phone buzzes and shows a banner, so I can walk away while it works.'],
  ['A Stats tab for the PC', 'CPU and GPU load and temperature, RAM, VRAM, disk and network, with live graphs. psutil and nvidia-smi read most of it; CPU temps on Windows come from LibreHardwareMonitor. The PC only measures while a phone is looking.'],
  ['Self-signed HTTPS for sensors', 'The tilt controller needs motion sensor data, which browsers only give to secure pages, so it makes its own certificate on first run.'],
];

const card = 'rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6';
const h2 = 'mb-5 font-serif text-[clamp(26px,3vw,36px)] font-semibold leading-[1.1] tracking-[-0.01em] text-[var(--ink)]';
const eyebrow = 'mb-2 text-[13px] font-bold tracking-[0.02em] text-[var(--accent)]';

export default function DeckDemoPage() {
  return (
    <main className="min-h-screen bg-[var(--bg)]">
      <div className="mx-auto max-w-[1100px] px-6 pb-24 pt-8 md:px-10">
        <nav className="mb-14 flex items-center justify-between">
          <Link href="/" className="text-[15px] font-semibold text-[var(--sub)] transition-colors hover:text-[var(--ink)]">
            ← sohan
          </Link>
          <ThemeToggle />
        </nav>

        {/* hero */}
        <header className="mb-12 max-w-[720px]">
          <p className={eyebrow}>Phone Deck · Python + vanilla JS</p>
          <h1 className="mb-5 font-serif text-[clamp(38px,6vw,68px)] font-semibold leading-[1.02] tracking-[-0.02em] text-[var(--ink)]">
            Old phone, new tricks.
          </h1>
          <p className="text-[17px] leading-relaxed text-[var(--sub)]">
            Two LG phones stuck on Android 5.1.1 were headed for e-waste. Now one is a Stream Deck for my PC and the other is a tilt
            steering wheel. Nothing is installed on the phones: the PC serves a web page, and the phone&rsquo;s browser does the rest.
          </p>
        </header>

        {/* interactive demo */}
        <section className="mb-24" aria-label="Interactive demo">
          <DeckDemo />
        </section>

        {/* what it does */}
        <section className="mb-24">
          <p className={eyebrow}>What it does</p>
          <h2 className={h2}>Two projects, one idea.</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div className={card}>
              <h3 className="mb-2 text-xl font-bold text-[var(--ink)]">Phone Deck</h3>
              <p className="text-[15px] leading-relaxed text-[var(--sub)]">
                Big, tappable buttons that trigger hotkeys, media keys, apps, commands or typed text on the PC. Buttons live in a JSON file
                that updates the phone live. Several phones can connect at once.
              </p>
            </div>
            <div className={card}>
              <h3 className="mb-2 text-xl font-bold text-[var(--ink)]">Tilt Controller</h3>
              <p className="text-[15px] leading-relaxed text-[var(--sub)]">
                The phone&rsquo;s accelerometer becomes a steering wheel. The PC sees a virtual Xbox 360 controller, with dead zone,
                smoothing and steering range tuned on the phone, about 60 updates a second.
              </p>
            </div>
          </div>
        </section>

        {/* architecture */}
        <section className="mb-24">
          <p className={eyebrow}>How it works</p>
          <h2 className={h2}>The browser is the one thing that still works.</h2>
          <div className="grid items-stretch gap-4 md:grid-cols-[1fr_auto_1.3fr]" style={{ textTransform: 'none' }}>
            <div className={`${card} flex flex-col justify-center`}>
              <div className="mb-1 text-xs font-bold uppercase tracking-wider text-[var(--sub)]">Phone (browser)</div>
              <div className="text-lg font-bold text-[var(--ink)]">HTML + ES5 page</div>
              <ul className="mt-3 space-y-1 text-sm text-[var(--sub)]">
                <li>served by the PC</li>
                <li>touch + motion sensors</li>
                <li>no app install</li>
              </ul>
            </div>
            <div className="flex flex-row items-center justify-center gap-3 py-2 text-[var(--accent)] md:flex-col">
              <span className="text-sm font-bold">WebSocket</span>
              <span className="text-2xl leading-none md:rotate-0 rotate-90">⇄</span>
              <span className="text-xs text-[var(--sub)]">Wi-Fi / LAN</span>
            </div>
            <div className={card}>
              <div className="mb-1 text-xs font-bold uppercase tracking-wider text-[var(--sub)]">PC (Python, aiohttp)</div>
              <div className="mb-3 text-lg font-bold text-[var(--ink)]">One server, one port</div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border)] p-3">
                  <div className="font-bold text-[var(--ink)]">Phone Deck</div>
                  <div className="text-sm text-[var(--sub)]">pynput: keys, media, apps</div>
                </div>
                <div className="rounded-xl border border-[var(--border)] p-3">
                  <div className="font-bold text-[var(--ink)]">Tilt</div>
                  <div className="text-sm text-[var(--sub)]">vgamepad: virtual Xbox pad</div>
                </div>
              </div>
              <div className="mt-3 text-sm text-[var(--sub)]">
                <code className="text-[var(--ink)]">GET /</code> serves the page, <code className="text-[var(--ink)]">/ws</code> carries
                presses and live updates.
              </div>
            </div>
          </div>
        </section>

        {/* highlights */}
        <section className="mb-24">
          <p className={eyebrow}>Technical highlights</p>
          <h2 className={h2}>Small decisions that made it work.</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {HIGHLIGHTS.map(([t, b]) => (
              <div key={t} className={card}>
                <h3 className="mb-2 text-[17px] font-bold text-[var(--ink)]">{t}</h3>
                <p className="text-[15px] leading-relaxed text-[var(--sub)]">{b}</p>
              </div>
            ))}
          </div>
        </section>

        {/* challenges */}
        <section className="mb-24 max-w-[760px]">
          <p className={eyebrow}>Challenges and fixes</p>
          <h2 className={h2}>The bug was two Pythons.</h2>
          <ol className="space-y-5 text-[15px] leading-relaxed text-[var(--sub)]">
            <li>
              <b className="text-[var(--ink)]">&ldquo;Missing pynput&rdquo; right after installing it.</b> Windows had both the python.org and
              Microsoft Store Pythons. <code>pip</code> installed into one, <code>python</code> ran the other. The fix is{' '}
              <code>python -m pip install</code>, and the app now installs what&rsquo;s missing into the Python that&rsquo;s actually running.
            </li>
            <li>
              <b className="text-[var(--ink)]">The phone just timed out.</b> The server had already crashed from the missing package, after
              printing the link. Now it checks dependencies before it shows a link at all, so it fails loudly instead of silently.
            </li>
            <li>
              <b className="text-[var(--ink)]">Running it meant opening a terminal.</b> It&rsquo;s now a window app you double-click, with
              &ldquo;start with Windows&rdquo; and a desktop shortcut, and an installer built by GitHub Actions.
            </li>
            <li>
              <b className="text-[var(--ink)]">The deck can&rsquo;t live on this website.</b> An https page isn&rsquo;t allowed to open a plain
              ws:// connection to a PC on the local network. So <code>sohan.website/deck</code> is a launcher: it remembers the PC&rsquo;s
              address and key, then jumps to the page the PC serves.
            </li>
          </ol>
        </section>

        {/* stack + run it */}
        <section className="grid gap-5 md:grid-cols-2">
          <div className={card}>
            <h3 className="mb-4 text-[17px] font-bold text-[var(--ink)]">Tech stack</h3>
            <div className="flex flex-wrap gap-2">
              {STACK.map((t) => (
                <span key={t} className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-semibold text-[var(--sub)]">
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className={card}>
            <h3 className="mb-3 text-[17px] font-bold text-[var(--ink)]">Run it yourself</h3>
            <ol className="mb-5 list-decimal space-y-1 pl-5 text-[15px] text-[var(--sub)]">
              <li>Download PhoneDeckSetup.exe and run it.</li>
              <li>On the phone, open sohan.website/deck and enter the address and key from the window.</li>
              <li>Tap to go fullscreen.</li>
            </ol>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/deck/download"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[#04141a] transition-transform duration-150 ease-out hover:opacity-90 active:scale-[0.97]">
                Download for Windows →
              </Link>
              <a
                href={REPO}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-bold text-[var(--ink)] transition-[transform,border-color] duration-150 ease-out hover:border-[var(--accent)] active:scale-[0.97]">
                View on GitHub
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
