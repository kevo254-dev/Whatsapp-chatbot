#!/bin/bash
# Backup Script for WhatsApp Bot
# Creates backups of session files and database

BACKUP_DIR=~/backups
BOT_DIR=~/bot
DATE=$(date +%Y%m%d_%H%M%S)

echo "=================================="
echo "WhatsApp Bot Backup"
echo "=================================="
echo ""

# Create backup directory if not exists
mkdir -p $BACKUP_DIR

# Backup WhatsApp session
if [ -d "$BOT_DIR/server/bot/auth_info" ]; then
    echo "📦 Backing up WhatsApp session..."
    tar -czf $BACKUP_DIR/session-$DATE.tar.gz -C $BOT_DIR/server/bot auth_info
    echo "✅ Session backed up to: session-$DATE.tar.gz"
fi

# Backup database
if [ -f "$BOT_DIR/server/bot/data/leads.db" ]; then
    echo "📦 Backing up database..."
    cp $BOT_DIR/server/bot/data/leads.db $BACKUP_DIR/leads-$DATE.db
    echo "✅ Database backed up to: leads-$DATE.db"
fi

# Backup environment file
if [ -f "$BOT_DIR/.env.bot" ]; then
    echo "📦 Backing up environment config..."
    cp $BOT_DIR/.env.bot $BACKUP_DIR/env-$DATE.txt
    echo "✅ Config backed up to: env-$DATE.txt"
fi

# Clean up old backups (keep last 7 days)
echo "🧹 Cleaning old backups..."
find $BACKUP_DIR -name "session-*.tar.gz" -mtime +7 -delete
find $BACKUP_DIR -name "leads-*.db" -mtime +7 -delete
find $BACKUP_DIR -name "env-*.txt" -mtime +7 -delete

echo ""
echo "=================================="
echo "✅ Backup complete!"
echo "=================================="
echo ""
echo "Backups location: $BACKUP_DIR"
ls -lh $BACKUP_DIR
echo ""
