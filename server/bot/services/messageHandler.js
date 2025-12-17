/**
 * Message Handler
 * 
 * Orchestrates incoming message processing, response generation,
 * and conversation management.
 */

import { generateResponse, validateResponse } from '../ai/responseGenerator.js';
import {
    saveMessage,
    getUserState,
    updateUserState,
    isFirstTimeUser,
    markAsGreeted,
    getConversationHistory,
    countBoundaryViolations
} from '../ai/conversationManager.js';
import {
    saveOrUpdateLead,
    getLead,
    extractLeadInfo,
    assessQualification
} from '../services/leadService.js';
import {
    logEscalation,
    getEscalationResponse,
    notifyEscalation
} from '../services/escalationService.js';

/**
 * Process incoming WhatsApp message
 */
export async function handleMessage(phone, messageText, userName = null) {
    try {
        console.log(`\n📨 Message from ${phone}: "${messageText}"`);

        // Save incoming message
        await saveMessage(phone, messageText, 'user');

        // Get user state and conversation context
        const userState = getUserState(phone);
        const isFirstTime = isFirstTimeUser(phone);
        const conversationHistory = getConversationHistory(phone, 10);
        const leadData = getLead(phone) || { phone };
        const boundaryViolations = countBoundaryViolations(phone);

        // Build context for response generator
        const context = {
            isFirstTime,
            conversationHistory,
            leadData,
            userState,
            boundaryViolations
        };

        // Generate response
        const result = await generateResponse(messageText, context);

        // Validate response
        const validation = validateResponse(result.response);
        if (!validation.valid) {
            console.error('⚠️ Response validation failed:', validation.issues);
            result.response = "I apologize, I need to get Mr. Kelvin's input on this.\n\nHe will follow up with you shortly.";
            result.action = 'escalate';
        }

        // Handle different actions
        switch (result.action) {
            case 'greet':
                await markAsGreeted(phone);
                break;

            case 'escalate':
            case 'qualified_escalate':
                await handleEscalation(phone, messageText, result);
                if (result.action === 'qualified_escalate') {
                    // Mark lead as qualified and escalated
                    await saveOrUpdateLead({
                        ...leadData,
                        status: 'Qualified',
                        notes: 'Auto-qualified and escalated after complete info captured'
                    });
                }
                break;

            case 'qualify':
                await handleQualification(phone, messageText, userName, leadData, result);
                break;

            case 'boundary_warning':
                // Track boundary violation
                await updateUserState(phone, {
                    context: { ...userState.context, boundaryWarning: true }
                });
                break;
        }

        // Save bot response
        await saveMessage(phone, result.response, 'bot');

        console.log(`🤖 Bot response: "${result.response.substring(0, 100)}..."`);

        return {
            success: true,
            response: result.response,
            action: result.action
        };

    } catch (error) {
        console.error('❌ Error handling message:', error);

        // Fallback response
        const fallbackResponse =
            "I apologize for the inconvenience. Please allow me to forward your message to Mr. Kelvin directly.\n\n" +
            "He will reach out to you shortly.";

        await saveMessage(phone, fallbackResponse, 'bot');
        await logEscalation(phone, 'System error during message processing', messageText);

        return {
            success: false,
            response: fallbackResponse,
            error: error.message
        };
    }
}

/**
 * Handle escalation process
 */
async function handleEscalation(phone, message, result) {
    const reasons = result.escalationReasons?.join(', ') || 'Manual escalation';
    const priority = result.priority || 'medium';

    // Log to database
    await logEscalation(phone, reasons, message);

    // Notify (console for now, extend to SMS/email)
    notifyEscalation(phone, reasons, message, priority);

    // Update lead status
    const lead = getLead(phone) || { phone };
    await saveOrUpdateLead({
        ...lead,
        status: 'Escalated',
        notes: reasons
    });
}

/**
 * Handle lead qualification updates
 */
async function handleQualification(phone, message, userName, currentLeadData, result) {
    // Extract new information from message
    const recentMessages = getConversationHistory(phone, 5).map(m => m.message);
    const extractedInfo = extractLeadInfo(recentMessages);

    // Merge with existing lead data
    const updatedLead = {
        phone,
        name: userName || currentLeadData.name,
        project_type: extractedInfo.project_type || currentLeadData.project_type,
        location: extractedInfo.location || currentLeadData.location,
        budget_range: extractedInfo.budget_range || currentLeadData.budget_range,
        timeline: extractedInfo.timeline || currentLeadData.timeline,
        status: assessQualification({
            ...currentLeadData,
            ...extractedInfo
        })
    };

    // Save to database
    await saveOrUpdateLead(updatedLead);

    // Update user state
    await updateUserState(phone, {
        qualification_step: result.qualificationStep || 0
    });

    console.log(`📊 Lead updated: ${JSON.stringify(updatedLead, null, 2)}`);
}

/**
 * Handle out-of-hours messages
 */
export function isBusinessHours() {
    const now = new Date();
    const hour = now.getHours();

    const startHour = parseInt(process.env.BUSINESS_START_HOUR || '8');
    const endHour = parseInt(process.env.BUSINESS_END_HOUR || '18');

    return hour >= startHour && hour < endHour;
}

export default {
    handleMessage,
    isBusinessHours
};
