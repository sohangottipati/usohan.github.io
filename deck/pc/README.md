# Phone Deck (PC app)

Turns an old Android phone (built for an LG-H345 on Android 5.1.1, stock browser) into a Stream Deck for a Windows PC, over Wi-Fi. Case study and live demo: [sohan.website/deck/demo](https://sohan.website/deck/demo).

## Start it without a terminal

**Option A: the .exe (no Python needed).** Download `PhoneDeck-windows` from the latest run of the *Build PhoneDeck.exe* workflow (GitHub → Actions), unzip it and double-click `PhoneDeck.exe`. Or build it yourself by double-clicking `build_exe.bat` (needs Python), which makes `dist\PhoneDeck.exe`. The exe keeps its settings in `%APPDATA%\PhoneDeck`.

**Option B: double-click `Phone Deck.pyw`** (needs Python from python.org). The first time, it offers to install `aiohttp` and `pynput` for you. Settings stay next to the script, so an existing `deck.json` and `deck_key.txt` keep working.

Then, in the window:
- **Create desktop shortcut**, and/or tick **Start when Windows starts**.
- **Edit buttons** opens `deck.json`. Save it and the phone updates by itself.
- Windows Firewall will ask the first time: allow it on **Private** networks.

## On the phone

1. Open **sohan.website/deck** and enter the PC address and key shown in the window. The phone remembers them and opens the deck by itself next time.
2. Tap the big button to go fullscreen. The buttons fill the whole screen, in portrait or landscape.

(The deck can't run on the website itself: an https page isn't allowed to connect to a plain ws:// server on your network, so the site only remembers the address and jumps to the page your PC serves.)

Tip: in Android Settings → Display, set the screen timeout to the longest option so the deck stays on.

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
