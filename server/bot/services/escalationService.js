/**
 * Escalation Service
 * 
 * Handles detection, logging, and notification of conversations
 * that require Mr. Kelvin's direct attention.
 */

import { getDatabase } from '../database/db.js';
import { checkBoundaries, checkEscalationTriggers } from '../config/boundaries.js';
import { ESCALATION } from '../knowledge/responses.js';

/**
 * Determine if a message should be escalated
 */
export function shouldEscalate(message, conversationContext = {}) {
    const reasons = [];

    // Check boundary violations
    const boundaryCheck = checkBoundaries(message);
    if (boundaryCheck.shouldEscalate) {
        reasons.push(...boundaryCheck.violations.map(v => v.reason));
    }

    // Check explicit escalation triggers
    const triggerCheck = checkEscalationTriggers(message);
    if (triggerCheck.shouldEscalate) {
        reasons.push(triggerCheck.reason);
    }

    // Check conversation context for repeated boundary crossing
    if (conversationContext.boundaryViolations >= 2) {
        reasons.push('Multiple boundary violations in conversation');
    }

    return {
        shouldEscalate: reasons.length > 0,
        reasons,
        priority: triggerCheck.priority || 'medium'
    };
}

/**
 * Log escalation to database
 */
export function logEscalation(phone, reason, triggerMessage) {
    try {
        const db = getDatabase();

        const stmt = db.prepare(`
      INSERT INTO escalations (phone, reason, trigger_message)
      VALUES (?, ?, ?)
    `);

        const result = stmt.run(phone, reason, triggerMessage);

        console.log(`📤 Escalation logged for ${phone}: ${reason}`);

        return {
            success: true,
            escalationId: result.lastInsertRowid
        };
    } catch (error) {
        console.error('❌ Failed to log escalation:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Get escalation history for a phone number
 */
export function getEscalationHistory(phone) {
    try {
        const db = getDatabase();

        const stmt = db.prepare(`
      SELECT * FROM escalations
      WHERE phone = ?
      ORDER BY escalated_at DESC
    `);

        return stmt.all(phone);
    } catch (error) {
        console.error('❌ Failed to get escalation history:', error);
        return [];
    }
}

/**
 * Mark escalation as resolved
 */
export function resolveEscalation(escalationId) {
    try {
        const db = getDatabase();

        const stmt = db.prepare(`
      UPDATE escalations
      SET resolved = 1
      WHERE id = ?
    `);

        stmt.run(escalationId);

        console.log(`✅ Escalation ${escalationId} marked as resolved`);
        return true;
    } catch (error) {
        console.error('❌ Failed to resolve escalation:', error);
        return false;
    }
}

/**
 * Get appropriate escalation response message
 */
export function getEscalationResponse(reason, priority = 'medium') {
    // Check if user explicitly requested Mr. Kelvin
    if (reason.toLowerCase().includes('requested direct contact')) {
        return ESCALATION.requestedDirectly;
    }

    // Check if urgent
    if (priority === 'high') {
        return ESCALATION.urgent;
    }

    // Default escalation message
    return ESCALATION.standard;
}

/**
 * Notify about escalation (console for MVP, extend to SMS/email later)
 */
export function notifyEscalation(phone, reason, message, priority = 'medium') {
    const urgencyFlag = priority === 'high' ? '🚨 URGENT' : '📢';

    console.log('\n' + '='.repeat(60));
    console.log(`${urgencyFlag} ESCALATION REQUIRED`);
    console.log('='.repeat(60));
    console.log(`Phone: ${phone}`);
    console.log(`Priority: ${priority.toUpperCase()}`);
    console.log(`Reason: ${reason}`);
    console.log(`Message: "${message}"`);
    console.log(`Time: ${new Date().toISOString()}`);
    console.log('='.repeat(60) + '\n');

    // TODO: Implement SMS/email notification
    // Example: sendSMS(ESCALATION_CONTACT, `New escalation from ${phone}: ${reason}`);

    return true;
}

/**
 * Get pending escalations
 */
export function getPendingEscalations() {
    try {
        const db = getDatabase();

        const stmt = db.prepare(`
      SELECT e.*, l.name, l.project_type, l.location
      FROM escalations e
      LEFT JOIN leads l ON e.phone = l.phone
      WHERE e.resolved = 0
      ORDER BY e.escalated_at DESC
    `);

        return stmt.all();
    } catch (error) {
        console.error('❌ Failed to get pending escalations:', error);
        return [];
    }
}

export default {
    shouldEscalate,
    logEscalation,
    getEscalationHistory,
    resolveEscalation,
    getEscalationResponse,
    notifyEscalation,
    getPendingEscalations
};
