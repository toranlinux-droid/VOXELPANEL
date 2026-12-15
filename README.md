# ChromebookHost

A lightweight Python/Tkinter desktop control panel for hosting a Minecraft Bedrock Dedicated Server on ChromeOS (Crostini) or Debian/Ubuntu Linux, with Playit.gg tunneling and Xbox Friends broadcasting.

## Versions
All versions are kept in `versions/`:
- `v1.py` — Basic console, live CPU/RAM stats, and backups
- `v2.py` — Split server/Xbox logs, resource bars, and player list
- `v3.py` — Multi-tab layout, backup restore, and config editor
- `v4.py` — Clean window close/reopen lifecycle (`launch.sh`)
- `v5.py` — Add-on installer, seed switcher, allowlist controls, and scheduler
- `v6.py` — Cyber-Ops dark theme with rounded pill buttons
- `v7.py` — Multi-language UI (EN, ES, FR, DE, PT)
- `v8.py` — Plain-English console translator with Raw Logs toggle
- `v9.py` — Smart Crostini RAM Guard & one-click Sweep RAM

## Setup & Run
```bash
git clone https://github.com
cd chromebookhost-panel
./install.sh
./launch.sh
```
