$ErrorActionPreference = "Stop"
Write-Host "=== Installing ChromebookHost Universal (Windows) ===" -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path "$HOME\mcserver", "$HOME\xbox" | Out-Null
Copy-Item -Force "gui.py" "$HOME\mcserver\gui.py"
Copy-Item -Force "launch.bat" "$HOME\mcserver\launch.bat"

python -m pip install --upgrade psutil

Write-Host "=== Downloading Latest Windows Bedrock Server ===" -ForegroundColor Cyan
$api = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String("aHR0cHM6Ly9uZXQtc2Vjb25kYXJ5LndlYi5taW5lY3JhZnQtc2VydmljZXMubmV0L2FwaS92MS4wL2Rvd25sb2FkL2xpbmtz"))
$links = (Invoke-RestMethod -Uri $api).result.links
$url = ($links | Where-Object { $_.downloadType -eq "serverBedrockWindows" }).downloadUrl
Invoke-WebRequest -Uri $url -UserAgent "Mozilla/5.0" -OutFile "$HOME\mcserver\bds.zip"
Expand-Archive -Force "$HOME\mcserver\bds.zip" "$HOME\mcserver"
Remove-Item "$HOME\mcserver\bds.zip"

Write-Host "=== Downloading MCXboxBroadcast ===" -ForegroundColor Cyan
$xb = Invoke-RestMethod -Uri "https://github.com" -Headers @{"User-Agent"="Mozilla/5.0"}
$xbUrl = ($xb.assets | Where-Object { $_.name -eq "MCXboxBroadcastStandalone.jar" }).browser_download_url
Invoke-WebRequest -Uri $xbUrl -UserAgent "Mozilla/5.0" -OutFile "$HOME\xbox\MCXboxBroadcastStandalone.jar"

Write-Host "=== Done! Run: .\launch.bat ===" -ForegroundColor Green
