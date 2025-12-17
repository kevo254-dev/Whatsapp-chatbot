# WhatsApp Bot - AWS EC2 Quick Start

Deploy in **15 minutes** using AWS Free Tier!

## Prerequisites

- AWS Account ([sign up](https://aws.amazon.com))
- SSH client (built into Windows/Mac/Linux)
- Your bot code

## Quick Deploy Steps

### 1. Launch EC2 Instance (5 min)

```bash
# In AWS Console:
- Go to EC2 → Launch Instance
- Name: kelvin-whatsapp-bot
- AMI: Ubuntu Server 22.04 LTS
- Instance type: t2.micro (Free Tier)
- Create key pair → Download .pem file
- Launch Instance
```

### 2. Connect via SSH (2 min)

```bash
# Windows PowerShell / Mac Terminal:
ssh -i kelvin-bot-key.pem ubuntu@YOUR_EC2_IP
```

### 3. Run Setup Script (3 min)

```bash
# On EC2:
curl -o- https://raw.githubusercontent.com/nodesource/setup_18.x | sudo bash
sudo apt install -y nodejs
sudo npm install -g pm2
```

### 4. Upload Bot Code (2 min)

```bash
# From your computer:
scp -i kelvin-bot-key.pem -r C:\Users\karan\Desktop\bot ubuntu@YOUR_EC2_IP:~/
```

### 5. Start Bot (3 min)

```bash
# On EC2:
cd ~/bot
npm install
pm2 start server/bot/index.js --name kelvin-bot
pm2 logs kelvin-bot  # View QR code
```

### 6. Scan QR Code

- Open WhatsApp → Settings → Linked Devices
- Scan QR from terminal
- ✅ Done!

### 7. Configure Auto-Restart

```bash
pm2 save
pm2 startup
# Run the command PM2 shows you
```

## That's It!

Your bot is now running 24/7 on AWS Free Tier!

**Useful Commands:**
```bash
pm2 status              # Check bot status
pm2 logs kelvin-bot     # View logs
pm2 restart kelvin-bot  # Restart bot
pm2 monit               # Real-time monitoring
```

**Full Documentation:** See [AWS_DEPLOYMENT.md](./AWS_DEPLOYMENT.md)

## Costs

- **Free for 12 months** (AWS Free Tier)
- **~$8-10/month** after free tier ends
- Can stop instance when not needed to save costs

## Troubleshooting

```bash
# Bot not responding?
pm2 restart kelvin-bot

# Check logs
pm2 logs kelvin-bot --lines 100

# WhatsApp disconnected?
pm2 logs kelvin-bot  # Look for QR code, rescan

# Out of memory?
sudo fallocate -l 1G /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

## Backups

```bash
# Manual backup
~/bot/scripts/backup.sh

# Auto backup (daily at 3 AM)
echo "0 3 * * * ~/bot/scripts/backup.sh" | crontab -
```

---

**Need more help?** Check the full [AWS Deployment Guide](./AWS_DEPLOYMENT.md)
