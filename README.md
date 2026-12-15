# MC Server GUI (`v12.0`)

![Python](https://shields.io)
![Platform](https://shields.io)
![License](https://shields.io)

A lightweight, standalone Python/Tkinter desktop control panel for hosting a **Minecraft Bedrock Dedicated Server** without browser bloat or Docker—built for **ChromeOS (Crostini)**, **Arch Linux**, **Debian/Ubuntu**, **Fedora**, and **Windows 10/11**.

## Key Features
- **Dual Live Consoles:** Side-by-side Bedrock Dedicated Server and Xbox Friends broadcast logs (`MCXboxBroadcastStandalone`) so console friends join directly under **Play → Friends**.
- **Plain-English Log Translator:** Converts noisy Bedrock/Java terminal spam into clean, color-coded updates (with a one-click toggle back to raw logs).
- **Live Playit.gg Tunnel Doctor:** Top-bar status pill (`TUNNEL: ON/OFF`), one-click tunnel restart, and automatic pop-up dialogs when Xbox re-authentication is needed.
- **Smart RAM Guard & Backups:** Automatic ground-item sweeps at >85% RAM, live CPU/RAM telemetry, and safe `save hold` / `save resume` zipped backups.
- **Multi-Language Cyber-Ops UI:** Instant switching across **English, Spanish, French, German, and Portuguese** with interactive dropdown controls.
- **DonutSMP Behavior Pack (`addons/donut_full`):** Native `@minecraft/server` 2.0.0 slash commands (`/settings` popup UI, `/rtp`, `/tpa`, `/home`, `/shop`, `/sell`, `/ah`, `/orders`).

## Quick Install
**Linux / ChromeOS (`pacman`, `apt`, `dnf`):**
`./install.sh && ./launch.sh`

**Windows 10/11 (PowerShell):**
`.\install.ps1; .\launch.bat`
