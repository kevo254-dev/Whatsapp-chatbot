/**
 * AI Response Generator
 * 
 * Generates contextual responses based on user messages,
 * conversation history, and persona guidelines.
 */

import { DEFAULT_GREETING } from './persona.js';
import { getResponse } from '../knowledge/responses.js';
import { getProjectTypeInfo, getProjectPhases } from '../knowledge/construction.js';
import { checkBoundaries, validateProposedResponse } from '../config/boundaries.js';
import { shouldEscalate } from '../services/escalationService.js';
import { extractLeadInfo } from '../services/leadService.js';

/**
 * Generate response for a user message
 */
export async function generateResponse(message, context) {
    const {
        isFirstTime,
        conversationHistory = [],
        leadData = {},
        userState = {}
    } = context;

    // First time user gets greeting
    if (isFirstTime) {
        return {
            response: DEFAULT_GREETING,
            shouldContinue: true,
            action: 'greet'
        };
    }

    const lowerMessage = message.toLowerCase().trim();

    // Check if should escalate
    const escalationCheck = shouldEscalate(message, {
        boundaryViolations: context.boundaryViolations || 0
    });

    if (escalationCheck.shouldEscalate) {
        return {
            response: getResponse('escalation', 'standard'),
            shouldContinue: false,
            action: 'escalate',
            escalationReasons: escalationCheck.reasons,
            priority: escalationCheck.priority
        };
    }

    // Check boundaries
    const boundaryCheck = checkBoundaries(message);

    if (boundaryCheck.shouldBlock) {
        return {
            response: "I'm not able to discuss that topic.\n\nHow else may I assist you with your construction project?",
            shouldContinue: true,
            action: 'block'
        };
    }

    if (boundaryCheck.shouldWarn) {
        const violation = boundaryCheck.violations[0];
        const responseMap = {
            pricing: getResponse('boundary', 'pricing'),
            legal: getResponse('boundary', 'legal'),
            approvals: getResponse('boundary', 'approvals'),
            guarantees: getResponse('boundary', 'guarantees'),
            contracts: getResponse('boundary', 'contracts')
        };

        return {
            response: responseMap[violation.topic] || getResponse('boundary', 'pricing'),
            shouldContinue: false,
            action: 'boundary_warning'
        };
    }

    // Handle general inquiries
    if (matchesIntent(lowerMessage, ['service', 'what do you do', 'what does mr kelvin do', 'type of project'])) {
        return {
            response: getResponse('general', 'services'),
            shouldContinue: true,
            action: 'general_inquiry'
        };
    }

    if (matchesIntent(lowerMessage, ['process', 'how does it work', 'steps', 'phases'])) {
        return {
            response: getResponse('general', 'process'),
            shouldContinue: true,
            action: 'general_inquiry'
        };
    }

    if (matchesIntent(lowerMessage, ['location', 'where', 'area', 'region'])) {
        return {
            response: getResponse('general', 'location'),
            shouldContinue: true,
            action: 'general_inquiry'
        };
    }

    // Lead qualification flow
    const qualificationResponse = handleQualification(message, leadData, userState);
    if (qualificationResponse) {
        return qualificationResponse;
    }

    // Default: acknowledge and ask for more info
    return {
        response: "Thank you for reaching out.\n\n" +
            "To better assist you, could you tell me about the project you're planning?\n\n" +
            "For example: project type, location, or timeline",
        shouldContinue: true,
        action: 'default'
    };
}

/**
 * Handle lead qualification conversation
 */
function handleQualification(message, leadData, userState) {
    const step = userState.qualification_step || 0;

    // Progressive qualification based on what's missing
    if (!leadData.project_type && detectsProjectType(message)) {
        return {
            response: "Great! Where will this project be located?",
            shouldContinue: true,
            action: 'qualify',
            qualificationStep: step + 1
        };
    }

    if (leadData.project_type && !leadData.location && detectsLocation(message)) {
        return {
            response: "Thank you.\n\n" +
                "What is your estimated budget range for this project?\n\n" +
                "(This helps us understand the scope - no exact figures needed)",
            shouldContinue: true,
            action: 'qualify',
            qualificationStep: step + 1
        };
    }

    if (leadData.location && !leadData.budget_range && detectsBudget(message)) {
        return {
            response: "Understood.\n\n" +
                "When are you looking to start this project?",
            shouldContinue: true,
            action: 'qualify',
            qualificationStep: step + 1
        };
    }

    if (leadData.budget_range && !leadData.timeline && detectsTimeline(message)) {
        return {
            response: "Thank you for providing those details.\n\n" +
                "Based on your project requirements, let me forward this to Mr. Kelvin for a more detailed discussion.\n\n" +
                "He will reach out to you shortly to discuss your project further.",
            shouldContinue: false,
            action: 'qualified_escalate',
            qualificationStep: step + 1
        };
    }

    // Ask for missing critical info
    if (!leadData.project_type) {
        return {
            response: getResponse('qualification', 'projectType'),
            shouldContinue: true,
            action: 'qualify'
        };
    }

    return null;
}

/**
 * Match message against intent patterns
 */
function matchesIntent(message, patterns) {
    return patterns.some(pattern => message.includes(pattern.toLowerCase()));
}

/**
 * Detect if message mentions project type
 */
function detectsProjectType(message) {
    const types = ['house', 'home', 'apartment', 'commercial', 'office', 'building', 'shop', 'warehouse', 'villa', 'maisonette'];
    return types.some(type => message.toLowerCase().includes(type));
}

/**
 * Detect if message mentions location
 */
function detectsLocation(message) {
    const locations = ['nairobi', 'mombasa', 'kisumu', 'nakuru', 'eldoret', 'thika', 'kiambu', 'machakos', 'county', 'road', 'area'];
    return locations.some(loc => message.toLowerCase().includes(loc));
}

/**
 * Detect if message mentions budget
 */
function detectsBudget(message) {
    return message.match(/\d+/i) || message.toLowerCase().includes('million') ||
        message.toLowerCase().includes('budget') || message.toLowerCase().includes('ksh');
}

/**
 * Detect if message mentions timeline
 */
function detectsTimeline(message) {
    const timewords = ['month', 'year', 'soon', 'immediately', 'asap', 'urgent', 'start', 'begin', 'commence'];
    return timewords.some(word => message.toLowerCase().includes(word));
}

/**
 * Validate generated response before sending
 */
export function validateResponse(response) {
    return validateProposedResponse(response);
}

export default {
    generateResponse,
    validateResponse
};
