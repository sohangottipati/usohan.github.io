/**
 * The default deck from phone_deck.py (github.com/sohangottipati/phone-deck), with the action each button
 * runs on the real PC. The demo phone only ever gets labels, colors and icons
 * (like the real server sends); the page keeps the actions, like the server does.
 */
export type DemoEffect =
  | { kind: 'mic' }
  | { kind: 'deafen' }
  | { kind: 'screenshot' }
  | { kind: 'media'; key: 'prev' | 'play_pause' | 'next' | 'vol_down' | 'mute' | 'vol_up' }
  | { kind: 'app'; app: AppId }
  | { kind: 'desktop' }
  | { kind: 'lock' }
  | { kind: 'type'; text: string }
  | { kind: 'copy' }
  | { kind: 'paste' };

export type AppId = 'spotify' | 'discord' | 'youtube' | 'calculator' | 'taskmgr' | 'claude' | 'downloads';

export type DemoButton = { label: string; color: string; icon: string; action: string; effect: DemoEffect };

export const DEMO_DECK: { name: string; buttons: DemoButton[] }[] = [
  {
    name: 'Main',
    buttons: [
      { label: 'Mute Mic', color: '#c0392b', icon: 'mic-off', action: 'hotkey ctrl+shift+m', effect: { kind: 'mic' } },
      { label: 'Deafen', color: '#8e44ad', icon: 'headphones', action: 'hotkey ctrl+shift+d', effect: { kind: 'deafen' } },
      { label: 'Screenshot', color: '#2980b9', icon: 'crop', action: 'hotkey win+shift+s', effect: { kind: 'screenshot' } },
      { label: 'Prev', color: '#27ae60', icon: 'prev', action: 'media prev', effect: { kind: 'media', key: 'prev' } },
      { label: 'Play / Pause', color: '#27ae60', icon: 'play-pause', action: 'media play_pause', effect: { kind: 'media', key: 'play_pause' } },
      { label: 'Next', color: '#27ae60', icon: 'next', action: 'media next', effect: { kind: 'media', key: 'next' } },
      { label: 'Vol -', color: '#16a085', icon: 'vol-down', action: 'media vol_down', effect: { kind: 'media', key: 'vol_down' } },
      { label: 'Mute', color: '#16a085', icon: 'mute', action: 'media mute', effect: { kind: 'media', key: 'mute' } },
      { label: 'Vol +', color: '#16a085', icon: 'vol-up', action: 'media vol_up', effect: { kind: 'media', key: 'vol_up' } },
    ],
  },
  {
    name: 'Apps',
    buttons: [
      { label: 'Spotify', color: '#1db954', icon: 'music', action: 'open spotify:', effect: { kind: 'app', app: 'spotify' } },
      { label: 'Discord', color: '#5865f2', icon: 'chat', action: 'open discord:', effect: { kind: 'app', app: 'discord' } },
      { label: 'YouTube', color: '#e62117', icon: 'youtube', action: 'open https://youtube.com', effect: { kind: 'app', app: 'youtube' } },
      { label: 'Calculator', color: '#4b5563', icon: 'calculator', action: 'run calc', effect: { kind: 'app', app: 'calculator' } },
      { label: 'Task Manager', color: '#4b5563', icon: 'activity', action: 'hotkey ctrl+shift+esc', effect: { kind: 'app', app: 'taskmgr' } },
      { label: 'Show Desktop', color: '#4b5563', icon: 'monitor', action: 'hotkey win+d', effect: { kind: 'desktop' } },
      { label: 'Claude', color: '#d97757', icon: 'sparkle', action: 'open https://claude.ai', effect: { kind: 'app', app: 'claude' } },
      { label: 'Downloads', color: '#4b5563', icon: 'folder', action: 'open ~/Downloads', effect: { kind: 'app', app: 'downloads' } },
      { label: 'Lock PC', color: '#7f1d1d', icon: 'lock', action: 'run LockWorkStation', effect: { kind: 'lock' } },
    ],
  },
  {
    name: 'Chat',
    buttons: [
      { label: 'gg', color: '#34495e', icon: 'message', action: 'text "gg"', effect: { kind: 'type', text: 'gg' } },
      { label: 'brb', color: '#34495e', icon: 'message', action: 'text "brb"', effect: { kind: 'type', text: 'brb' } },
      { label: 'Copy', color: '#2c3e50', icon: 'copy', action: 'hotkey ctrl+c', effect: { kind: 'copy' } },
      { label: 'Paste', color: '#2c3e50', icon: 'paste', action: 'hotkey ctrl+v', effect: { kind: 'paste' } },
    ],
  },
];

/** What the phone is sent: no actions. */
export const PUBLIC_DECK = {
  pages: DEMO_DECK.map((p) => ({ name: p.name, buttons: p.buttons.map(({ label, color, icon }) => ({ label, color, icon })) })),
};
