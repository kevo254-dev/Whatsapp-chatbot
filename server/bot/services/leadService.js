/**
 * Lead Service
 * 
 * Manages lead qualification, capture, and storage in the database.
 */

import { getDatabase } from '../database/db.js';

/**
 * Create or update lead in database
 */
export function saveOrUpdateLead(leadData) {
    try {
        const db = getDatabase();

        // Check if lead exists
        const existing = db.prepare('SELECT * FROM leads WHERE phone = ?').get(leadData.phone);

        if (existing) {
            // Update existing lead
            const stmt = db.prepare(`
        UPDATE leads
        SET name = COALESCE(?, name),
            project_type = COALESCE(?, project_type),
            location = COALESCE(?, location),
            budget_range = COALESCE(?, budget_range),
            timeline = COALESCE(?, timeline),
            status = COALESCE(?, status),
            notes = COALESCE(?, notes),
            updated_at = CURRENT_TIMESTAMP
        WHERE phone = ?
      `);

            stmt.run(
                leadData.name || null,
                leadData.project_type || null,
                leadData.location || null,
                leadData.budget_range || null,
                leadData.timeline || null,
                leadData.status || null,
                leadData.notes || null,
                leadData.phone
            );

            console.log(`📝 Updated lead for ${leadData.phone}`);
        } else {
            // Create new lead
            const stmt = db.prepare(`
        INSERT INTO leads (phone, name, project_type, location, budget_range, timeline, status, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

            stmt.run(
                leadData.phone,
                leadData.name || null,
                leadData.project_type || null,
                leadData.location || null,
                leadData.budget_range || null,
                leadData.timeline || null,
                leadData.status || 'New',
                leadData.notes || null
            );

            console.log(`✨ Created new lead for ${leadData.phone}`);
        }

        return { success: true };
    } catch (error) {
        console.error('❌ Failed to save lead:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get lead by phone number
 */
export function getLead(phone) {
    try {
        const db = getDatabase();
        const stmt = db.prepare('SELECT * FROM leads WHERE phone = ?');
        return stmt.get(phone);
    } catch (error) {
        console.error('❌ Failed to get lead:', error);
        return null;
    }
}

/**
 * Get all leads with optional status filter
 */
export function getAllLeads(status = null) {
    try {
        const db = getDatabase();

        if (status) {
            const stmt = db.prepare('SELECT * FROM leads WHERE status = ? ORDER BY updated_at DESC');
            return stmt.all(status);
        } else {
            const stmt = db.prepare('SELECT * FROM leads ORDER BY updated_at DESC');
            return stmt.all();
        }
    } catch (error) {
        console.error('❌ Failed to get leads:', error);
        return [];
    }
}

/**
 * Extract lead information from conversation context
 */
export function extractLeadInfo(messages) {
    const leadInfo = {
        project_type: null,
        location: null,
        budget_range: null,
        timeline: null,
    };

    // Simple keyword extraction (can be enhanced with NLP)
    const allMessages = messages.join(' ').toLowerCase();

    // Detect project type
    if (allMessages.includes('house') || allMessages.includes('home') || allMessages.includes('residential')) {
        leadInfo.project_type = 'Residential';
    } else if (allMessages.includes('apartment') || allMessages.includes('flat')) {
        leadInfo.project_type = 'Apartments';
    } else if (allMessages.includes('commercial') || allMessages.includes('office') || allMessages.includes('shop')) {
        leadInfo.project_type = 'Commercial';
    }

    // Detect location (Kenya counties - simplified)
    const counties = ['nairobi', 'mombasa', 'kisumu', 'nakuru', 'eldoret', 'thika', 'kitui', 'machakos', 'kiambu'];
    for (const county of counties) {
        if (allMessages.includes(county)) {
            leadInfo.location = county.charAt(0).toUpperCase() + county.slice(1);
            break;
        }
    }

    // Detect budget mention
    if (allMessages.match(/\d+\s*(million|m|k)/i)) {
        const match = allMessages.match(/(\d+)\s*(million|m|k)/i);
        if (match) {
            leadInfo.budget_range = `~${match[0]}`;
        }
    }

    // Detect timeline
    if (allMessages.includes('soon') || allMessages.includes('immediately') || allMessages.includes('asap')) {
        leadInfo.timeline = 'Immediate';
    } else if (allMessages.match(/\d+\s*(month|year)/i)) {
        const match = allMessages.match(/(\d+)\s*(month|year)/i);
        if (match) {
            leadInfo.timeline = `Within ${match[0]}`;
        }
    }

    return leadInfo;
}

/**
 * Determine qualification status based on lead data
 */
export function assessQualification(lead) {
    let score = 0;

    if (lead.name) score += 1;
    if (lead.project_type) score += 1;
    if (lead.location) score += 1;
    if (lead.budget_range) score += 1;
    if (lead.timeline) score += 1;

    if (score >= 4) return 'Qualified';
    if (score >= 2) return 'Partially Qualified';
    return 'New';
}

/**
 * Generate conversation summary for a lead
 */
export function generateLeadSummary(lead, conversationCount) {
    const parts = [];

    if (lead.name) parts.push(`Name: ${lead.name}`);
    if (lead.project_type) parts.push(`Project: ${lead.project_type}`);
    if (lead.location) parts.push(`Location: ${lead.location}`);
    if (lead.budget_range) parts.push(`Budget: ${lead.budget_range}`);
    if (lead.timeline) parts.push(`Timeline: ${lead.timeline}`);

    parts.push(`Status: ${lead.status}`);
    parts.push(`Messages: ${conversationCount}`);

    return parts.join(' | ');
}

/**
 * Get leads that need follow-up (no activity in X days)
 */
export function getStaleLeads(daysInactive = 7) {
    try {
        const db = getDatabase();

        const stmt = db.prepare(`
      SELECT * FROM leads
      WHERE status != 'Closed'
      AND datetime(updated_at) < datetime('now', '-${daysInactive} days')
      ORDER BY updated_at DESC
    `);

        return stmt.all();
    } catch (error) {
        console.error('❌ Failed to get stale leads:', error);
        return [];
    }
}

export default {
    saveOrUpdateLead,
    getLead,
    getAllLeads,
    extractLeadInfo,
    assessQualification,
    generateLeadSummary,
    getStaleLeads
};
