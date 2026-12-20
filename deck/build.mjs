// Copies the phone UI (deck/pc/deck_page.html, which the PC app serves) into
// public/ so the website demo at /deck/demo can show the exact same page.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(join(root, 'public/deck'), { recursive: true });
copyFileSync(join(root, 'deck/pc/deck_page.html'), join(root, 'public/deck/app.html'));
