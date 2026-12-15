# ChromebookHost Pro
A lightweight Pterodactyl-style Tkinter control panel for running a **Minecraft Bedrock Dedicated Server** alongside **Playit.gg** and **MCXboxBroadcast** on a Chromebook (ChromeOS Crostini) or Debian/Ubuntu Linux.

## Features
- **One-Click Start All:** Boots `bedrock_server` and `MCXboxBroadcastStandalone.jar` together.
- **Live Telemetry:** Real-time CPU load, RAM usage progress bars, and server uptime.
- **Interactive Player Management:** Live online player list with one-click OP, Kick, and Ban buttons.
- **Automated World Backups:** Zips your `worlds` directory safely using `save hold` / `save resume` every 30 minutes and before restarts.

## Quick Setup
1. Place `bedrock_server` in `~/mcserver` and `MCXboxBroadcastStandalone.jar` in `~/xbox`.
2. Install dependencies: `pip install psutil` (and `sudo apt install python3-tk`).
3. Run the panel: `python3 gui.py`
