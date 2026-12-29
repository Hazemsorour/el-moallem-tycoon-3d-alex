# Build script for El-Moallem Tycoon 3D — Alexandria APK
$ErrorActionPreference = "Stop"

Write-Host "1/3 Building web assets..." -ForegroundColor Cyan
npm.cmd run build

Write-Host "2/3 Syncing Capacitor Android project..." -ForegroundColor Cyan
npx.cmd cap sync android

if (-not (Get-Command java -ErrorAction SilentlyContinue)) {
  Write-Host "Java JDK 17/21 and Android SDK are required to compile the .apk locally." -ForegroundColor Yellow
  Write-Host "Install Android Studio (or JDK 21 + Android Command Line Tools), then run this script again — or push to GitHub to download the built APK automatically from GitHub Actions!" -ForegroundColor Yellow
  exit 0
}

Write-Host "3/3 Compiling Android Debug APK..." -ForegroundColor Cyan
Push-Location android
.\gradlew.bat assembleDebug
Pop-Location

$apkPath = "android\app\build\outputs\apk\debug\app-debug.apk"
if (Test-Path $apkPath) {
  Write-Host "APK built successfully at: $apkPath" -ForegroundColor Green
}
