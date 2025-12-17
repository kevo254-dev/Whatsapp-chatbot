# WhatsApp Business Assistant for Mr. Kelvin Karani

An AI-powered WhatsApp bot that professionally represents Mr. Kelvin Karani's construction and real estate business, handling inquiries, qualifying leads, and escalating when needed.

## Features

✨ **Intelligent Lead Qualification** - Progressively gathers project details  
🤖 **AI-Powered Responses** - Context-aware, professional communication  
🚨 **Smart Escalation** - Automatically detects when human judgment needed  
📊 **Lead Management** - SQLite database for tracking conversations and leads  
🛡️ **Strict Boundaries** - Protects reputation by never overpromising  
🇰🇪 **Kenyan Context** - Construction knowledge specific to Kenya

## Quick Start

### Prerequisites

- Node.js 18+ installed
- WhatsApp account (will be used as business number)
- Terminal access

### Installation

```bash
# Navigate to project directory
cd c:\Users\karan\Desktop\bot

# Install dependencies
npm install

# Configure environment
cp .env.bot .env.bot.local
# Edit .env.bot.local with your settings
```

### Configuration

Edit `.env.bot` or create `.env.bot.local`:

```bash
BUSINESS_PHONE="+254704072989"
ESCALATION_CONTACT="+254704072989"
BUSINESS_START_HOUR=8
BUSINESS_END_HOUR=18
DATABASE_PATH="./server/bot/data/leads.db"
SESSION_PATH="./server/bot/auth_info"
LOG_LEVEL="info"
```

### Running the Bot

```bash
# Start the WhatsApp bot
npm run bot

# Development mode (auto-restart on changes)
npm run bot:dev
```

### First Time Setup

1. Run `npm run bot`
2. A QR code will appear in terminal
3. Open WhatsApp on your phone
4. Go to Settings > Linked Devices > Link a Device
5. Scan the QR code
6. Bot is now connected! 🎉

## Usage

### Testing the Bot

Send a WhatsApp message to the connected number:

**Example Conversation:**
```
User: Hello
Bot: Hello, you've reached the official AI assistant for Mr. Kelvin Karani.

How may I assist you today?

User: I want to build a house
Bot: Great! Where will this project be located?

User: Nairobi
Bot: Thank you.

What is your estimated budget range for this project?

(This helps us understand the scope - no exact figures needed)

User: Around 5 million
Bot: Understood.

When are you looking to start this project?

User: In 3 months
Bot: Thank you for providing those details.

Based on your project requirements, let me forward this to Mr. Kelvin for a more detailed discussion.

He will reach out to you shortly to discuss your project further.
```

### Viewing Leads

The bot automatically stores leads in SQLite database at `./server/bot/data/leads.db`

View using any SQLite client:

```bash
sqlite3 ./server/bot/data/leads.db
```

```sql
-- View all leads
SELECT * FROM leads;

-- View qualified leads
SELECT * FROM leads WHERE status = 'Qualified';

-- View pending escalations
SELECT * FROM escalations WHERE resolved = 0;
```

## Bot Behavior

### Automatic Handling

The bot **CAN** handle:
- General construction inquiries
- Project type questions
- Process and timeline questions (general)
- Lead qualification (progressive)
- Kenyan construction context

### Automatic Escalation

The bot will **ESCALATE** when:
- Pricing/costs mentioned
- Contracts discussed
- Legal matters raised
- Approvals requested
- User asks for Mr. Kelvin directly
- Guarantees requested

### Strict Boundaries

The bot will **NEVER**:
- Give specific pricing
- Provide legal/tax advice
- Approve plans or documents
- Make guarantees
- Commit to contracts
- Disclose private information

## Project Structure

```
server/bot/
├── index.js                    # Main entry point
├── whatsapp.js                 # WhatsApp connection handler
├── database/
│   ├── db.js                   # Database service
│   └── schema.sql              # Database schema
├── ai/
│   ├── persona.js              # Identity & boundaries
│   ├── responseGenerator.js    # AI response logic
│   └── conversationManager.js  # Conversation state
├── services/
│   ├── messageHandler.js       # Message orchestration
│   ├── leadService.js          # Lead management
│   └── escalationService.js    # Escalation handling
├── knowledge/
│   ├── construction.js         # Construction knowledge
│   └── responses.js            # Response templates
└── config/
    └── boundaries.js           # Operational boundaries
```

## Deployment

### Option 1: Local Server (24/7)

Keep your computer running with bot active.

### Option 2: VPS Hosting (Recommended)

Deploy to DigitalOcean, AWS, or similar:

```bash
# On VPS
git clone <your-repo>
cd bot
npm install
npm run bot

# Use PM2 for process management
npm install -g pm2
pm2 start server/bot/index.js --name kelvin-bot
pm2 save
pm2 startup
```

### Option 3: Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
CMD ["npm", "run", "bot"]
```

## Monitoring

### Real-time Console

The bot displays:
- Incoming messages
- Generated responses
- Escalations (with alerts)
- Lead updates
- Connection status

### Database Queries

```sql
-- Today's conversations
SELECT COUNT(*) FROM conversations 
WHERE DATE(timestamp) = DATE('now');

-- Escalations this week
SELECT * FROM escalations 
WHERE escalated_at >= datetime('now', '-7 days');

-- Lead conversion rate
SELECT 
  status,
  COUNT(*) as count,
  ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM leads), 2) as percentage
FROM leads
GROUP BY status;
```

## Troubleshooting

### QR Code Not Showing

```bash
# Clear session and reconnect
rm -rf ./server/bot/auth_info
npm run bot
```

### Bot Not Responding

1. Check connection status in console
2. Verify phone has internet
3. Check if session expired (will show in logs)
4. Restart bot: Ctrl+C then `npm run bot`

### Database Locked

```bash
# Close other connections to database
# Or restart bot
```

## Security

- ✅ Session files excluded from git (`.gitignore`)
- ✅ Environment variables for sensitive data
- ✅ No hardcoded credentials
- ✅ WhatsApp end-to-end encryption maintained
- ✅ Conversation cleanup after 90 days

## Support

For issues or questions:
1. Check console logs for errors
2. Review database for lead/escalation status
3. Contact developer if persistent issues

## License

Private use for Mr. Kelvin Karani's business.

---

**Built with:**
- [@whiskeysockets/baileys](https://github.com/WhiskeySockets/Baileys) - WhatsApp Web API
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) - Fast SQLite
- [Node.js](https://nodejs.org/) - Runtime

---

🤖 **Ready to serve Mr. Kelvin Karani's clients professionally and efficiently!**
