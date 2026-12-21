'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { DEMO_DECK, PUBLIC_DECK, type AppId, type DemoButton } from './demoDeck';
import s from './DeckDemo.module.css';

const TRACKS = [
  { title: 'Midnight Drive', artist: 'Neon Coast', hue: 280 },
  { title: 'Paper Planes', artist: 'Low Tide', hue: 200 },
  { title: 'Golden Hour', artist: 'Sunroom', hue: 30 },
  { title: 'Static Bloom', artist: 'Arcadia', hue: 140 },
];

const APPS: Record<AppId, { name: string; color: string; letter: string }> = {
  spotify: { name: 'Spotify', color: '#1db954', letter: 'S' },
  discord: { name: 'Discord', color: '#5865f2', letter: 'D' },
  youtube: { name: 'YouTube', color: '#e62117', letter: '▶' },
  calculator: { name: 'Calculator', color: '#6b7280', letter: '=' },
  taskmgr: { name: 'Task Manager', color: '#0ea5e9', letter: '≡' },
  claude: { name: 'Claude', color: '#d97757', letter: '✳' },
  downloads: { name: 'Downloads', color: '#eab308', letter: '⇣' },
};

type Toast = { id: number; label: string; action: string };

type PcState = {
  mic: boolean; // true = muted
  deaf: boolean;
  playing: boolean;
  track: number;
  volume: number;
  muted: boolean;
  windows: AppId[]; // last = focused
  locked: boolean;
  draft: string;
  sent: string[];
  clipboard: string;
};

const START: PcState = {
  mic: false,
  deaf: false,
  playing: true,
  track: 0,
  volume: 40,
  muted: false,
  windows: ['spotify'],
  locked: false,
  draft: '',
  sent: ['anyone up for ranked?', 'one more game'],
  clipboard: '',
};

function focus(windows: AppId[], app: AppId) {
  return [...windows.filter((w) => w !== app), app];
}

export function DeckDemo() {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [pc, setPc] = useState<PcState>(START);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hud, setHud] = useState(0); // timestamp of last volume change
  const [snap, setSnap] = useState(0);
  const [clock, setClock] = useState('');
  const toastId = useRef(0);

  useEffect(() => {
    const t = () => setClock(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
    t();
    const id = setInterval(t, 10000);
    return () => clearInterval(id);
  }, []);

  const apply = useCallback((b: DemoButton) => {
    const e = b.effect;
    setPc((p) => {
      switch (e.kind) {
        case 'mic':
          return { ...p, mic: !p.mic };
        case 'deafen':
          return { ...p, deaf: !p.deaf, mic: !p.deaf ? true : p.mic };
        case 'screenshot':
          return p;
        case 'media':
          if (e.key === 'play_pause') return { ...p, playing: !p.playing };
          if (e.key === 'next') return { ...p, track: (p.track + 1) % TRACKS.length, playing: true };
          if (e.key === 'prev') return { ...p, track: (p.track + TRACKS.length - 1) % TRACKS.length, playing: true };
          if (e.key === 'mute') return { ...p, muted: !p.muted };
          if (e.key === 'vol_up') return { ...p, muted: false, volume: Math.min(100, p.volume + 10) };
          return { ...p, volume: Math.max(0, p.volume - 10) };
        case 'app':
          return { ...p, windows: focus(p.windows, e.app) };
        case 'desktop':
          return { ...p, windows: [] };
        case 'lock':
          return { ...p, locked: true };
        case 'type':
          return { ...p, windows: focus(p.windows, 'discord'), draft: (p.draft ? p.draft + ' ' : '') + e.text };
        case 'copy':
          return { ...p, clipboard: p.draft || p.sent[p.sent.length - 1] };
        case 'paste':
          return p.clipboard ? { ...p, windows: focus(p.windows, 'discord'), draft: (p.draft ? p.draft + ' ' : '') + p.clipboard } : p;
      }
    });
    if (e.kind === 'media' && e.key.startsWith('vol')) setHud(Date.now());
    if (e.kind === 'media' && e.key === 'mute') setHud(Date.now());
    if (e.kind === 'screenshot') setSnap(Date.now());
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, label: b.label, action: b.action }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  // Pretend PC stats for the Stats tab, sent while the phone is showing it (like the real server).
  const [watching, setWatching] = useState(false);
  const sim = useRef({ cpu: 18, cput: 52, gpu: 35, gput: 58, ram: 41 });
  useEffect(() => {
    if (!watching) return;
    const tick = () => {
      const m = sim.current;
      const drift = (v: number, lo: number, hi: number, step: number) =>
        Math.max(lo, Math.min(hi, v + (Math.random() - 0.5) * step));
      m.cpu = drift(m.cpu, 4, 92, 16);
      m.cput = drift(m.cput * 0.8 + (40 + m.cpu * 0.45) * 0.2, 38, 88, 3);
      m.gpu = drift(m.gpu, 2, 99, 20);
      m.gput = drift(m.gput * 0.8 + (36 + m.gpu * 0.4) * 0.2, 34, 84, 3);
      m.ram = drift(m.ram, 30, 70, 2);
      frameRef.current?.contentWindow?.postMessage(
        {
          type: 'stats',
          stats: {
            cpu: { pct: Math.round(m.cpu), cores: 16, freq: 4.4, temp: m.cput, temp_src: 'Core (Tctl/Tdie)' },
            gpu: { name: 'RTX 3070', pct: Math.round(m.gpu), temp: m.gput, mem_used: 3.4, mem_total: 8, power: 60 + m.gpu * 1.6, fan: 30 + m.gpu * 0.4 },
            ram: { used: +((32 * m.ram) / 100).toFixed(1), total: 32, pct: Math.round(m.ram) },
            disk: { label: 'C:', used: 612, total: 931, pct: 66 },
            net: { down: Math.random() * 4e6, up: Math.random() * 3e5 },
            uptime: 3 * 3600 + 1240,
          },
        },
        '*'
      );
    };
    tick();
    const id = setInterval(tick, 1500);
    return () => clearInterval(id);
  }, [watching]);

  const sendDeck = useCallback(() => {
    frameRef.current?.contentWindow?.postMessage({ type: 'deck', deck: PUBLIC_DECK }, '*');
  }, []);

  // Talk to the phone page in the iframe, the same way the PC server talks to the real phone.
  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      const frame = frameRef.current;
      if (!frame || ev.source !== frame.contentWindow) return;
      const d = ev.data || {};
      if (d.type === 'ready') sendDeck();
      if (d.type === 'view') setWatching(d.view === 'stats');
      if (d.type === 'press' && Array.isArray(d.press)) {
        const [pi, bi] = d.press;
        const b = DEMO_DECK[pi]?.buttons[bi];
        if (!b) return;
        apply(b);
        setTimeout(() => frame.contentWindow?.postMessage({ type: 'result', ok: [pi, bi] }, '*'), 60);
      }
    };
    window.addEventListener('message', onMsg);
    sendDeck(); // in case the iframe loaded before this listener existed
    return () => window.removeEventListener('message', onMsg);
  }, [apply, sendDeck]);

  // Like the real Claude Code Stop hook: the PC tells the phone to buzz.
  const claudeDone = () => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, label: 'Claude Code finished', action: 'POST /notify (Stop hook)' }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
    frameRef.current?.contentWindow?.postMessage(
      { type: 'notify', notify: { kind: 'done', title: 'Claude Code is done', text: 'usohan.github.io' } },
      '*'
    );
  };

  const track = TRACKS[pc.track];
  const hudOn = Date.now() - hud < 1400;
  const snapOn = Date.now() - snap < 900;
  // re-render so the HUD / snip overlay disappear on time
  const [, force] = useState(0);
  useEffect(() => {
    if (!hud && !snap) return;
    const id = setTimeout(() => force((n) => n + 1), 1450);
    return () => clearTimeout(id);
  }, [hud, snap]);

  return (
    <div className={s.demo}>
      <div className={s.phoneCol}>
        <div className={s.phone}>
          <div className={s.speaker} />
          <iframe ref={frameRef} className={s.screen} src="/deck/app.html?demo=1" title="Phone Deck demo" onLoad={sendDeck} />
          <div className={s.lgBar}>
            <span>◁</span>
            <span>○</span>
            <span>□</span>
          </div>
        </div>
        <p className={s.phoneCap}>Tap the buttons ↑</p>
      </div>

      <div className={s.pcCol}>
        <div className={s.monitor}>
          <div className={s.desk}>
            {pc.windows.length === 0 && <div className={s.emptyDesk}>Desktop</div>}
            {pc.windows.map((w, i) => (
              <Window
                key={w}
                app={w}
                index={i}
                focused={i === pc.windows.length - 1}
                onClose={() => setPc((p) => ({ ...p, windows: p.windows.filter((x) => x !== w) }))}
                onFocus={() => setPc((p) => ({ ...p, windows: focus(p.windows, w) }))}>
                <AppBody app={w} pc={pc} track={track} />
              </Window>
            ))}

            <div className={`${s.hud} ${hudOn ? s.on : ''}`}>
              <span>{pc.muted ? '🔇' : '🔊'}</span>
              <div className={s.hudBar}>
                <i style={{ width: `${pc.muted ? 0 : pc.volume}%` }} />
              </div>
              <b>{pc.muted ? 'Muted' : pc.volume}</b>
            </div>

            <div className={s.toasts}>
              {toasts.map((t) => (
                <div key={t.id} className={s.toast}>
                  <b>{t.label}</b>
                  <code>{t.action}</code>
                </div>
              ))}
            </div>

            {snapOn && (
              <div className={s.snip}>
                <div className={s.snipBox} />
              </div>
            )}
          </div>

          <div className={s.taskbar}>
            <span className={s.start} />
            {pc.windows.map((w) => (
              <span key={w} className={s.tbApp} style={{ background: APPS[w].color }} title={APPS[w].name}>
                {APPS[w].letter}
              </span>
            ))}
            <span className={s.tbSpace} />
            {pc.playing && (
              <span className={s.tbNow}>
                ♪ {track.title}
              </span>
            )}
            <span className={`${s.tbIcon} ${pc.mic ? s.bad : ''}`} title="Microphone">
              {pc.mic ? 'mic off' : 'mic'}
            </span>
            {pc.deaf && <span className={`${s.tbIcon} ${s.bad}`}>deafened</span>}
            <span className={s.tbIcon}>{pc.muted ? 'muted' : `vol ${pc.volume}`}</span>
            <span className={s.tbClock}>{clock}</span>
          </div>

          {pc.locked && (
            <button className={s.lock} onClick={() => setPc((p) => ({ ...p, locked: false }))}>
              <div className={s.lockTime}>{clock}</div>
              <div>Locked from the phone</div>
              <small>Click to unlock</small>
            </button>
          )}
        </div>
        <div className={s.stand} />
        <p className={s.pcCap}>A pretend PC: on the real one these are actual key presses and app launches.</p>
        <button className={s.claudeBtn} onClick={claudeDone}>
          ✳ Simulate Claude Code finishing a task
        </button>
      </div>
    </div>
  );
}

function Window({
  app,
  index,
  focused,
  onClose,
  onFocus,
  children,
}: {
  app: AppId;
  index: number;
  focused: boolean;
  onClose: () => void;
  onFocus: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${s.win} ${focused ? s.focused : ''}`}
      style={{ left: `${6 + (index % 5) * 5}%`, top: `${6 + (index % 5) * 6}%`, zIndex: 10 + index }}
      onMouseDown={onFocus}>
      <div className={s.winBar}>
        <span className={s.winDot} style={{ background: APPS[app].color }} />
        {APPS[app].name}
        <button className={s.winX} onClick={onClose} aria-label={`Close ${APPS[app].name}`}>
          ×
        </button>
      </div>
      <div className={s.winBody}>{children}</div>
    </div>
  );
}

function AppBody({ app, pc, track }: { app: AppId; pc: PcState; track: (typeof TRACKS)[number] }) {
  switch (app) {
    case 'spotify':
      return (
        <div className={s.spotify}>
          <div className={s.art} style={{ background: `linear-gradient(135deg, hsl(${track.hue} 70% 55%), hsl(${track.hue + 40} 70% 30%))` }} />
          <div>
            <div className={s.trackT}>{track.title}</div>
            <div className={s.trackA}>{track.artist}</div>
            <div className={s.progress}>
              <i className={pc.playing ? s.playingBar : ''} key={pc.track} />
            </div>
            <div className={s.trackA}>{pc.playing ? '▶ Playing' : '❚❚ Paused'}</div>
          </div>
        </div>
      );
    case 'discord':
      return (
        <div className={s.discord}>
          <div className={s.chan}># gaming</div>
          {pc.sent.map((m, i) => (
            <div key={i} className={s.msg}>
              <b>friend</b> {m}
            </div>
          ))}
          <div className={s.input}>
            {pc.draft || <span className={s.ph}>Message #gaming</span>}
            <span className={s.caret} />
          </div>
          <div className={s.voice}>
            voice: {pc.deaf ? 'deafened' : pc.mic ? 'mic muted' : 'talking'}
          </div>
        </div>
      );
    case 'youtube':
      return (
        <div className={s.yt}>
          <div className={s.ytVid}>▶</div>
          <div className={s.ytT}>how to turn old phones into stream decks</div>
        </div>
      );
    case 'calculator':
      return (
        <div className={s.calc}>
          <div className={s.calcOut}>1337</div>
          <div className={s.calcKeys}>
            {'789÷456×123−0.=+'.split('').map((k, i) => (
              <span key={i}>{k}</span>
            ))}
          </div>
        </div>
      );
    case 'taskmgr':
      return (
        <div className={s.tm}>
          {[
            ['python (Phone Deck)', 2],
            ['Spotify', 4],
            ['Discord', 6],
            ['Browser', 11],
          ].map(([n, c]) => (
            <div key={n as string} className={s.tmRow}>
              <span>{n}</span>
              <span>{c}% CPU</span>
            </div>
          ))}
        </div>
      );
    case 'claude':
      return (
        <div className={s.claude}>
          <div className={s.claudeHi}>✳ How can I help you today?</div>
          <div className={s.claudeBox}>Reply to Claude…</div>
        </div>
      );
    case 'downloads':
      return (
        <div className={s.files}>
          {['phone_deck.py', 'deck_page.html', 'deck.json', 'PhoneDeck.exe'].map((f) => (
            <div key={f}>📄 {f}</div>
          ))}
        </div>
      );
  }
}
