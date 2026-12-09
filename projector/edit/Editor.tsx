'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiBase, WallSocket } from '../shared/client';
import { api } from './api';
import { resetDemo, startDemo } from './demo';
import { setServerTime } from '../shared/live';
import type { CommandResult, Project, ServerMessage } from '../shared/types';
import CommandsPanel from './CommandsPanel';
import IntegrationsPanel from './IntegrationsPanel';
import JarvisPanel from './JarvisPanel';
import { moveQuad, nudgeCorner } from './geometry';
import { deleteLayer, duplicateLayer, LayerPanel, PropertiesPanel } from './Panels';
import Stage from './Stage';
import { selectedLayer, sendCommand, setSenders, useEditor } from './store';
import css from './editor.module.css';

const SEND_INTERVAL_MS = 40;

export default function Editor({ demo = false }: { demo?: boolean }) {
  const authed = useEditor((s) => s.authed);

  useEffect(() => {
    if (demo) {
      useEditor.getState().set({ demo: true, authed: 'yes' });
      return;
    }
    api('/api/me')
      .then((d) => useEditor.getState().set({ authed: d.authed ? 'yes' : 'no' }))
      .catch((e) =>
        useEditor.getState().set({
          authed: 'no',
          error:
            `Cannot reach the wall API at ${apiBase()} (${e.message}).` +
            (apiBase().indexOf('localhost') >= 0 || apiBase().indexOf('127.0.0.1') >= 0
              ? ' Is `npm run dev` running in projector/server?'
              : ''),
        }),
      );
  }, [demo]);

  return (
    <div className={css.root}>
      {authed === 'unknown' && <div className={css.center}>Connecting…</div>}
      {authed === 'no' && <Login />}
      {authed === 'yes' && <Workspace />}
    </div>
  );
}

function Login() {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const error = useEditor((s) => s.error);
  return (
    <form
      className={css.login}
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          await api('/api/login', { method: 'POST', body: JSON.stringify({ password }) });
          useEditor.getState().set({ authed: 'yes', error: null });
        } catch (err: any) {
          useEditor.getState().set({ error: err.message });
        } finally {
          setBusy(false);
        }
      }}
    >
      <h1 className={css.loginTitle}>wall</h1>
      <p className={css.muted}>Projector editor</p>
      <input className={css.input} type="password" autoFocus placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className={css.primary} disabled={busy || !password}>
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
      {error && <p className={css.errorText}>{error}</p>}
    </form>
  );
}

function Workspace() {
  const project = useEditor((s) => s.project);
  const status = useEditor((s) => s.status);
  const error = useEditor((s) => s.error);
  const panel = useEditor((s) => s.panel);
  const [displayKey, setDisplayKey] = useState<string | null>(null);
  const socketRef = useRef<WallSocket | null>(null);
  // Edits made while offline are pushed to the server once we reconnect.
  const unsyncedRef = useRef(false);

  // ---------- socket + throttled project sending ----------
  useEffect(() => {
    // Demo: no socket, no API. The project lives in this browser.
    if (useEditor.getState().demo) return startDemo();
    let pending: Project | null = null;
    const pendingCommands = new Map<string, (r: CommandResult) => void>();
    let timer: any = null;
    let lastSent = 0;
    const flush = () => {
      timer = null;
      if (!pending) return;
      if (socketRef.current?.send({ t: 'setProject', project: pending })) {
        lastSent = Date.now();
        pending = null;
        unsyncedRef.current = false;
      } else {
        unsyncedRef.current = true;
      }
    };
    setSenders(
      (p) => {
        pending = p;
        if (timer) return;
        const wait = Math.max(0, SEND_INTERVAL_MS - (Date.now() - lastSent));
        timer = setTimeout(flush, wait);
      },
      (calibration) => socketRef.current?.send({ t: 'setCalibration', calibration }),
      (input) =>
        new Promise<CommandResult>((resolve) => {
          const id = Math.random().toString(36).slice(2);
          if (!socketRef.current?.send({ t: 'command', id, ...input })) {
            resolve({ ok: false, reply: 'Offline. Try again when the editor reconnects.' });
            return;
          }
          pendingCommands.set(id, resolve);
          setTimeout(() => {
            if (pendingCommands.delete(id)) resolve({ ok: false, reply: 'No reply from the wall.' });
          }, 10000);
        }),
    );

    const socket = new WallSocket({
      url: apiBase().replace(/^http/, 'ws') + '/ws',
      onMessage(msg: ServerMessage) {
        const st = useEditor.getState();
        if (msg.t === 'snapshot') {
          setServerTime(msg.serverTime);
          if (unsyncedRef.current && st.project) {
            socket.send({ t: 'setProject', project: st.project });
            socket.send({ t: 'setCalibration', calibration: st.live.calibration });
            unsyncedRef.current = false;
          } else {
            st.receive(msg.project);
            st.set({ live: msg.live });
          }
          st.set({ error: null });
        } else if (msg.t === 'project') {
          if (!st.gestureStart) st.receive(msg.project);
        } else if (msg.t === 'live') {
          st.set({ live: msg.live });
        } else if (msg.t === 'commandLog') {
          st.set({ commandLog: msg.entries });
        } else if (msg.t === 'commandResult') {
          const resolve = pendingCommands.get(msg.id);
          if (resolve) {
            pendingCommands.delete(msg.id);
            resolve(msg.result);
          }
        } else if (msg.t === 'pong') {
          setServerTime(msg.serverTime);
        } else if (msg.t === 'error') {
          st.set({ error: msg.message });
          if (msg.message === 'Not logged in') st.set({ authed: 'no' });
        }
      },
      onStatus(s) {
        useEditor.getState().set({ status: s });
      },
    });
    socketRef.current = socket;
    socket.connect();
    const online = () => socket.kick();
    window.addEventListener('online', online);
    api('/api/display-key').then((d) => setDisplayKey(d.key)).catch(() => {});
    return () => {
      window.removeEventListener('online', online);
      socket.close();
      setSenders(null, null);
      clearTimeout(timer);
    };
  }, []);

  const rotateKey = useCallback(() => {
    api('/api/display-key/rotate', { method: 'POST', body: '{}' })
      .then((d) => setDisplayKey(d.key))
      .catch((e) => useEditor.getState().set({ error: e.message }));
  }, []);

  useKeyboard();

  // Coming back from Spotify's or Google's login page: show the result and the Integrations panel.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (useEditor.getState().demo) return;
    const service = q.get('spotify') ? 'spotify' : q.get('google') ? 'google' : '';
    if (!service) return;
    const result = q.get(service);
    const message = q.get('message') || '';
    useEditor.getState().set({ panel: 'integrations', error: result === 'error' ? message || 'Could not connect ' + service + '.' : null });
    q.delete(service);
    q.delete('message');
    const rest = q.toString();
    history.replaceState(null, '', location.pathname + (rest ? '?' + rest : ''));
  }, []);

  if (!project) return <div className={css.center}>{error || 'Loading project…'}</div>;

  return (
    <div className={css.workspace}>
      <Toolbar />
      <div className={css.main}>
        <LayerPanel />
        <Stage />
        {panel === 'commands' ? (
          <CommandsPanel />
        ) : panel === 'integrations' ? (
          <IntegrationsPanel />
        ) : panel === 'jarvis' ? (
          <JarvisPanel />
        ) : (
          <PropertiesPanel displayKey={displayKey} onRotateKey={rotateKey} />
        )}
      </div>
      <Notice />
      {error && (
        <div className={css.toast} onClick={() => useEditor.getState().set({ error: null })}>
          {error}
        </div>
      )}
      {status !== 'open' && <div className={css.offline}>Offline. Reconnecting; your changes will sync when it&apos;s back.</div>}
    </div>
  );
}

function Toggle({ on, onClick, children, title }: { on: boolean; onClick(): void; children: React.ReactNode; title?: string }) {
  return (
    <button className={on ? css.toggleOn : css.toggle} onClick={onClick} title={title} aria-pressed={on}>
      {children}
    </button>
  );
}

function Toolbar() {
  const project = useEditor((s) => s.project)!;
  const live = useEditor((s) => s.live);
  const status = useEditor((s) => s.status);
  const mode = useEditor((s) => s.mode);
  const canUndo = useEditor((s) => s.past.length > 0);
  const canRedo = useEditor((s) => s.future.length > 0);
  const panel = useEditor((s) => s.panel);
  const demo = useEditor((s) => s.demo);
  const st = useEditor.getState();
  const cal = live.calibration;

  return (
    <header className={css.toolbar}>
      <span className={css.brand}>wall</span>
      <span
        className={css.status}
        data-status={status}
        title={demo ? 'Demo: changes stay in this browser' : status === 'open' ? 'Live: changes go straight to the projector' : status}
      >
        {demo ? 'demo' : status === 'open' ? 'live' : status}
      </span>
      <div className={css.group}>
        <Toggle on={mode === 'layers'} onClick={() => st.set({ mode: 'layers', selectedCorner: null })}>Layers</Toggle>
        <Toggle on={mode === 'keystone'} onClick={() => st.set({ mode: 'keystone', selectedCorner: null })} title="Global keystone / corner pin">
          Keystone
        </Toggle>
      </div>
      <div className={css.group}>
        <Toggle on={project.ratioLock} onClick={() => st.commit({ ...project, ratioLock: !project.ratioLock })} title="Corner drags scale uniformly (Shift flips)">
          Ratio lock
        </Toggle>
        <Toggle on={project.snap} onClick={() => st.commit({ ...project, snap: !project.snap })} title="Snap to edges and corners (Alt skips)">
          Snap
        </Toggle>
      </div>
      <div className={css.group}>
        <Toggle on={cal.grid} onClick={() => st.setCalibration({ grid: !cal.grid })} title="Grid / test pattern on the projector">
          Grid
        </Toggle>
        <Toggle on={cal.highlight} onClick={() => st.setCalibration({ highlight: !cal.highlight })} title="Fill every layer with a bright color">
          Highlight
        </Toggle>
      </div>
      <div className={css.group}>
        <button onClick={() => st.undo()} disabled={!canUndo} title="Ctrl+Z">Undo</button>
        <button onClick={() => st.redo()} disabled={!canRedo} title="Ctrl+Shift+Z">Redo</button>
      </div>
      <div className={css.group}>
        <Toggle
          on={live.blackout}
          onClick={() => sendCommand({ command: { type: live.blackout ? 'display.wake' : 'display.blackout' } })}
          title="Turn the whole projector output black (display.blackout / display.wake)"
        >
          Blackout
        </Toggle>
        {!demo && (
        <>
        <Toggle on={panel === 'commands'} onClick={() => st.set({ panel: panel === 'commands' ? 'props' : 'commands' })} title="Voice / command API, timer, log">
          Commands
        </Toggle>
        <Toggle on={panel === 'integrations'} onClick={() => st.set({ panel: panel === 'integrations' ? 'props' : 'integrations' })} title="Spotify, weather, Google">
          Integrations
        </Toggle>
        <Toggle on={panel === 'jarvis'} onClick={() => st.set({ panel: panel === 'jarvis' ? 'props' : 'jarvis' })} title="The wall's assistant: brain, voice, briefing">
          Jarvis
        </Toggle>
        </>
        )}
      </div>
      <div className={css.spacer} />
      {demo ? (
        <>
          <button
            onClick={() => {
              if (confirm('Start over with the sample scene?')) resetDemo();
            }}
            title="Throw away your changes and reload the sample scene"
          >
            Reset
          </button>
          <a className={css.demoLink} href="/">
            sohan.website
          </a>
        </>
      ) : (
        <button
          onClick={() =>
            api('/api/logout', { method: 'POST', body: '{}' }).finally(() => location.reload())
          }
        >
          Sign out
        </button>
      )}
    </header>
  );
}

function useKeyboard() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      const st = useEditor.getState();
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (mod && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) st.redo();
        else st.undo();
        return;
      }
      if (mod && key === 'y') {
        e.preventDefault();
        st.redo();
        return;
      }
      if (!st.project) return;

      const arrows: Record<string, [number, number]> = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] };
      if (arrows[key]) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = arrows[key][0] * step;
        const dy = arrows[key][1] * step;
        const opts = { coalesce: 'nudge' };
        if (st.mode === 'keystone') {
          if (st.selectedCorner === null) return;
          const q = nudgeCorner(st.project.masterQuad, st.selectedCorner, dx, dy);
          if (q) st.commit({ ...st.project, masterQuad: q }, opts);
          return;
        }
        const layer = selectedLayer(st);
        if (!layer || layer.locked) return;
        if (st.selectedCorner !== null) {
          const q = nudgeCorner(layer.quad, st.selectedCorner, dx, dy);
          if (q) st.updateLayer(layer.id, { quad: q }, opts);
        } else {
          st.updateLayer(layer.id, { quad: moveQuad(layer.quad, dx, dy) }, opts);
        }
        return;
      }
      if (key === 'escape') {
        if (st.selectedCorner !== null) st.set({ selectedCorner: null });
        else st.select(null);
        return;
      }
      if ((key === 'delete' || key === 'backspace') && st.selectedId && st.mode === 'layers') {
        e.preventDefault();
        deleteLayer(st.selectedId);
        return;
      }
      if (mod && key === 'd' && st.selectedId) {
        e.preventDefault();
        duplicateLayer(st.selectedId);
        return;
      }
      // Tab cycles the selected corner for precise nudging.
      if (key === 'tab' && (st.selectedId || st.mode === 'keystone')) {
        e.preventDefault();
        const c = st.selectedCorner === null ? 0 : (st.selectedCorner + (e.shiftKey ? 3 : 1)) % 4;
        st.set({ selectedCorner: c });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

/** "Deleted Shape 1 · Undo", shown for 6 seconds. */
function Notice() {
  const notice = useEditor((s) => s.notice);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => {
      if (useEditor.getState().notice === notice) useEditor.getState().set({ notice: null });
    }, 6000);
    return () => clearTimeout(t);
  }, [notice]);
  if (!notice) return null;
  return (
    <div className={css.noticeToast} key={notice.at} role="status">
      <span>{notice.text}</span>
      {notice.undo && (
        <button
          onClick={() => {
            useEditor.getState().undo();
            useEditor.getState().set({ notice: null });
          }}
        >
          Undo
        </button>
      )}
    </div>
  );
}
