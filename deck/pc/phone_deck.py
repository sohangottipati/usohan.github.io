#!/usr/bin/env python3
"""
Phone Deck: turn an old Android phone into a Stream Deck for your PC.

Most people should double-click "Phone Deck.pyw" (or PhoneDeck.exe) instead:
that opens a small window with the phone link and no terminal. This file is
the server itself, and it still runs on its own from a terminal:

    python phone_deck.py            --port 8770   --test   --new-key

CUSTOMIZE
  The first run creates deck.json. Edit it and save: the phones update live.
  Each button has a label, a color, an optional icon and an action:

    {"type": "hotkey", "keys": "ctrl+shift+m"}           press a key combo
    {"type": "media",  "key": "play_pause"}              play_pause, next, prev, vol_up, vol_down, mute
    {"type": "open",   "target": "https://youtube.com"}  website, file, folder or app URI (spotify:)
    {"type": "run",    "cmd": "calc"}                    run a command
    {"type": "text",   "text": "gg wp"}                  type text
    {"type": "multi",  "steps": [ ...actions... ], "delay": 0.1}

  Icons (optional "icon" field; otherwise one is picked from the action/label):
    mic-off headphones crop prev play-pause next vol-down vol-up mute music chat
    youtube calculator activity monitor sparkle folder lock message copy paste
    globe terminal keyboard bolt

  Key names for hotkeys: ctrl shift alt win, a-z, 0-9, f1-f24, esc tab enter space
  backspace delete home end page_up page_down up down left right print_screen
"""
import argparse
import asyncio
import json
import os
import secrets
import socket
import subprocess
import sys
import threading
import time
import webbrowser

# ---------------------------------------------------------------- paths
if getattr(sys, "frozen", False):
    # PyInstaller exe: files ship inside the bundle, settings live in %APPDATA%
    BUNDLE = getattr(sys, "_MEIPASS", os.path.dirname(sys.executable))
    DATA = os.path.join(os.environ.get("APPDATA") or os.path.expanduser("~"), "PhoneDeck")
else:
    BUNDLE = DATA = os.path.dirname(os.path.abspath(__file__))
os.makedirs(DATA, exist_ok=True)
CONFIG = os.path.join(DATA, "deck.json")
KEYFILE = os.path.join(DATA, "deck_key.txt")
PAGE_FILE = os.path.join(BUNDLE, "deck_page.html")
DEFAULT_PORT = 8770

DEFAULT_DECK = {
    "pages": [
        {
            "name": "Main",
            "buttons": [
                {"label": "Mute Mic", "color": "#c0392b", "action": {"type": "hotkey", "keys": "ctrl+shift+m"}},
                {"label": "Deafen", "color": "#8e44ad", "action": {"type": "hotkey", "keys": "ctrl+shift+d"}},
                {"label": "Screenshot", "color": "#2980b9", "action": {"type": "hotkey", "keys": "win+shift+s"}},
                {"label": "Prev", "color": "#27ae60", "action": {"type": "media", "key": "prev"}},
                {"label": "Play / Pause", "color": "#27ae60", "action": {"type": "media", "key": "play_pause"}},
                {"label": "Next", "color": "#27ae60", "action": {"type": "media", "key": "next"}},
                {"label": "Vol -", "color": "#16a085", "action": {"type": "media", "key": "vol_down"}},
                {"label": "Mute", "color": "#16a085", "action": {"type": "media", "key": "mute"}},
                {"label": "Vol +", "color": "#16a085", "action": {"type": "media", "key": "vol_up"}},
            ],
        },
        {
            "name": "Apps",
            "buttons": [
                {"label": "Spotify", "color": "#1db954", "action": {"type": "open", "target": "spotify:"}},
                {"label": "Discord", "color": "#5865f2", "action": {"type": "open", "target": "discord:"}},
                {"label": "YouTube", "color": "#e62117", "action": {"type": "open", "target": "https://youtube.com"}},
                {"label": "Calculator", "color": "#4b5563", "action": {"type": "run", "cmd": "calc"}},
                {"label": "Task Manager", "color": "#4b5563", "action": {"type": "hotkey", "keys": "ctrl+shift+esc"}},
                {"label": "Show Desktop", "color": "#4b5563", "action": {"type": "hotkey", "keys": "win+d"}},
                {"label": "Claude", "color": "#d97757", "action": {"type": "open", "target": "https://claude.ai"}},
                {"label": "Downloads", "color": "#4b5563", "action": {"type": "open", "target": "~/Downloads"}},
                {"label": "Lock PC", "color": "#7f1d1d",
                 "action": {"type": "run", "cmd": "rundll32.exe user32.dll,LockWorkStation"}},
            ],
        },
        {
            "name": "Chat",
            "buttons": [
                {"label": "gg", "color": "#34495e", "action": {"type": "text", "text": "gg"}},
                {"label": "brb", "color": "#34495e", "action": {"type": "text", "text": "brb"}},
                {"label": "Copy", "color": "#2c3e50", "action": {"type": "hotkey", "keys": "ctrl+c"}},
                {"label": "Paste", "color": "#2c3e50", "action": {"type": "hotkey", "keys": "ctrl+v"}},
            ],
        },
    ]
}

ICONS = {
    "mic-off", "headphones", "crop", "prev", "play-pause", "next", "vol-down", "vol-up", "mute",
    "music", "chat", "youtube", "calculator", "activity", "monitor", "sparkle", "folder", "lock",
    "message", "copy", "paste", "globe", "terminal", "keyboard", "bolt",
}
MEDIA_ICONS = {"play_pause": "play-pause", "next": "next", "prev": "prev",
               "vol_up": "vol-up", "vol_down": "vol-down", "mute": "mute"}
LABEL_ICONS = [  # first keyword found in the label (or open target) wins
    ("mic", "mic-off"), ("deafen", "headphones"), ("headphone", "headphones"),
    ("screenshot", "crop"), ("snip", "crop"), ("spotify", "music"), ("music", "music"),
    ("discord", "chat"), ("youtube", "youtube"), ("video", "youtube"), ("calc", "calculator"),
    ("task", "activity"), ("desktop", "monitor"), ("claude", "sparkle"), ("download", "folder"),
    ("folder", "folder"), ("lock", "lock"), ("copy", "copy"), ("paste", "paste"),
]
TYPE_ICONS = {"text": "message", "run": "terminal", "hotkey": "keyboard", "multi": "bolt"}


# ---------------------------------------------------------------- helpers
def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


def get_key(new=False):
    if not new and os.path.exists(KEYFILE):
        with open(KEYFILE) as f:
            k = f.read().strip()
        if k:
            return k
    # easy to type on a phone: lowercase letters and digits without look-alikes (~50 bits)
    alphabet = "abcdefghjkmnpqrstuvwxyz23456789"
    k = "".join(secrets.choice(alphabet) for _ in range(10))
    with open(KEYFILE, "w") as f:
        f.write(k)
    return k


def load_deck():
    if not os.path.exists(CONFIG):
        with open(CONFIG, "w", encoding="utf-8") as f:
            json.dump(DEFAULT_DECK, f, indent=2)
    try:
        with open(CONFIG, encoding="utf-8") as f:
            deck = json.load(f)
        if not isinstance(deck, dict) or not isinstance(deck.get("pages"), list):
            raise ValueError('needs a "pages" list')
        return deck, None
    except (ValueError, OSError) as e:
        return None, f"deck.json has a mistake: {e}"


def pick_icon(b):
    icon = str(b.get("icon", "")).strip().lower()
    if icon in ICONS:
        return icon
    action = b.get("action") if isinstance(b.get("action"), dict) else {}
    t = action.get("type")
    if t == "media" and action.get("key") in MEDIA_ICONS:
        return MEDIA_ICONS[action["key"]]
    hay = (str(b.get("label", "")) + " " + str(action.get("target", "")) + " " + str(action.get("cmd", ""))).lower()
    for word, name in LABEL_ICONS:
        if word in hay:
            return name
    if t == "open":
        target = str(action.get("target", ""))
        return "globe" if target.startswith(("http://", "https://")) else "folder"
    return TYPE_ICONS.get(t, "bolt")


def public_deck(deck):
    """What the phone gets: labels, colors and icon names. Never the actions."""
    pages = []
    for p in deck["pages"]:
        if not isinstance(p, dict):
            continue
        btns = []
        for b in p.get("buttons", []):
            if isinstance(b, dict):
                btns.append({"label": str(b.get("label", "?")), "color": str(b.get("color", "#444")),
                             "icon": pick_icon(b)})
        pages.append({"name": str(p.get("name", "Page")), "buttons": btns})
    return {"pages": pages}


def read_page():
    try:
        with open(PAGE_FILE, encoding="utf-8") as f:
            return f.read()
    except OSError:
        return "<h1>deck_page.html is missing</h1><p>Keep it in the same folder as phone_deck.py.</p>"


# ---------------------------------------------------------------- actions
class Actions:
    def __init__(self, test=False):
        self.test = test
        self.kb = None
        if test:
            return
        from pynput.keyboard import Controller, Key as K
        self.kb = Controller()
        self.special = {
            "ctrl": K.ctrl, "control": K.ctrl, "shift": K.shift, "alt": K.alt,
            "win": K.cmd, "cmd": K.cmd, "super": K.cmd,
            "esc": K.esc, "escape": K.esc, "tab": K.tab, "enter": K.enter, "return": K.enter,
            "space": K.space, "backspace": K.backspace, "delete": K.delete, "del": K.delete,
            "home": K.home, "end": K.end, "page_up": K.page_up, "page_down": K.page_down,
            "up": K.up, "down": K.down, "left": K.left, "right": K.right, "caps_lock": K.caps_lock,
        }
        for i in range(1, 25):
            if hasattr(K, f"f{i}"):
                self.special[f"f{i}"] = getattr(K, f"f{i}")
        if hasattr(K, "print_screen"):
            self.special["print_screen"] = K.print_screen
        self.media = {
            "play_pause": K.media_play_pause, "next": K.media_next, "prev": K.media_previous,
            "vol_up": K.media_volume_up, "vol_down": K.media_volume_down, "mute": K.media_volume_mute,
        }

    def _key(self, name):
        name = name.strip().lower()
        if name in self.special:
            return self.special[name]
        if len(name) == 1:
            return name
        raise ValueError(f"unknown key '{name}'")

    def do(self, action):
        t = action.get("type")
        if self.test:
            if t != "multi":
                return
        if t == "hotkey":
            keys = [self._key(k) for k in str(action.get("keys", "")).split("+") if k.strip()]
            for k in keys:
                self.kb.press(k)
            time.sleep(0.03)
            for k in reversed(keys):
                self.kb.release(k)
        elif t == "media":
            k = self.media.get(action.get("key"))
            if k is None:
                raise ValueError(f"unknown media key '{action.get('key')}'")
            self.kb.press(k)
            self.kb.release(k)
        elif t == "text":
            self.kb.type(str(action.get("text", "")))
        elif t == "open":
            target = os.path.expanduser(str(action.get("target", "")))
            if hasattr(os, "startfile"):
                os.startfile(target)
            elif target.startswith(("http://", "https://")):
                webbrowser.open(target)
            else:
                subprocess.Popen(["open" if sys.platform == "darwin" else "xdg-open", target])
        elif t == "run":
            flags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
            subprocess.Popen(str(action.get("cmd", "")), shell=True, creationflags=flags)
        elif t == "multi":
            delay = float(action.get("delay", 0.1))
            for step in action.get("steps", []):
                if isinstance(step, dict):
                    self.do(step)
                    time.sleep(delay)
        else:
            raise ValueError(f"unknown action type '{t}'")


# ---------------------------------------------------------------- server
class DeckServer:
    """The aiohttp server, run on its own thread so a window (or a terminal) can drive it.

    on_event(kind, data) is called from the server thread with:
      ("log", str)  ("clients", int)  ("press", {"label", "ok", "error"})  ("stopped", error_or_None)
    """

    def __init__(self, port=DEFAULT_PORT, test=False, on_event=None):
        self.port = port
        self.test = test
        self.key = get_key()
        self.on_event = on_event or (lambda kind, data: None)
        self.actions = Actions(test)
        self.loop = None
        self.thread = None
        self.clients = set()
        self.deck, self.err, self.mtime = None, None, None
        self._halt = threading.Event()

    # -- public
    @property
    def url(self):
        return f"http://{lan_ip()}:{self.port}/?k={self.key}"

    def start(self):
        self.thread = threading.Thread(target=self._run, name="phone-deck", daemon=True)
        self.thread.start()

    def stop(self):
        self._halt.set()
        if self.thread:
            self.thread.join(timeout=5)

    def notify(self, kind="info", title="Phone Deck", text=""):
        """Buzz every connected phone and show a banner. Safe to call from any thread."""
        if self.loop and self.loop.is_running():
            asyncio.run_coroutine_threadsafe(self._broadcast_notify(kind, title, text), self.loop)

    async def _broadcast_notify(self, kind, title, text):
        msg = json.dumps({"notify": {"kind": kind, "title": title[:80], "text": text[:160]}})
        for ws in list(self.clients):
            try:
                await ws.send_str(msg)
            except Exception:
                pass
        self._emit("log", f"Buzzed {len(self.clients)} phone(s): {title}" + (f" ({text})" if text else ""))
        return len(self.clients)

    def new_key(self):
        self.key = get_key(new=True)
        # disconnect phones that used the old key
        if self.loop:
            for ws in list(self.clients):
                asyncio.run_coroutine_threadsafe(ws.close(), self.loop)
        return self.key

    # -- internals
    def _emit(self, kind, data=None):
        try:
            self.on_event(kind, data)
        except Exception:
            pass

    def _reload(self):
        try:
            m = os.path.getmtime(CONFIG)
        except OSError:
            m = None
        if m is not None and m == self.mtime:
            return False
        deck, err = load_deck()  # also recreates a deleted deck.json
        try:
            self.mtime = os.path.getmtime(CONFIG)
        except OSError:
            self.mtime = None
        if deck is not None:
            self.deck, self.err = deck, None
            self._emit("log", "Loaded deck.json")
        else:
            self.err = err
            self._emit("log", err)
        return True

    def _payload(self):
        msg = {"deck": public_deck(self.deck) if self.deck else {"pages": []}}
        if self.err:
            msg["error"] = self.err
        return json.dumps(msg)

    def _run(self):
        self.loop = asyncio.new_event_loop()
        asyncio.set_event_loop(self.loop)
        try:
            self.loop.run_until_complete(self._main())
            self._emit("stopped", None)
        except OSError as e:
            busy = getattr(e, "errno", None) in (98, 10048) or "address already in use" in str(e).lower()
            self._emit("stopped", f"Port {self.port} is already in use. Is Phone Deck already open?" if busy else str(e))
        except Exception as e:
            self._emit("stopped", str(e))
        finally:
            self.loop.close()

    async def _main(self):
        from aiohttp import web, WSMsgType

        async def index(request):
            if request.query.get("k") != self.key:
                return web.Response(status=403, text="Wrong or missing key. Use the full link from the Phone Deck window.")
            return web.Response(text=read_page(), content_type="text/html",
                                headers={"Cache-Control": "no-store"})

        async def ws_handler(request):
            if request.query.get("k") != self.key:
                return web.Response(status=403)
            ws = web.WebSocketResponse(heartbeat=10)
            await ws.prepare(request)
            self.clients.add(ws)
            self._emit("clients", len(self.clients))
            self._emit("log", f"Phone connected ({request.remote})")
            await ws.send_str(self._payload())
            try:
                async for msg in ws:
                    if msg.type != WSMsgType.TEXT:
                        continue
                    try:
                        data = json.loads(msg.data)
                        pi, bi = int(data["press"][0]), int(data["press"][1])
                        if pi < 0 or bi < 0:
                            raise IndexError
                        btn = self.deck["pages"][pi]["buttons"][bi]
                        action = btn["action"]
                        if not isinstance(action, dict):
                            raise TypeError
                    except (ValueError, KeyError, IndexError, TypeError):
                        continue
                    label = str(btn.get("label", "?"))
                    try:
                        await asyncio.get_running_loop().run_in_executor(None, self.actions.do, action)
                        await ws.send_str(json.dumps({"ok": [pi, bi]}))
                        self._emit("press", {"label": label, "ok": True, "action": action})
                    except Exception as e:  # show the problem on the phone too
                        await ws.send_str(json.dumps({"fail": [pi, bi], "error": str(e)}))
                        self._emit("press", {"label": label, "ok": False, "error": str(e)})
            finally:
                self.clients.discard(ws)
                self._emit("clients", len(self.clients))
                self._emit("log", "Phone disconnected")
            return ws

        async def notify(request):
            # From this PC no key is needed (that's where Claude Code's hook runs);
            # from anywhere else the key is required, like every other route.
            local = request.remote in ("127.0.0.1", "::1")
            if not local and request.query.get("k") != self.key:
                return web.Response(status=403)
            kind, title, text = parse_notify(await request.text(), request.query)
            n = await self._broadcast_notify(kind, title, text)
            return web.json_response({"phones": n})

        app = web.Application(client_max_size=256 * 1024)
        app.router.add_get("/", index)
        app.router.add_get("/ws", ws_handler)
        app.router.add_post("/notify", notify)
        runner = web.AppRunner(app, access_log=None)
        await runner.setup()
        site = web.TCPSite(runner, "0.0.0.0", self.port)
        self._reload()
        try:
            await site.start()
            self._emit("log", f"Listening on {self.url}")
            while not self._halt.is_set():
                await asyncio.sleep(0.5)
                if self._reload():  # deck.json changed: push it to every phone
                    for ws in list(self.clients):
                        try:
                            await ws.send_str(self._payload())
                        except Exception:
                            pass
        finally:
            for ws in list(self.clients):
                try:
                    await ws.close()
                except Exception:
                    pass
            await runner.cleanup()


def parse_notify(body, query):
    """Turn a /notify request into (kind, title, text).

    The body can be a Claude Code hook's JSON (piped in by the hook command),
    or plain text. ?kind=done|attention|info and ?title= override.
    """
    kind, title, text = "info", "Phone Deck", (body or "").strip()
    try:
        d = json.loads(body) if body and body.lstrip().startswith("{") else None
    except ValueError:
        d = None
    if isinstance(d, dict):
        event = d.get("hook_event_name")
        folder = str(d.get("cwd", "")).replace("\\", "/").rstrip("/").split("/")[-1]
        if event == "Stop":
            kind, title, text = "done", "Claude Code is done", folder
        elif event == "Notification":
            kind, title = "attention", "Claude Code needs you"
            text = str(d.get("message") or folder)
        else:
            text = str(d.get("message", ""))
    kind = query.get("kind", kind)
    if kind not in ("done", "attention", "info"):
        kind = "info"
    return kind, query.get("title", title), text


def hook_command(port=DEFAULT_PORT):
    """Shell command for a Claude Code hook: forwards the hook's JSON to the deck.
    `|| true` keeps Claude Code happy when the deck isn't running."""
    return f"curl -s -m 3 --data-binary @- http://127.0.0.1:{port}/notify || true"


def claude_hooks(port=DEFAULT_PORT):
    entry = [{"hooks": [{"type": "command", "command": hook_command(port)}]}]
    return {"hooks": {"Stop": entry, "Notification": entry}}


def install_claude_hooks(port=DEFAULT_PORT):
    """Add the deck's Stop + Notification hooks to ~/.claude/settings.json.

    Keeps every existing setting and hook, backs the file up first, and does
    nothing for an event that already has the deck's hook. Returns what it did.
    """
    path = os.path.join(os.path.expanduser("~"), ".claude", "settings.json")
    settings = {}
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            raw = f.read()
        settings = json.loads(raw) if raw.strip() else {}  # ValueError if the file is broken: leave it alone
        if not isinstance(settings, dict):
            raise ValueError("settings.json isn't a JSON object")
        with open(path + ".bak", "w", encoding="utf-8") as f:
            f.write(raw)
    hooks = settings.setdefault("hooks", {})
    added = []
    for event in ("Stop", "Notification"):
        groups = hooks.setdefault(event, [])
        if "/notify" in json.dumps(groups) and str(port) in json.dumps(groups):
            continue
        groups.append({"hooks": [{"type": "command", "command": hook_command(port)}]})
        added.append(event)
    if added:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(settings, f, indent=2)
    return path, added


def missing_packages(test=False):
    missing = []
    try:
        import aiohttp  # noqa: F401
    except ImportError:
        missing.append("aiohttp")
    if not test:
        try:
            import pynput  # noqa: F401
        except ImportError:
            missing.append("pynput")
    return missing


# ---------------------------------------------------------------- terminal mode
def main():
    ap = argparse.ArgumentParser(description="Phone Stream Deck (terminal mode)")
    ap.add_argument("--port", type=int, default=DEFAULT_PORT)
    ap.add_argument("--test", action="store_true", help="print actions instead of doing them")
    ap.add_argument("--new-key", action="store_true", help="make a new secret link")
    ap.add_argument("--claude-hooks", action="store_true",
                    help="print the Claude Code hook settings that buzz the phone, then exit")
    args = ap.parse_args()
    if args.claude_hooks:
        print(json.dumps(claude_hooks(args.port), indent=2))
        return

    missing = missing_packages(args.test)
    if missing:
        sys.exit(f"Missing {', '.join(missing)}. Run:  python -m pip install {' '.join(missing)}")
    if args.new_key:
        get_key(new=True)

    done = threading.Event()

    def on_event(kind, data):
        if kind == "log":
            print(data)
        elif kind == "press":
            mark = "ok" if data["ok"] else f"FAILED: {data['error']}"
            extra = f"  {json.dumps(data.get('action'))}" if args.test and data["ok"] else ""
            print(f"Pressed: {data['label']} ({mark}){extra}")
        elif kind == "stopped":
            if data:
                print(data)
            done.set()

    server = DeckServer(args.port, args.test, on_event)
    print("=" * 60)
    print("  Phone Deck running" + ("  (TEST mode)" if args.test else ""))
    print(f"  On the phone, open:\n  {server.url}")
    print(f"  Or open sohan.website/deck and enter {lan_ip()} + key {server.key}")
    print(f"  Buttons: {CONFIG}")
    print("  Ctrl+C to quit.")
    print("=" * 60)
    server.start()
    try:
        while not done.wait(0.5):
            pass
    except KeyboardInterrupt:
        server.stop()


if __name__ == "__main__":
    main()
