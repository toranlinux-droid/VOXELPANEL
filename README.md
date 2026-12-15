# ChromebookHost Pro
A lightweight Pterodactyl-style Tkinter control panel for running a **Minecraft Bedrock Dedicated Server** alongside **Playit.gg** and **MCXboxBroadcast** on a Chromebook (ChromeOS Crostini) or Debian/Ubuntu Linux.

## Features
- **One-Click Start All:** Boots `bedrock_server` and `MCXboxBroadcastStandalone.jar` together.
- **Live Telemetry:** Real-time CPU load, RAM usage progress bars, and server uptime.
- **Interactive Player Management:** Live online player list with one-click OP, Kick, and Ban buttons.
- **Automated World Backups:** Zips your `worlds` directory safely using `save hold` / `save resume` every 30 minutes and before restarts.

## One-Line Install (Debian / Ubuntu / ChromeOS Linux)
```bash
git clone https://github.com && cd chromebookhost-panel && ./install.sh
```

## Manual Launch
```bash
python3 ~/mcserver/gui.py
```
