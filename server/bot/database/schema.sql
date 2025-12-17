-- WhatsApp Bot Database Schema for Mr. Kelvin Karani's AI Assistant

-- Leads Table: Store qualified leads from conversations
CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL UNIQUE,
    name TEXT,
    project_type TEXT,
    location TEXT,
    budget_range TEXT,
    timeline TEXT,
    status TEXT DEFAULT 'New',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Conversations Table: Store message history
CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    sender TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (phone) REFERENCES leads(phone)
);

-- Escalations Table: Track escalated conversations
CREATE TABLE IF NOT EXISTS escalations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    reason TEXT NOT NULL,
    trigger_message TEXT,
    escalated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    resolved BOOLEAN DEFAULT 0,
    FOREIGN KEY (phone) REFERENCES leads(phone)
);

-- User State Table: Track conversation state and context
CREATE TABLE IF NOT EXISTS user_state (
    phone TEXT PRIMARY KEY,
    has_greeted BOOLEAN DEFAULT 0,
    last_interaction DATETIME DEFAULT CURRENT_TIMESTAMP,
    context TEXT,
    qualification_step INTEGER DEFAULT 0
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_conversations_phone ON conversations(phone);
CREATE INDEX IF NOT EXISTS idx_escalations_phone ON escalations(phone);
CREATE INDEX IF NOT EXISTS idx_escalations_resolved ON escalations(resolved);
