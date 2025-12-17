/**
 * Conversation Manager
 * 
 * Manages conversation state, context, and message history for each user.
 */

import { getDatabase } from '../database/db.js';

/**
 * Save message to conversation history
 */
export function saveMessage(phone, message, sender = 'user') {
    try {
        const db = getDatabase();

        const stmt = db.prepare(`
      INSERT INTO conversations (phone, message, sender)
      VALUES (?, ?, ?)
    `);

        stmt.run(phone, message, sender);
        return { success: true };
    } catch (error) {
        console.error('❌ Failed to save message:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get conversation history for a phone number
 */
export function getConversationHistory(phone, limit = 50) {
    try {
        const db = getDatabase();

        const stmt = db.prepare(`
      SELECT * FROM conversations
      WHERE phone = ?
      ORDER BY timestamp DESC
      LIMIT ?
    `);

        return stmt.all(phone, limit).reverse(); // Reverse to get chronological order
    } catch (error) {
        console.error('❌ Failed to get conversation history:', error);
        return [];
    }
}

/**
 * Get user state (greeting status, context, etc.)
 */
export function getUserState(phone) {
    try {
        const db = getDatabase();

        const stmt = db.prepare('SELECT * FROM user_state WHERE phone = ?');
        const state = stmt.get(phone);

        if (state && state.context) {
            // Parse JSON context if exists
            try {
                state.context = JSON.parse(state.context);
            } catch {
                state.context = {};
            }
        }

        return state || {
            phone,
            has_greeted: 0,
            last_interaction: new Date().toISOString(),
            context: {},
            qualification_step: 0
        };
    } catch (error) {
        console.error('❌ Failed to get user state:', error);
        return {
            phone,
            has_greeted: 0,
            last_interaction: new Date().toISOString(),
            context: {},
            qualification_step: 0
        };
    }
}

/**
 * Update user state
 */
export function updateUserState(phone, updates) {
    try {
        const db = getDatabase();

        // Get existing state
        const existing = db.prepare('SELECT * FROM user_state WHERE phone = ?').get(phone);

        // Stringify context if it's an object
        if (updates.context && typeof updates.context === 'object') {
            updates.context = JSON.stringify(updates.context);
        }

        if (existing) {
            // Update existing state
            const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
            const values = [...Object.values(updates), phone];

            const stmt = db.prepare(`
        UPDATE user_state
        SET ${fields}, last_interaction = CURRENT_TIMESTAMP
        WHERE phone = ?
      `);

            stmt.run(...values);
        } else {
            // Insert new state
            const stmt = db.prepare(`
        INSERT INTO user_state (phone, has_greeted, context, qualification_step)
        VALUES (?, ?, ?, ?)
      `);

            stmt.run(
                phone,
                updates.has_greeted || 0,
                updates.context || '{}',
                updates.qualification_step || 0
            );
        }

        return { success: true };
    } catch (error) {
        console.error('❌ Failed to update user state:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Check if this is first-time user
 */
export function isFirstTimeUser(phone) {
    const state = getUserState(phone);
    return !state.has_greeted;
}

/**
 * Mark user as greeted
 */
export function markAsGreeted(phone) {
    return updateUserState(phone, { has_greeted: 1 });
}

/**
 * Get recent messages for context (last N messages)
 */
export function getRecentContext(phone, messageCount = 5) {
    const history = getConversationHistory(phone, messageCount);
    return history.map(msg => ({
        sender: msg.sender,
        message: msg.message,
        timestamp: msg.timestamp
    }));
}

/**
 * Count boundary violations in recent conversation
 */
export function countBoundaryViolations(phone, recentMessageCount = 10) {
    const history = getConversationHistory(phone, recentMessageCount);
    const userMessages = history.filter(msg => msg.sender === 'user');

    // Import boundary checker
    let violations = 0;

    // Simple keyword check for boundary issues
    const boundaryKeywords = ['price', 'cost', 'contract', 'approve', 'guarantee'];

    for (const msg of userMessages) {
        const lower = msg.message.toLowerCase();
        if (boundaryKeywords.some(kw => lower.includes(kw))) {
            violations++;
        }
    }

    return violations;
}

/**
 * Clean up old conversation data (privacy/GDPR compliance)
 */
export function cleanupOldConversations(daysToKeep = 90) {
    try {
        const db = getDatabase();

        const stmt = db.prepare(`
      DELETE FROM conversations
      WHERE datetime(timestamp) < datetime('now', '-${daysToKeep} days')
    `);

        const result = stmt.run();
        console.log(`🧹 Cleaned up ${result.changes} old conversation records`);

        return { success: true, deleted: result.changes };
    } catch (error) {
        console.error('❌ Failed to cleanup conversations:', error);
        return { success: false, error: error.message };
    }
}

export default {
    saveMessage,
    getConversationHistory,
    getUserState,
    updateUserState,
    isFirstTimeUser,
    markAsGreeted,
    getRecentContext,
    countBoundaryViolations,
    cleanupOldConversations
};
