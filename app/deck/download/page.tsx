import Link from 'next/link';

import { ThemeToggle } from '@/components/ThemeToggle';

const REPO = 'https://github.com/sohangottipati/phone-deck';
const EXE = `${REPO}/releases/latest/download/PhoneDeckSetup.exe`;

const card = 'rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6';
const h2 = 'mb-4 font-serif text-[clamp(24px,2.6vw,32px)] font-semibold leading-[1.1] tracking-[-0.01em] text-[var(--ink)]';
const eyebrow = 'mb-2 text-[13px] font-bold tracking-[0.02em] text-[var(--accent)]';
const list = 'list-decimal space-y-2.5 pl-5 text-[15px] leading-relaxed text-[var(--sub)] marker:font-bold marker:text-[var(--ink)]';
const b = 'font-semibold text-[var(--ink)]';
const code = 'rounded bg-[var(--bg)] px-1.5 py-0.5 text-[13px] text-[var(--ink)]';

function Code({ children }: { children: React.ReactNode }) {
  return <code className={code}>{children}</code>;
}

/** Download + setup instructions. Mirrors the README in the phone-deck repo. */
export default function DeckDownloadPage() {
  return (
    <main className="min-h-screen bg-[var(--bg)]">
      <div className="mx-auto max-w-[860px] px-6 pb-24 pt-8 md:px-10" style={{ textTransform: 'none' }}>
        <nav className="mb-14 flex items-center justify-between">
          <Link href="/deck/demo" className="text-[15px] font-semibold text-[var(--sub)] transition-colors hover:text-[var(--ink)]">
            ← Phone Deck
          </Link>
          <ThemeToggle />
        </nav>

        <header className="mb-12">
          <p className={eyebrow}>Download</p>
          <h1 className="mb-4 font-serif text-[clamp(36px,5.5vw,60px)] font-semibold leading-[1.03] tracking-[-0.02em] text-[var(--ink)]">
            Phone Deck for Windows
          </h1>
          <p className="mb-8 max-w-[640px] text-[17px] leading-relaxed text-[var(--sub)]">
            Turn an old Android phone into a Stream Deck for your PC, over Wi-Fi. Nothing to install on the phone: it opens a page the PC
            serves. Built for an LG-H345 on Android 5.1.1, so almost any phone works.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={EXE}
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
            Windows 10 or 11 · installer, no admin rights needed · <a className="underline" href={`${REPO}/releases`}>all versions</a>
          </p>
        </header>

        <div className="grid gap-5 md:grid-cols-2">
          <section className={card}>
            <p className={eyebrow}>Step 1</p>
            <h2 className={h2}>Set up the PC</h2>
            <ol className={list}>
              <li>
                Run <Code>PhoneDeckSetup.exe</Code>. It installs for your user, adds Phone Deck to the Start menu and opens it. It updates itself after that.
              </li>
              <li>
                <span className={b}>&ldquo;Windows protected your PC&rdquo;?</span> Click <span className={b}>More info</span>, then{' '}
                <span className={b}>Run anyway</span>. The installer isn&rsquo;t code-signed yet, so SmartScreen warns about it.
              </li>
              <li>
                When <span className={b}>Windows Firewall</span> asks, allow it on <span className={b}>Private networks</span>.
              </li>
              <li>
                The window shows your <span className={b}>PC address</span> and <span className={b}>key</span>. Keep it open or minimized.
              </li>
              <li>
                Optional: <span className={b}>Create desktop shortcut</span> and tick <span className={b}>Start when Windows starts</span>.
              </li>
            </ol>
          </section>

          <section className={card}>
            <p className={eyebrow}>Step 2</p>
            <h2 className={h2}>Set up the phone</h2>
            <ol className={list}>
              <li>Connect it to the same Wi-Fi as the PC.</li>
              <li>
                In its browser, open <span className={b}>sohan.website/deck</span> and enter the PC address and key. It remembers them and
                opens the deck by itself next time.
              </li>
              <li>Tap the big button to go fullscreen. Your buttons appear.</li>
              <li>Set the screen timeout to the longest option and keep the phone on a charger.</li>
            </ol>
          </section>
        </div>

        <section className={`${card} mt-5`}>
          <p className={eyebrow}>Step 3</p>
          <h2 className={h2}>Make it yours</h2>
          <p className="mb-4 text-[15px] leading-relaxed text-[var(--sub)]">
            Click <span className={b}>Edit buttons</span> in the window to open <Code>deck.json</Code>. Save it and the phone updates within a
            second. Each button has a label, a color, an optional icon and an action:
          </p>
          <pre className="mb-4 overflow-x-auto rounded-xl bg-[var(--bg)] p-4 text-[13px] leading-relaxed text-[var(--ink)]">
            {`{"label": "Mute Mic", "color": "#c0392b", "icon": "mic-off",
 "action": {"type": "hotkey", "keys": "ctrl+shift+m"}}`}
          </pre>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px] text-[var(--sub)]">
              <thead className="text-[var(--ink)]">
                <tr className="border-b border-[var(--border)]">
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Fields</th>
                  <th className="py-2">Example</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['hotkey', 'keys', 'ctrl+shift+m, win+d'],
                  ['media', 'key', 'play_pause, next, prev, vol_up, vol_down, mute'],
                  ['open', 'target', 'a website, file, folder or spotify:'],
                  ['run', 'cmd', 'calc'],
                  ['text', 'text', 'gg'],
                  ['multi', 'steps, delay', 'several actions in a row'],
                ].map(([t, f, e]) => (
                  <tr key={t} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-2 pr-4">
                      <Code>{t}</Code>
                    </td>
                    <td className="py-2 pr-4">{f}</td>
                    <td className="py-2">{e}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <section className={card}>
            <p className={eyebrow}>Extra</p>
            <h2 className={h2}>Buzz when Claude Code is done</h2>
            <ol className={list}>
              <li>
                In the window, click <span className={b}>Add to Claude Code</span>. It adds a <span className={b}>Stop</span> hook (done) and a{' '}
                <span className={b}>Notification</span> hook (needs you) to <Code>~/.claude/settings.json</Code>, and backs up the old file.
              </li>
              <li>Restart Claude Code.</li>
              <li>
                <span className={b}>Test buzz</span> checks the phone. When a task finishes, the phone buzzes and shows a banner.
              </li>
            </ol>
          </section>

          <section className={card}>
            <p className={eyebrow}>Extra</p>
            <h2 className={h2}>CPU temps on the Stats tab</h2>
            <p className="mb-3 text-[15px] leading-relaxed text-[var(--sub)]">
              CPU, RAM, disk, network and NVIDIA GPUs work out of the box. Windows doesn&rsquo;t give CPU temperature to normal programs, so:
            </p>
            <ol className={list}>
              <li>
                Install{' '}
                <a className="underline" href="https://github.com/LibreHardwareMonitor/LibreHardwareMonitor" target="_blank" rel="noopener">
                  LibreHardwareMonitor
                </a>{' '}
                and run it as administrator.
              </li>
              <li>
                Turn on <span className={b}>Options → Remote Web Server → Run</span>.
              </li>
              <li>
                Tick <span className={b}>Options → Run On Windows Startup</span>.
              </li>
            </ol>
          </section>
        </div>

        <section className="mt-14">
          <p className={eyebrow}>Troubleshooting</p>
          <h2 className={h2}>If something&rsquo;s off</h2>
          <dl className="space-y-4 text-[15px] leading-relaxed text-[var(--sub)]">
            {[
              [
                'The phone can’t connect.',
                'Check that both are on the same Wi-Fi, the firewall allowed Phone Deck on Private networks, your Wi-Fi is set to Private in Windows, and the window says Running.',
              ],
              ['“Wrong or missing key.”', 'Re-enter the key from the window on sohan.website/deck (tap Change PC or key).'],
              [
                'It worked yesterday, not today.',
                'Your router may have given the PC a new address. Enter the new one on sohan.website/deck, or reserve the PC’s address in your router.',
              ],
              ['“Port 8770 is already in use.”', 'Phone Deck is already running, maybe minimized or started with Windows.'],
              ['A button flashes red.', 'The phone shows the error. Usually a typo in deck.json, like an unknown key name.'],
              ['Antivirus flags it.', 'It shouldn’t: it’s a normal installer with a launcher compiled from source. If Defender does, report a false positive at microsoft.com/wdsi/filesubmission, or run it from source (see GitHub).'],
            ].map(([q, a]) => (
              <div key={q}>
                <dt className={b}>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <p className="mt-14 text-[14px] text-[var(--sub)]">
          Want to see it first? <Link className="underline" href="/deck/demo">Try the demo</Link>. Phone Deck is meant for your home network:
          don&rsquo;t forward its port to the internet, since its buttons can run commands on your PC.
        </p>
      </div>
    </main>
  );
}
