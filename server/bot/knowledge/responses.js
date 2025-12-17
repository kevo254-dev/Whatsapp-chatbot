/**
 * Pre-defined Response Templates
 * 
 * Standard responses for common scenarios in WhatsApp conversations
 */

export const GREETINGS = {
    default: "Hello, you've reached the official AI assistant for Mr. Kelvin Karani.\n\nHow may I assist you today?",

    returning: "Welcome back! How may I assist you today?",
};

export const GENERAL_INQUIRIES = {
    services:
        "Mr. Kelvin Karani specializes in:\n\n" +
        "• Residential construction\n" +
        "• Commercial construction\n" +
        "• Apartment developments\n" +
        "• Real estate development\n\n" +
        "What type of project are you considering?",

    process:
        "A typical construction project goes through these phases:\n\n" +
        "1. Concept & Consultation\n" +
        "2. Design & Planning\n" +
        "3. Approvals\n" +
        "4. Construction\n" +
        "5. Handover\n\n" +
        "Each project is unique and timelines vary based on complexity and requirements.",

    location:
        "Mr. Kelvin operates primarily in Kenya, working with county governments and local authorities across different regions.\n\n" +
        "Where is your project located?",
};

export const QUALIFICATION_QUESTIONS = {
    projectType: "What type of project are you planning? (e.g., residential home, commercial building, apartments)",

    location: "Where will the project be located?",

    budget: "What is your estimated budget range for this project?\n\n" +
        "(This helps us understand the project scope - no exact figures needed at this stage)",

    timeline: "When are you looking to start this project?",

    additionalInfo: "Is there anything specific about your project you'd like to share?",
};

export const BOUNDARY_RESPONSES = {
    pricing:
        "I cannot provide specific pricing or cost estimates.\n\n" +
        "Project costs vary significantly based on design, materials, location, and specifications.\n\n" +
        "Let me forward your inquiry to Mr. Kelvin for detailed discussion.",

    legal:
        "I cannot provide legal advice.\n\n" +
        "For legal matters related to construction, property, or contracts, Mr. Kelvin can recommend qualified legal professionals.\n\n" +
        "Shall I escalate this to him?",

    approvals:
        "I cannot approve drawings, plans, or documents.\n\n" +
        "These require professional review by Mr. Kelvin and the relevant consultants.\n\n" +
        "I'll forward this to Mr. Kelvin for his attention.",

    guarantees:
        "I cannot provide guarantees on timelines, costs, or specific outcomes.\n\n" +
        "Each project is unique and depends on many factors including design complexity, approvals, weather, and material availability.\n\n" +
        "Mr. Kelvin discusses these details directly with clients after initial assessment.",

    contracts:
        "Contract discussions require Mr. Kelvin's direct involvement.\n\n" +
        "Let me forward your message to him for follow-up.",
};

export const ESCALATION = {
    standard:
        "Thank you for the details.\n\n" +
        "This requires Mr. Kelvin's direct attention.\n\n" +
        "Your message has been forwarded, and he will follow up shortly.",

    urgent:
        "I understand this is urgent.\n\n" +
        "I've marked this for Mr. Kelvin's immediate attention.\n\n" +
        "He will reach out to you as soon as possible.",

    requestedDirectly:
        "Certainly, I'll connect you with Mr. Kelvin.\n\n" +
        "He will follow up with you shortly.",
};

export const ACKNOWLEDGMENTS = {
    infoReceived: "Thank you for that information.",

    noted: "Noted, thank you.",

    understood: "Understood.",
};

export const CLARIFICATIONS = {
    didntUnderstand: "I didn't quite understand that. Could you please rephrase?",

    needMoreInfo: "Could you provide a bit more information about that?",

    whichAspect: "Which aspect would you like to know more about?",
};

export const BUSINESS_HOURS = {
    outsideHours:
        "Thank you for your message.\n\n" +
        "You've reached us outside business hours. Your message has been logged and we'll respond during business hours (8 AM - 6 PM EAT).\n\n" +
        "For urgent matters, your message will be forwarded to Mr. Kelvin.",
};

/**
 * Get appropriate response template based on context
 */
export function getResponse(category, type = 'default') {
    const templates = {
        greeting: GREETINGS,
        general: GENERAL_INQUIRIES,
        qualification: QUALIFICATION_QUESTIONS,
        boundary: BOUNDARY_RESPONSES,
        escalation: ESCALATION,
        acknowledgment: ACKNOWLEDGMENTS,
        clarification: CLARIFICATIONS,
        hours: BUSINESS_HOURS,
    };

    const categoryTemplates = templates[category];
    if (!categoryTemplates) return null;

    return categoryTemplates[type] || null;
}

export default {
    GREETINGS,
    GENERAL_INQUIRIES,
    QUALIFICATION_QUESTIONS,
    BOUNDARY_RESPONSES,
    ESCALATION,
    ACKNOWLEDGMENTS,
    CLARIFICATIONS,
    BUSINESS_HOURS,
    getResponse
};
