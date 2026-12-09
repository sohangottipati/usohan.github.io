'use client';

// Public demo of the editor at /projector/demo. Everything runs in the
// visitor's browser: the project is saved to localStorage, commands are
// answered locally, and nothing ever reaches the wall API, the projector or
// any connected account.

import { setServerTime } from '../shared/live';
import { defaultLiveState, rectQuad, type Command, type CommandResult, type Layer, type LiveState, type Project } from '../shared/types';
import { getWidget } from '../shared/widgets/registry';
import { setSenders, useEditor } from './store';

const STORAGE_KEY = 'projector-demo-v1';
const SAVE_DELAY_MS = 300;

/** Widgets that work without a login. Spotify/Google/Canvas ones need the real wall. */
export const DEMO_WIDGETS = ['shape', 'media', 'text', 'clock', 'timer', 'message', 'particles', 'sunArc', 'weather'];

function layer(id: string, name: string, widget: string, x: number, y: number, w: number, h: number, settings: Record<string, any> = {}): Layer {
  const def = getWidget(widget);
  return {
    id,
    name,
    widget,
    settings: { ...(def ? def.defaultSettings : {}), ...settings },
    quad: rectQuad(x, y, w, h),
    contentSize: { w, h },
    visible: true,
    locked: false,
    opacity: 1,
  };
}

/** A small "desk wall" scene plus a focus scene, so scenes, warping and live widgets all have something to show. */
export function demoProject(): Project {
  const stars = layer('stars', 'Night sky', 'particles', 0, 0, 1920, 1080, { count: 220 });
  const frame = layer('frame', 'Poster frame', 'shape', 1260, 150, 520, 700, {
    fill: 'linear',
    color: '#1877ae',
    color2: '#3fd68c',
    angle: 135,
    radius: 18,
    glow: true,
    glowColor: '#5ac0f2',
    glowSize: 40,
  });
  // Warp the frame a little so it reads as "mapped onto an object at an angle".
  frame.quad = [
    [1270, 170],
    [1770, 130],
    [1790, 880],
    [1250, 840],
  ];
  const clock = layer('clock', 'Clock', 'clock', 160, 170, 860, 320, { size: 190 });
  const weather = layer('weather', 'Weather', 'weather', 160, 540, 860, 300, { size: 130 });
  const hello = layer('hello', 'Greeting', 'text', 1290, 380, 460, 260, { text: 'hi from\nsohan’s wall', size: 72 });
  hello.quad = [
    [1300, 400],
    [1740, 370],
    [1752, 640],
    [1290, 660],
  ];
  const sun = layer('sun', 'Sun arc', 'sunArc', 560, 860, 800, 200, { labelSize: 28 });
  const timer = layer('timer', 'Focus timer', 'timer', 660, 240, 600, 600);

  return {
    canvas: { w: 1920, h: 1080 },
    masterQuad: rectQuad(0, 0, 1920, 1080),
    scenes: [
      { id: 'desk', name: 'Desk wall', layers: [stars, frame, hello, clock, weather, sun] },
      { id: 'focus', name: 'Focus', layers: [stars, timer] },
    ],
    activeSceneId: 'desk',
    ratioLock: true,
    snap: true,
  };
}

function demoLive(): LiveState {
  const now = Date.now();
  const live = defaultLiveState();
  // A running pomodoro so the Focus scene's timer is moving.
  live.timer = {
    status: 'running',
    label: 'Focus',
    durationMs: 25 * 60000,
    endsAt: now + 18 * 60000,
    remainingMs: 0,
    pomodoro: { phase: 'focus', round: 1, focusMinutes: 25, breakMinutes: 5 },
  };
  return live;
}

function load(): Project | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    return p && Array.isArray(p.scenes) && p.scenes.length ? (p as Project) : null;
  } catch (e) {
    return null;
  }
}

function save(p: Project) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch (e) {
    // Private mode or storage full (big uploaded images): the demo still works, it just won't persist.
  }
}

function runLocal(command: Command | undefined): CommandResult {
  const st = useEditor.getState();
  if (command && (command.type === 'display.blackout' || command.type === 'display.wake')) {
    const blackout = command.type === 'display.blackout';
    st.set({ live: { ...st.live, blackout } });
    return { ok: true, reply: blackout ? 'Blacked out.' : 'Back on.', command };
  }
  return { ok: false, reply: 'In the demo, voice and API commands are off. They run on the real wall.' };
}

/** Wire the editor to local storage instead of the wall API. Returns a cleanup. */
export function startDemo(): () => void {
  setServerTime(Date.now());
  let timer: any = null;
  setSenders(
    (p) => {
      clearTimeout(timer);
      timer = setTimeout(() => save(p), SAVE_DELAY_MS);
    },
    () => {},
    async (input) => runLocal(input.command),
  );
  const st = useEditor.getState();
  st.set({
    status: 'open',
    live: demoLive(),
    error: null,
    notice: { text: 'Demo: drag a layer to move it, pull a corner to warp it. Changes stay in this browser.', at: Date.now() },
  });
  st.receive(load() || demoProject());
  return () => {
    clearTimeout(timer);
    setSenders(null, null);
  };
}

/** Start over from the sample scene. */
export function resetDemo() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
  const st = useEditor.getState();
  st.set({ past: [], future: [], selectedId: null, selectedCorner: null, mode: 'layers', live: demoLive() });
  st.receive(demoProject());
}

/** Demo uploads stay in the browser as data URLs. */
export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error('Could not read that image'));
    r.readAsDataURL(blob);
  });
}
