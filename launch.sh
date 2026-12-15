#!/usr/bin/env bash
pkill -9 -f "python3.*gui.py" 2>/dev/null || true
sleep 0.3
DISPLAY=:0 python3 ~/mcserver/gui.py >/dev/null 2>&1 &
disown
