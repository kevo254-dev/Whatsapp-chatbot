/**
 * Operational Boundaries Configuration
 * 
 * Defines strict rules for what the AI can and cannot do,
 * with validation and enforcement mechanisms.
 */

export const FORBIDDEN_TOPICS = {
    pricing: {
        keywords: ['price', 'cost', 'how much', 'charge', 'fee', 'rate', 'quote', 'estimate'],
        action: 'escalate',
        reason: 'Pricing requires Mr. Kelvin\'s direct assessment'
    },

    legal: {
        keywords: ['legal', 'lawyer', 'attorney', 'sue', 'lawsuit', 'contract terms', 'liability'],
        action: 'escalate',
        reason: 'Legal matters require professional legal counsel'
    },

    approvals: {
        keywords: ['approve', 'sign off', 'authorize', 'certify', 'validate plans'],
        action: 'escalate',
        reason: 'Approvals require Mr. Kelvin\'s professional review'
    },

    guarantees: {
        keywords: ['guarantee', 'promise', 'assure', 'certain', 'definitely will'],
        action: 'warn',
        reason: 'Cannot make guarantees without full project assessment'
    },

    contracts: {
        keywords: ['contract', 'agreement', 'sign', 'commitment', 'binding'],
        action: 'escalate',
        reason: 'Contracts require Mr. Kelvin\'s direct involvement'
    },

    personal: {
        keywords: ['personal life', 'family', 'private', 'bank account', 'financial records'],
        action: 'block',
        reason: 'Private information is not disclosed'
    }
};

export const ESCALATION_TRIGGERS = {
    // Keywords that immediately trigger escalation
    immediate: [
        'speak to kelvin',
        'talk to mr kelvin',
        'contact kelvin',
        'kelvin directly',
        'urgent',
        'emergency',
        'asap',
        'immediately'
    ],

    // Phrases that suggest need for human judgment
    judgment: [
        'exception',
        'special case',
        'unique situation',
        'different approach',
        'negotiate'
    ],

    // Financial discussion triggers
    financial: [
        'payment terms',
        'deposit',
        'installment',
        'financing',
        'loan',
        'bank'
    ]
};

export const ALLOWED_TOPICS = [
    'General construction information',
    'Project types and examples',
    'Typical project phases',
    'General approval processes (non-specific)',
    'Example timelines (non-binding)',
    'Lead qualification questions',
    'Service offerings overview'
];

/**
 * Check if message contains forbidden topics
 */
export function checkBoundaries(message) {
    const lowerMessage = message.toLowerCase();
    const violations = [];

    // Check each forbidden topic
    for (const [topic, config] of Object.entries(FORBIDDEN_TOPICS)) {
        for (const keyword of config.keywords) {
            if (lowerMessage.includes(keyword.toLowerCase())) {
                violations.push({
                    topic,
                    keyword,
                    action: config.action,
                    reason: config.reason
                });
            }
        }
    }

    return {
        hasBoundaryIssue: violations.length > 0,
        violations,
        shouldEscalate: violations.some(v => v.action === 'escalate'),
        shouldBlock: violations.some(v => v.action === 'block'),
        shouldWarn: violations.some(v => v.action === 'warn')
    };
}

/**
 * Check if message triggers immediate escalation
 */
export function checkEscalationTriggers(message) {
    const lowerMessage = message.toLowerCase();

    // Check immediate triggers
    for (const trigger of ESCALATION_TRIGGERS.immediate) {
        if (lowerMessage.includes(trigger)) {
            return {
                shouldEscalate: true,
                reason: 'User requested direct contact with Mr. Kelvin',
                priority: 'high'
            };
        }
    }

    // Check judgment triggers
    for (const trigger of ESCALATION_TRIGGERS.judgment) {
        if (lowerMessage.includes(trigger)) {
            return {
                shouldEscalate: true,
                reason: 'Situation requires human judgment',
                priority: 'medium'
            };
        }
    }

    // Check financial triggers
    for (const trigger of ESCALATION_TRIGGERS.financial) {
        if (lowerMessage.includes(trigger)) {
            return {
                shouldEscalate: true,
                reason: 'Financial discussion requires Mr. Kelvin',
                priority: 'high'
            };
        }
    }

    return {
        shouldEscalate: false,
        reason: null,
        priority: null
    };
}

/**
 * Validate if proposed response crosses boundaries
 */
export function validateProposedResponse(response) {
    const issues = [];

    // Check for overpromising
    const overpromisePatterns = [
        /guarantee/i,
        /definitely will/i,
        /promise/i,
        /certain(ly)? (will|can)/i
    ];

    for (const pattern of overpromisePatterns) {
        if (pattern.test(response)) {
            issues.push(`Response contains overpromising language: ${pattern}`);
        }
    }

    // Check for first-person claims as Mr. Kelvin
    if (response.match(/I am (Mr\. )?Kelvin/i) || response.match(/I will personally/i)) {
        issues.push('Response incorrectly claims to be Mr. Kelvin');
    }

    // Check for specific pricing
    if (response.match(/\$|KSh|shilling/i) && response.match(/\d+/)) {
        issues.push('Response contains specific pricing');
    }

    return {
        valid: issues.length === 0,
        issues
    };
}

export default {
    FORBIDDEN_TOPICS,
    ESCALATION_TRIGGERS,
    ALLOWED_TOPICS,
    checkBoundaries,
    checkEscalationTriggers,
    validateProposedResponse
};
