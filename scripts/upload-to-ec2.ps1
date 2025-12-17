# Upload Bot to EC2 - Windows Script
# Run this in PowerShell from your local computer

param(
    [Parameter(Mandatory=$true)]
    [string]$EC2_IP,
    
    [Parameter(Mandatory=$false)]
    [string]$KeyPath = "$env:USERPROFILE\Downloads\kelvin-bot-key.pem"
)

Write-Host "=================================="  -ForegroundColor Cyan
Write-Host "Uploading Bot to EC2"  -ForegroundColor Cyan
Write-Host "=================================="  -ForegroundColor Cyan
Write-Host ""

# Check if key file exists
if (-not (Test-Path $KeyPath)) {
    Write-Host "❌ Key file not found: $KeyPath" -ForegroundColor Red
    Write-Host "Please specify the correct path with -KeyPath parameter" -ForegroundColor Yellow
    exit 1
}

# Compress bot folder
Write-Host "📦 Compressing bot folder..." -ForegroundColor Yellow
$BotPath = "C:\Users\karan\Desktop\bot"
$ZipPath = "$env:TEMP\bot.zip"

if (Test-Path $ZipPath) {
    Remove-Item $ZipPath
}

Compress-Archive -Path $BotPath -DestinationPath $ZipPath -Force
Write-Host "✅ Bot compressed" -ForegroundColor Green

# Upload to EC2
Write-Host "📤 Uploading to EC2..." -ForegroundColor Yellow
scp -i $KeyPath $ZipPath ubuntu@${EC2_IP}:~/

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Upload complete!" -ForegroundColor Green
} else {
    Write-Host "❌ Upload failed" -ForegroundColor Red
    exit 1
}

# Connect and setup
Write-Host ""
Write-Host "=================================="  -ForegroundColor Cyan
Write-Host "Connecting to EC2 to setup..."  -ForegroundColor Cyan
Write-Host "=================================="  -ForegroundColor Cyan
Write-Host ""

$SetupCommands = @"
echo '📦 Unzipping bot...';
sudo apt-get install -y unzip;
cd ~;
unzip -o bot.zip;
cd bot;
echo '📦 Installing dependencies...';
npm install;
echo '✅ Setup complete!';
echo '';
echo 'To start the bot, run:';
echo 'pm2 start server/bot/index.js --name kelvin-bot';
"@

ssh -i $KeyPath ubuntu@${EC2_IP} $SetupCommands

Write-Host ""
Write-Host "=================================="  -ForegroundColor Cyan
Write-Host "✅ Deployment Complete!"  -ForegroundColor Green
Write-Host "=================================="  -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. SSH to EC2: ssh -i $KeyPath ubuntu@$EC2_IP" -ForegroundColor White
Write-Host "2. Start bot: pm2 start server/bot/index.js --name kelvin-bot" -ForegroundColor White
Write-Host "3. View logs: pm2 logs kelvin-bot" -ForegroundColor White
Write-Host "4. Scan QR code with WhatsApp" -ForegroundColor White
Write-Host ""
