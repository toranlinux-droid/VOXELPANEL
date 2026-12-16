<p align="center"><img src="assets/logo.png" width="140" alt="BedrockForge Logo"></p>

# BedrockForge (v27.3)

Cross-platform desktop, headless, and Docker control panel for Minecraft Bedrock Dedicated Servers—built for ChromeOS, Arch Linux, Debian/Ubuntu, Fedora, and Windows.

## Highlights
- **Multi-Server & Docker Ready:** Manage isolated server instances with automatic port allocation, crash watchdog recovery, or deploy via `docker compose up -d --build`.
- **Built-In Mod Hub & Add-On Importer:** One-click install for 8 server-side mods (Furniture, VeinMiner, TreeCapitator, Death Graves, Land Claims, Health Bar, 1-Player Sleep, Auto-Smelt) plus `.mcaddon` / `.mcpack` import.
- **PIN-Protected Web Panel & Headless Mode:** Run `python3 gui.py --headless` or toggle the browser dashboard on port `8080`.
- **Live Radar, Access Manager & 24 Languages:** Track player coordinates, manage allowlists/permissions, and switch across 36 languages and 10 themes.

## Quick Start
- **Linux / ChromeOS:** `./install.sh && ./launch.sh`
- **Windows:** `.\install.ps1; .\launch.bat`
- **Docker:** `docker compose up -d --build`
