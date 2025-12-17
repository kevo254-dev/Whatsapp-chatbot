# AWS EC2 Deployment Guide
## WhatsApp Business Assistant for Mr. Kelvin Karani

Deploy your WhatsApp bot to AWS EC2 Free Tier for 24/7 availability.

---

## Prerequisites

- AWS Account (sign up at [aws.amazon.com](https://aws.amazon.com))
- Credit/debit card (required for AWS, but won't be charged on free tier)
- Your bot code ready
- SSH client (Windows: use PowerShell or download PuTTY)

---

## Part 1: Create AWS EC2 Instance

### Step 1: Sign in to AWS

1. Go to [AWS Console](https://console.aws.amazon.com)
2. Sign in with your AWS account
3. Select **Services** → **EC2**

### Step 2: Launch Instance

1. Click **Launch Instance** button
2. Configure as follows:

#### Name and Tags
```
Name: kelvin-whatsapp-bot
```

#### Application and OS Images (Amazon Machine Image)
- **AMI:** Ubuntu Server 22.04 LTS (Free tier eligible)
- **Architecture:** 64-bit (x86)

#### Instance Type
- **Type:** t2.micro (Free tier eligible)
- **1 vCPU, 1 GB RAM** - sufficient for WhatsApp bot

#### Key Pair (Login)
- Click **Create new key pair**
- **Name:** `kelvin-bot-key`
- **Type:** RSA
- **Format:** `.pem` (for Mac/Linux) or `.ppk` (for PuTTY on Windows)
- **Download and save** this file securely - you can't download it again!

#### Network Settings

Click **Edit** and configure:

**Firewall (Security Groups):**
- ✅ Allow SSH traffic from: **My IP** (more secure)
- ✅ Allow HTTP traffic from the internet (optional, for future web dashboard)
- ✅ Allow HTTPS traffic from the internet (optional)

#### Configure Storage
- **Size:** 8 GB (free tier allows up to 30 GB)
- **Type:** gp3

#### Advanced Details
- Leave as default

### Step 3: Launch

1. Review your configuration
2. Click **Launch Instance**
3. Wait 1-2 minutes for instance to start
4. Click **View Instances**

---

## Part 2: Connect to Your EC2 Instance

### Step 2.1: Get Connection Details

1. Select your instance
2. Click **Connect** button
3. Copy the **Public IPv4 address** (e.g., `3.15.123.45`)

### Step 2.2: Connect via SSH

#### On Windows (PowerShell):

```powershell
# Navigate to where you saved the .pem file
cd Downloads

# Set correct permissions
icacls kelvin-bot-key.pem /inheritance:r
icacls kelvin-bot-key.pem /grant:r "%USERNAME%:R"

# Connect (replace with YOUR instance IP)
ssh -i kelvin-bot-key.pem ubuntu@3.15.123.45
```

#### On Mac/Linux:

```bash
# Set correct permissions
chmod 400 kelvin-bot-key.pem

# Connect (replace with YOUR instance IP)
ssh -i kelvin-bot-key.pem ubuntu@3.15.123.45
```

Type `yes` when prompted about authenticity.

You should see:
```
Welcome to Ubuntu 22.04 LTS
ubuntu@ip-172-31-x-x:~$
```

---

## Part 3: Set Up Server Environment

Run these commands on your EC2 instance:

### Step 3.1: Update System

```bash
sudo apt update
sudo apt upgrade -y
```

### Step 3.2: Install Node.js

```bash
# Install Node.js 18.x (LTS)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version  # Should show v18.x.x
npm --version   # Should show 9.x.x or higher
```

### Step 3.3: Install PM2 (Process Manager)

```bash
sudo npm install -g pm2

# Verify
pm2 --version
```

### Step 3.4: Install Git

```bash
sudo apt install -y git
```

---

## Part 4: Upload Your Bot Code

You have **two options**:

### Option A: Upload via Git (Recommended)

```bash
# Create GitHub repo for your bot first, then:
cd ~
git clone https://github.com/YOUR_USERNAME/kelvin-bot.git
cd kelvin-bot
```

### Option B: Upload via SCP (from your local computer)

On your **local Windows PowerShell** (not on EC2):

```powershell
# Compress your bot folder first
cd C:\Users\karan\Desktop
Compress-Archive -Path bot -DestinationPath bot.zip

# Upload to EC2 (replace with YOUR instance IP)
scp -i Downloads\kelvin-bot-key.pem bot.zip ubuntu@3.15.123.45:~/

# Then on EC2, unzip:
sudo apt install -y unzip
unzip bot.zip
cd bot
```

---

## Part 5: Configure and Run Bot

### Step 5.1: Install Dependencies

```bash
cd ~/bot  # or ~/kelvin-bot depending on your upload method

npm install
```

### Step 5.2: Configure Environment

```bash
# Copy environment file
cp .env.bot .env.bot.local

# Edit with nano
nano .env.bot
```

Make sure it has:
```bash
BUSINESS_PHONE="+254704072989"
ESCALATION_CONTACT="+254704072989"
DATABASE_PATH="./server/bot/data/leads.db"
SESSION_PATH="./server/bot/auth_info"
LOG_LEVEL="info"
```

Press `Ctrl+X`, then `Y`, then `Enter` to save.

### Step 5.3: Start Bot with PM2

```bash
# Start the bot
pm2 start server/bot/index.js --name kelvin-bot

# View logs
pm2 logs kelvin-bot
```

You should see the bot starting and the QR code displaying!

---

## Part 6: Scan QR Code (Important!)

### Problem: QR Code is on the server, but you need to scan it from your phone

### Solution: View QR Code Remotely

#### Method 1: View in SSH Terminal
The QR code should be visible in your SSH terminal. Just scan it directly from there with WhatsApp.

#### Method 2: Save QR as Image (if terminal doesn't display well)

On EC2, modify the bot to save QR as file:

```bash
# Stop bot first
pm2 stop kelvin-bot

# Install qr-image package
npm install qr-image

# Restart
pm2 restart kelvin-bot
```

Then you can view the QR code file and scan it.

### Scan the QR Code

1. Open WhatsApp on your phone
2. Go to **Settings → Linked Devices → Link a Device**
3. Scan the QR code from your SSH terminal
4. ✅ Bot is now connected!

---

## Part 7: Keep Bot Running 24/7

### Step 7.1: Auto-Restart on Server Reboot

```bash
# Save PM2 process list
pm2 save

# Configure PM2 to start on system boot
pm2 startup systemd

# Copy and run the command that PM2 shows you
# It will look like: sudo env PATH=$PATH:/usr/bin...
```

### Step 7.2: Monitor Bot

```bash
# View running processes
pm2 list

# View logs
pm2 logs kelvin-bot

# View detailed info
pm2 show kelvin-bot

# Restart bot
pm2 restart kelvin-bot

# Stop bot
pm2 stop kelvin-bot
```

---

## Part 8: Security Best Practices

### 8.1: Update Security Group

In AWS Console → EC2 → Security Groups:

1. Select your instance's security group
2. Edit **Inbound Rules**
3. **Remove** or **restrict SSH** access:
   - Change SSH source from `0.0.0.0/0` to **My IP**
   - This prevents unauthorized SSH access

### 8.2: Keep System Updated

```bash
# Create an update script
nano ~/update.sh
```

Add:
```bash
#!/bin/bash
sudo apt update
sudo apt upgrade -y
sudo apt autoremove -y
```

```bash
# Make executable
chmod +x ~/update.sh

# Run monthly
./update.sh
```

### 8.3: Backup WhatsApp Session

```bash
# Create backup directory
mkdir ~/backups

# Backup session files
cd ~/bot
tar -czf ~/backups/bot-session-$(date +%Y%m%d).tar.gz server/bot/auth_info/

# Auto-backup script
echo "0 2 * * * cd ~/bot && tar -czf ~/backups/bot-session-\$(date +\%Y\%m\%d).tar.gz server/bot/auth_info/" | crontab -
```

---

## Part 9: Database Management

### View Leads Remotely

```bash
# Install SQLite
sudo apt install -y sqlite3

# View leads
sqlite3 ~/bot/server/bot/data/leads.db

# In SQLite prompt:
SELECT * FROM leads;
.exit
```

### Backup Database

```bash
# Manual backup
cp ~/bot/server/bot/data/leads.db ~/backups/leads-$(date +%Y%m%d).db

# Auto-backup (daily at 3 AM)
echo "0 3 * * * cp ~/bot/server/bot/data/leads.db ~/backups/leads-\$(date +\%Y\%m\%d).db" | crontab -
```

---

## Part 10: Troubleshooting

### Bot Not Starting

```bash
# Check logs
pm2 logs kelvin-bot

# Check if port conflicts
sudo netstat -tulpn | grep node

# Restart from scratch
pm2 delete kelvin-bot
cd ~/bot
npm install
pm2 start server/bot/index.js --name kelvin-bot
```

### WhatsApp Disconnected

```bash
# View logs
pm2 logs kelvin-bot

# If session expired, restart and scan QR again
pm2 restart kelvin-bot
pm2 logs kelvin-bot  # Watch for QR code
```

### Can't Connect via SSH

1. Check EC2 instance is **running** in AWS Console
2. Check security group allows SSH from **your IP**
3. Verify you're using correct `.pem` file
4. Check your internet connection

### Out of Memory

```bash
# Check memory usage
free -h

# If low, create swap space
sudo fallocate -l 1G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

---

## Part 11: Monitoring & Maintenance

### Set Up Email Alerts (Optional)

Install monitoring:
```bash
# Install monitoring tool
pm2 install pm2-logrotate

# Set up email notifications when bot crashes
# (Requires additional configuration)
```

### View Bot Status Remotely

```bash
# Quick status check
ssh -i kelvin-bot-key.pem ubuntu@YOUR_IP "pm2 status"

# View recent logs
ssh -i kelvin-bot-key.pem ubuntu@YOUR_IP "pm2 logs kelvin-bot --lines 50"
```

---

## Cost Breakdown

### AWS Free Tier (12 Months)

✅ **EC2 t2.micro**: 750 hours/month (enough for 24/7)
✅ **Storage**: 30 GB (using only 8 GB)
✅ **Network**: 15 GB data transfer out/month

**After Free Tier Expires:**
- ~$8-10/month for t2.micro instance
- Still very affordable for business use

### How to Stay in Free Tier

1. Use only **t2.micro** instance
2. Don't exceed 30 GB storage
3. Monitor data transfer (WhatsApp uses minimal data)
4. Stop instance when not needed (but bot won't work!)

---

## Quick Reference Commands

```bash
# Connect to server
ssh -i kelvin-bot-key.pem ubuntu@YOUR_IP

# Check bot status
pm2 status

# View logs
pm2 logs kelvin-bot

# Restart bot
pm2 restart kelvin-bot

# Update bot code (if using git)
cd ~/bot
git pull
npm install
pm2 restart kelvin-bot

# View database
sqlite3 ~/bot/server/bot/data/leads.db "SELECT * FROM leads;"

# Backup everything
tar -czf ~/bot-backup-$(date +%Y%m%d).tar.gz ~/bot/
```

---

## Summary Checklist

- [ ] AWS account created
- [ ] EC2 instance launched (t2.micro, Ubuntu 22.04)
- [ ] Key pair downloaded and saved
- [ ] Connected via SSH
- [ ] Node.js and PM2 installed
- [ ] Bot code uploaded
- [ ] Dependencies installed
- [ ] Environment configured
- [ ] Bot started with PM2
- [ ] QR code scanned
- [ ] PM2 startup configured
- [ ] Security group restricted
- [ ] Backups configured
- [ ] Bot tested and working

---

## Next Steps

1. **Test the bot** by sending WhatsApp messages
2. **Monitor logs** for first 24 hours: `pm2 logs kelvin-bot`
3. **Set up backups** for session and database
4. **Document your EC2 IP** and keep `.pem` file safe
5. **Consider adding a web dashboard** (future enhancement)

---

## Support

If you encounter issues:
1. Check `pm2 logs kelvin-bot` for errors
2. Verify WhatsApp session is active
3. Check EC2 instance is running in AWS Console
4. Ensure security groups allow necessary traffic

**Your bot is now running 24/7 on AWS! 🚀**
