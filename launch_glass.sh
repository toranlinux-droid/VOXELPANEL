#!/usr/bin/env bash
pkill -f "web_gui.py" 2>/dev/null || true
python3 ~/mcserver/web_gui.py >/dev/null 2>&1 &
sleep 1
google-chrome --app=http://127.0.0.1:8080 >/dev/null 2>&1 || xdg-open http://127.0.0.1:8080 &
