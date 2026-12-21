import Link from 'next/link';

import { ThemeToggle } from '@/components/ThemeToggle';

const REPO = 'https://github.com/sohangottipati/phone-steering-wheel';
const SETUP = `${REPO}/releases/latest/download/PhoneSteeringWheelSetup.exe`;

const card = 'rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6';
const h2 = 'mb-4 font-serif text-[clamp(24px,2.6vw,32px)] font-semibold leading-[1.1] tracking-[-0.01em] text-[var(--ink)]';
const eyebrow = 'mb-2 text-[13px] font-bold tracking-[0.02em] text-[var(--accent)]';
const list = 'list-decimal space-y-2.5 pl-5 text-[15px] leading-relaxed text-[var(--sub)] marker:font-bold marker:text-[var(--ink)]';
const b = 'font-semibold text-[var(--ink)]';
const code = 'rounded bg-[var(--bg)] px-1.5 py-0.5 text-[13px] text-[var(--ink)]';

function Code({ children }: { children: React.ReactNode }) {
  return <code className={code}>{children}</code>;
}

/** Download + setup instructions. Mirrors the README in the phone-steering-wheel repo. */
export default function WheelDownloadPage() {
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
          <p className={eyebrow}>Download</p>
          <h1 className="mb-4 font-serif text-[clamp(36px,5.5vw,60px)] font-semibold leading-[1.03] tracking-[-0.02em] text-[var(--ink)]">
            Phone Steering Wheel for Windows
          </h1>
          <p className="mb-8 max-w-[640px] text-[17px] leading-relaxed text-[var(--sub)]">
            Tilt an old phone to steer in PC racing games, over Wi-Fi. Your PC sees a virtual Xbox controller. Nothing to install on the
            phone: it opens a page the PC serves. Built for LG phones stuck on Android 5.1.1, so almost any phone works.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={SETUP}
              className="inline-flex items-center gap-2.5 rounded-full bg-[var(--accent)] px-6 py-3.5 text-[15px] font-bold text-[#04141a] transition-transform duration-150 ease-out hover:opacity-90 active:scale-[0.97]">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
              </svg>
              Download for Windows
            </a>
            <a
              href={REPO}
              target="_blank"
              rel="noopener"
              className="rounded-full border border-[var(--border)] bg-[var(--card)] px-5 py-3 text-[15px] font-semibold text-[var(--ink)] transition-[transform,border-color] duration-150 ease-out hover:border-[var(--accent)] active:scale-[0.97]">
              Source on GitHub
            </a>
          </div>
          <p className="mt-3 text-[13px] text-[var(--sub)]">
            Windows 10 or 11 · installer, no admin rights needed · updates itself · <a className="underline" href={`${REPO}/releases`}>all versions</a>
          </p>
        </header>

        <div className="grid gap-5 md:grid-cols-2">
          <section className={card}>
            <p className={eyebrow}>Step 1</p>
            <h2 className={h2}>Set up the PC</h2>
            <ol className={list}>
              <li>
                Run <Code>PhoneSteeringWheelSetup.exe</Code>. It installs for your user, adds Phone Steering Wheel to the Start menu and
                opens it. It updates itself after that.
              </li>
              <li>
                <span className={b}>&ldquo;Windows protected your PC&rdquo;?</span> Click <span className={b}>More info</span>, then{' '}
                <span className={b}>Run anyway</span>. The installer isn&rsquo;t code-signed yet, so SmartScreen warns about it.
              </li>
              <li>
                Leave <span className={b}>Install the controller driver</span> ticked. That&rsquo;s the free <span className={b}>ViGEmBus</span>{' '}
                driver that makes the virtual Xbox controller; Windows asks for permission once.
              </li>
              <li>
                When <span className={b}>Windows Firewall</span> asks, allow it on <span className={b}>Private networks</span>.
              </li>
              <li>
                The window shows a <span className={b}>QR code</span> and an address like <Code>https://192.168.1.20:8765</Code>. Keep it open
                (or minimized) while you play.
              </li>
            </ol>
          </section>

          <section className={card}>
            <p className={eyebrow}>Step 2</p>
            <h2 className={h2}>Set up the phone</h2>
            <ol className={list}>
              <li>Connect it to the same Wi-Fi as the PC.</li>
              <li>
                Scan the QR code with its camera, or type the address from the PC window into its browser. Firefox is the best pick on old
                Android phones; the stock browser works too.
              </li>
              <li>
                The first time, accept the <span className={b}>certificate warning</span> (<span className={b}>Advanced → Proceed</span>).
                Browsers only share motion-sensor data with secure pages, so the PC makes its own certificate.
              </li>
              <li>
                Hold the phone sideways like a wheel and tap <span className={b}>Start</span>. Tap <span className={b}>Center</span> any time
                to re-zero.
              </li>
            </ol>
          </section>
        </div>

        <section className={`${card} mt-5`}>
          <p className={eyebrow}>Step 3</p>
          <h2 className={h2}>Drive</h2>
          <p className="mb-4 text-[15px] leading-relaxed text-[var(--sub)]">
            Tilt to steer, and hold the big <span className={b}>Brake</span> and <span className={b}>Gas</span> pedals on either side of the
            screen. In the game, pick the Xbox controller as your input. The window&rsquo;s <span className={b}>Live</span> preview shows the
            wheel turning as you tilt, so you can check it works first. Pick a mode in the window with one click:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px] text-[var(--sub)]">
              <thead className="text-[var(--ink)]">
                <tr className="border-b border-[var(--border)]">
                  <th className="py-2 pr-4">Phone</th>
                  <th className="py-2 pr-4">Xbox controller</th>
                  <th className="py-2">Keyboard</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Tilt', 'left stick left/right', 'A / D, tapped faster the further you tilt'],
                  ['Gas / Brake', 'right / left trigger', 'W / S'],
                  ['A B X Y', 'A B X Y', 'Space, E, Q, R'],
                  ['LB RB', 'LB RB', 'Z, X'],
                  ['START BACK', 'Start, Back', 'Esc, Tab'],
                ].map(([phone, pad, keys]) => (
                  <tr key={phone} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-2 pr-4 font-semibold text-[var(--ink)]">{phone}</td>
                    <td className="py-2 pr-4">{pad}</td>
                    <td className="py-2">{keys}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[15px] leading-relaxed text-[var(--sub)]">
            Tap <span className={b}>Settings</span> on the phone to change the steering range, dead zone and smoothing, invert steering, or
            make tilting forward and back move the stick up and down. The phone remembers them.
          </p>
        </section>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <section className={card}>
            <p className={eyebrow}>Updates</p>
            <h2 className={h2}>No re-downloading</h2>
            <p className="text-[15px] leading-relaxed text-[var(--sub)]">
              Every time it starts, the app checks GitHub for a newer version. If there is one, it shows what changed and asks{' '}
              <span className={b}>Update now?</span> Say yes and it downloads the update, checks it against GitHub&rsquo;s SHA-256, replaces
              itself and restarts. If GitHub can&rsquo;t be reached, it just starts as normal.
            </p>
          </section>

          <section className={card}>
            <p className={eyebrow}>Safety</p>
            <h2 className={h2}>Built to fail safe</h2>
            <p className="text-[15px] leading-relaxed text-[var(--sub)]">
              If the phone disconnects, or goes quiet for half a second (say the screen locks), the controller snaps back to neutral, so you
              don&rsquo;t end up stuck on full throttle. The PC checks every message the phone sends and ignores anything out of range.
            </p>
          </section>
        </div>

        <section className="mt-14">
          <p className={eyebrow}>Troubleshooting</p>
          <h2 className={h2}>If something&rsquo;s off</h2>
          <dl className="space-y-4 text-[15px] leading-relaxed text-[var(--sub)]">
            {[
              [
                'The phone can’t connect.',
                'Check that both are on the same Wi-Fi, the firewall allowed the app on Private networks, your Wi-Fi is set to Private in Windows, and the PC window is still open. The address must start with https://.',
              ],
              [
                '“No motion data yet.”',
                'Make sure the address starts with https:// and you accepted the certificate. Some browsers also need motion access turned on in site settings.',
              ],
              ['Steering is backwards or twitchy.', 'Open Settings on the phone: Invert, Steering range, Dead zone and Smoothing.'],
              [
                '“Controller driver needed.”',
                'Click Install driver in the window, or restart your PC if you just installed it. Keyboard mode works without it.',
              ],
              ['It worked yesterday, not today.', 'Your router may have given the PC a new address. Scan the new QR code in the window.'],
              [
                'Antivirus flags it.',
                'It shouldn’t: every build is scanned with Microsoft Defender, and its launcher is compiled from source. If it does, report a false positive at microsoft.com/wdsi/filesubmission, or run it from source (see GitHub).',
              ],
            ].map(([q, a]) => (
              <div key={q}>
                <dt className={b}>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <p className="mt-14 text-[14px] text-[var(--sub)]">
          Phone Steering Wheel is meant for your home network: don&rsquo;t forward its port to the internet, since anyone who can reach it can
          press keys or move the controller on your PC.
        </p>
      </div>
    </main>
  );
}
