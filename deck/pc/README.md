# Phone Deck (PC app)

Turns an old Android phone (built for an LG-H345 on Android 5.1.1, stock browser) into a Stream Deck for a Windows PC, over Wi-Fi. Case study and live demo: [sohan.website/deck/demo](https://sohan.website/deck/demo).

## Start it without a terminal

**Option A: the .exe (no Python needed).** Download `PhoneDeck-windows` from the latest run of the *Build PhoneDeck.exe* workflow (GitHub → Actions), unzip it and double-click `PhoneDeck.exe`. Or build it yourself by double-clicking `build_exe.bat` (needs Python), which makes `dist\PhoneDeck.exe`. The exe keeps its settings in `%APPDATA%\PhoneDeck`.

**Option B: double-click `Phone Deck.pyw`** (needs Python from python.org). The first time, it offers to install `aiohttp`, `pynput` and `psutil` for you. Settings stay next to the script, so an existing `deck.json` and `deck_key.txt` keep working.

Then, in the window:
- **Create desktop shortcut**, and/or tick **Start when Windows starts**.
- **Edit buttons** opens `deck.json`. Save it and the phone updates by itself.
- Windows Firewall will ask the first time: allow it on **Private** networks.

## On the phone

1. Open **sohan.website/deck** and enter the PC address and key shown in the window. The phone remembers them and opens the deck by itself next time.
2. Tap the big button to go fullscreen. The buttons fill the whole screen, in portrait or landscape.

(The deck can't run on the website itself: an https page isn't allowed to connect to a plain ws:// server on your network, so the site only remembers the address and jumps to the page your PC serves.)

Tip: in Android Settings → Display, set the screen timeout to the longest option so the deck stays on.

## Buzz when Claude Code is done

Claude Code (running on this PC) can tell the phone when it finishes a task or needs an answer: the phone buzzes and shows a banner, so you can walk away while it works.

- In the window, click **Add to Claude Code**. It adds a `Stop` hook (done) and a `Notification` hook (needs you) to `~/.claude/settings.json`, keeps your other settings, and saves a backup as `settings.json.bak`. Restart Claude Code afterwards.
- **Test buzz** checks it without Claude Code.
- To add it by hand, **Copy hook** (or `python phone_deck.py --claude-hooks`) gives the settings. The hook runs `curl -s -m 3 --data-binary @- http://127.0.0.1:8770/notify || true`, which forwards the hook's JSON to the deck.

`POST /notify` works without the key only from this PC (`127.0.0.1`). From another device, add `?k=<key>`. A plain-text body works too, with optional `?kind=done|attention|info&title=...`:

```bash
curl -X POST "http://127.0.0.1:8770/notify?kind=info&title=Render%20done" -d "video.mp4 is ready"
```

## Stats tab

The last tab on the phone shows the PC's CPU and GPU load and temperature, RAM, VRAM, disk and network, with live graphs. The PC only measures while a phone has the tab open.

- CPU, RAM, disk and network come from `psutil`.
- NVIDIA GPUs (load, temperature, VRAM, power, fan) come from `nvidia-smi`, which installs with the NVIDIA driver.
- **CPU temperature on Windows** (and AMD/Intel GPU temperatures) needs [LibreHardwareMonitor](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor): run it as administrator, then turn on **Options → Remote Web Server → Run** (port 8085). Phone Deck reads `http://127.0.0.1:8085/data.json`. Tick **Options → Run On Windows Startup** so it's always there. Without it, the CPU temp tile says "no sensor".

## Buttons you can feel

One short tap when an action works; a rough double buzz when it fails (or when the PC isn't connected). Claude Code done = a longer "ta-da" pattern, needs you = two long buzzes. The phone only buzzes while its screen is on and the deck is open.

## Files

| file | what it is |
|---|---|
| `Phone Deck.pyw` | the window app (tkinter) |
| `phone_deck.py` | the server; still runs from a terminal: `python phone_deck.py [--test] [--port 8770] [--new-key]` |
| `deck_page.html` | the phone page (plain ES5). The website demo shows this same file |
| `deck.example.json` | the default buttons |
| `build_exe.bat`, `icon.ico` | build the one-file exe |

Buttons can have an optional `"icon"`: `mic-off headphones crop prev play-pause next vol-down vol-up mute music chat youtube calculator activity monitor sparkle folder lock message copy paste globe terminal keyboard bolt`. Without one, an icon is picked from the action and label.

Never commit `deck.json`, `deck_key.txt` or `settings.txt` (they're gitignored).
