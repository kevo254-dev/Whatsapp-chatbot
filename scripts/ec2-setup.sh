#!/bin/bash
# AWS EC2 Setup Script for WhatsApp Bot
# Run this script AFTER connecting to your EC2 instance via SSH

set -e  # Exit on error

echo "=================================="
echo "WhatsApp Bot EC2 Setup"
echo "=================================="
echo ""

# Update system
echo "📦 Updating system packages..."
sudo apt update
sudo apt upgrade -y

# Install Node.js 18.x
echo "📦 Installing Node.js 18.x..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify Node.js installation
echo "✅ Node.js version: $(node --version)"
echo "✅ NPM version: $(npm --version)"

# Install PM2
echo "📦 Installing PM2 process manager..."
sudo npm install -g pm2

# Install other utilities
echo "📦 Installing utilities..."
sudo apt install -y git unzip sqlite3

# Create directories
echo "📁 Creating directories..."
mkdir -p ~/backups
mkdir -p ~/bot

echo ""
echo "=================================="
echo "✅ Server setup complete!"
echo "=================================="
echo ""
echo "Next steps:"
echo "1. Upload your bot code to ~/bot/"
echo "2. Run: cd ~/bot && npm install"
echo "3. Configure .env.bot with your settings"
echo "4. Run: pm2 start server/bot/index.js --name kelvin-bot"
echo "5. Scan QR code with WhatsApp"
echo "6. Run: pm2 save && pm2 startup"
echo ""
