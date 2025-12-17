#!/bin/bash
# Deployment Script - Run on EC2 after initial setup
# This script deploys/updates the bot code

set -e

echo "=================================="
echo "Deploying WhatsApp Bot"
echo "=================================="
echo ""

# Navigate to bot directory
cd ~/bot

# Pull latest code (if using git)
if [ -d ".git" ]; then
    echo "📥 Pulling latest code from git..."
    git pull
fi

# Install/update dependencies
echo "📦 Installing dependencies..."
npm install

# Stop bot if running
echo "⏸️  Stopping bot..."
pm2 stop kelvin-bot 2>/dev/null || true

# Start bot
echo "▶️  Starting bot..."
pm2 start server/bot/index.js --name kelvin-bot

# Save PM2 configuration
echo "💾 Saving PM2 configuration..."
pm2 save

# Show status
echo ""
echo "=================================="
pm2 status
echo "=================================="
echo ""
echo "✅ Deployment complete!"
echo ""
echo "View logs: pm2 logs kelvin-bot"
echo "Monitor: pm2 monit"
echo ""
