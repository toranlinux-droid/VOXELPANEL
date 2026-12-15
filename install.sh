#!/usr/bin/env bash
set -e

echo "=== Installing ChromebookHost Pro Dependencies ==="
sudo apt update
sudo apt install -y python3 python3-tk python3-psutil openjdk-21-jre-headless curl unzip screen

mkdir -p ~/mcserver ~/xbox
cp gui.py ~/mcserver/gui.py

echo "=== Downloading Latest Minecraft Bedrock Server ==="
API="https://minecraft-services.net"
URL=$(python3 -c "import urllib.request, json; d=json.loads(urllib.request.urlopen('$API').read()); print([x['downloadUrl'] for x in d['result']['links'] if x['downloadType']=='serverBedrockLinux'][0])")
curl -fL -A "Mozilla/5.0" "$URL" -o ~/mcserver/bds.zip
unzip -oq ~/mcserver/bds.zip -d ~/mcserver
rm -f ~/mcserver/bds.zip
chmod +x ~/mcserver/bedrock_server

echo "=== Downloading MCXboxBroadcast ==="
XB_API="https://github.com"
XB_URL=$(python3 -c "import urllib.request, json; d=json.loads(urllib.request.urlopen('$XB_API').read()); print([a['browser_download_url'] for a in d['assets'] if a['name']=='MCXboxBroadcastStandalone.jar'][0])")
curl -fL "$XB_URL" -o ~/xbox/MCXboxBroadcastStandalone.jar

echo "=== Done! Run: python3 ~/mcserver/gui.py ==="
