import { JobStage } from "@/types/jobs";

/**
 * Normalizes the response from job stages API to ensure it's always an array of JobStage.
 * Handles:
 * - Array: [Stage, Stage]
 * - Object with items: { items: [Stage, Stage] }
 * - Object with stages: { stages: [Stage, Stage] }
 * - Null/Undefined -> []
 */
export function normalizeStages(raw: any): JobStage[] {
    if (!raw) return [];

    if (Array.isArray(raw)) {
        return raw as JobStage[];
    }

    if (raw.items && Array.isArray(raw.items)) {
        return raw.items as JobStage[];
    }

    if (raw.stages && Array.isArray(raw.stages)) {
        return raw.stages as JobStage[];
    }

    // If it's an object but doesn't have known array properties, return empty array
    // to prevent crashes.
    console.warn("Unexpected stages data format:", raw);
    return [];
}
