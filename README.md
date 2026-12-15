# ChromebookHost Universal (`v10`)

A lightweight Python/Tkinter desktop control panel for hosting a Minecraft Bedrock Dedicated Server on **ChromeOS (Crostini)**, **Arch Linux**, **Debian/Ubuntu**, **Fedora**, and **Windows 10/11**, with Playit.gg tunneling and Xbox Friends broadcasting.

## Structure
- `gui.py` — Latest (`v10.0`) cross-platform desktop panel
- `addons/donut_full/` — Native `@minecraft/server` 2.0.0 slash commands pack
- `versions/` — Sequential release archive (`v1.py` through `v10.py`)
- `install.sh` / `launch.sh` — Universal Linux installer & launcher (`pacman`, `apt`, `dnf`)
- `install.ps1` / `launch.bat` — Windows 10/11 PowerShell installer & launcher

## Quick Setup
**Linux / ChromeOS:**
`./install.sh && ./launch.sh`

**Windows (PowerShell):**
`.\install.ps1; .\launch.bat`
