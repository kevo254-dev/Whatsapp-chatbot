/**
 * Construction Knowledge Base for Kenyan Context
 * 
 * Provides general, non-binding information about construction projects,
 * processes, and industry standards in Kenya.
 */

export const PROJECT_TYPES = {
    residential: {
        name: "Residential Construction",
        description: "Single-family homes, townhouses, and residential units",
        examples: [
            "3-bedroom bungalows",
            "4-bedroom maisonettes",
            "Modern villas",
            "Residential extensions"
        ]
    },

    commercial: {
        name: "Commercial Construction",
        description: "Office buildings, retail spaces, and commercial properties",
        examples: [
            "Office buildings",
            "Retail shops",
            "Showrooms",
            "Warehouses"
        ]
    },

    apartments: {
        name: "Apartment Developments",
        description: "Multi-unit residential buildings",
        examples: [
            "Studio apartments",
            "1-2 bedroom units",
            "Luxury apartment complexes",
            "Mixed-use developments"
        ]
    },

    mixedUse: {
        name: "Mixed-Use Developments",
        description: "Combined residential and commercial spaces",
        examples: [
            "Ground floor retail with residential above",
            "Office and apartment complexes",
            "Community centers with housing"
        ]
    }
};

export const PROJECT_PHASES = {
    phases: [
        {
            name: "Concept & Consultation",
            description: "Initial discussions, site assessment, and feasibility studies",
            typical: "Understanding client needs and project viability"
        },
        {
            name: "Design & Planning",
            description: "Architectural designs, structural engineering, and planning",
            typical: "Working with architects and engineers for detailed drawings"
        },
        {
            name: "Approvals",
            description: "County approvals, NCA registration, and permits",
            typical: "Varies by county - includes building permits and environmental clearances"
        },
        {
            name: "Construction",
            description: "Site preparation, foundation, structure, and finishing",
            typical: "Actual building work with quality control and project management"
        },
        {
            name: "Handover",
            description: "Final inspections, occupancy permits, and project completion",
            typical: "Client walkthrough and final documentation"
        }
    ]
};

export const KENYAN_APPROVALS = {
    disclaimer: "General information only - not legal or professional advice",

    typical: [
        {
            authority: "County Government",
            requirement: "Building permit and development approval",
            note: "Requirements vary by county"
        },
        {
            authority: "NCA (National Construction Authority)",
            requirement: "Contractor and consultant registration",
            note: "For professional construction work"
        },
        {
            authority: "NEMA",
            requirement: "Environmental impact assessment (if required)",
            note: "Depends on project size and location"
        },
        {
            authority: "Water & Sewer",
            requirement: "Connection approvals",
            note: "Utility-specific applications"
        }
    ],

    caveat: "Specific requirements depend on project location, size, and type. Professional consultants guide this process."
};

export const TYPICAL_TIMELINES = {
    disclaimer: "Examples only - actual timelines vary based on project complexity, approvals, and site conditions",

    examples: [
        {
            project: "3-bedroom bungalow",
            approximate: "6-9 months (after approvals)",
            factors: "Weather, material availability, design complexity"
        },
        {
            project: "4-bedroom maisonette",
            approximate: "9-12 months (after approvals)",
            factors: "Multi-story work, finishes, site conditions"
        },
        {
            project: "10-unit apartment block",
            approximate: "12-18 months (after approvals)",
            factors: "Scale, amenities, county requirements"
        },
        {
            project: "Commercial building",
            approximate: "12-24 months (after approvals)",
            factors: "Specifications, size, tenant requirements"
        }
    ],

    note: "Approval processes typically add 2-4 months depending on county efficiency"
};

/**
 * Get information about a project type
 */
export function getProjectTypeInfo(type) {
    const normalized = type.toLowerCase().replace(/[_\s-]/g, '');

    if (normalized.includes('apartment') || normalized.includes('flat')) {
        return PROJECT_TYPES.apartments;
    }
    if (normalized.includes('commercial') || normalized.includes('office') || normalized.includes('retail')) {
        return PROJECT_TYPES.commercial;
    }
    if (normalized.includes('mixed')) {
        return PROJECT_TYPES.mixedUse;
    }
    if (normalized.includes('residential') || normalized.includes('house') || normalized.includes('home')) {
        return PROJECT_TYPES.residential;
    }

    return null;
}

/**
 * Get general project phase information
 */
export function getProjectPhases() {
    return PROJECT_PHASES.phases.map(phase =>
        `${phase.name}: ${phase.description}`
    ).join('\n');
}

export default {
    PROJECT_TYPES,
    PROJECT_PHASES,
    KENYAN_APPROVALS,
    TYPICAL_TIMELINES,
    getProjectTypeInfo,
    getProjectPhases
};
