import { useQuery } from '@tanstack/react-query';
import * as api from '@/api/checkdash';
import { generateDemoData } from '../data/demoDataGenerator';

const DEMO_MODE = true; // Toggle this or use env

// Helpers to simulate async delay
const fetchDemoData = async (filters: any) => {
    await new Promise(r => setTimeout(r, 600)); // 600ms network delay
    return generateDemoData(filters);
};

export const useCheckdashOverview = (filters: any) => {
    return useQuery({
        queryKey: ['checkdash', 'overview', filters],
        queryFn: async () => {
            if (DEMO_MODE) {
                const data = await fetchDemoData(filters);
                return data.overview;
            }
            return api.getOverview(filters);
        },
        staleTime: 5 * 60 * 1000,
        keepPreviousData: true
    });
};

export const useCheckdashWelders = (filters: any) => {
    return useQuery({
        queryKey: ['checkdash', 'welders', filters],
        queryFn: async () => {
            if (DEMO_MODE) {
                const data = await fetchDemoData(filters);
                return data.welders;
            }
            return api.getWelders(filters);
        },
        staleTime: 5 * 60 * 1000,
        keepPreviousData: true
    });
};

export const useCheckdashSections = (filters: any) => {
    return useQuery({
        queryKey: ['checkdash', 'sections', filters],
        queryFn: async () => {
            if (DEMO_MODE) {
                const data = await fetchDemoData(filters);
                return data.sections;
            }
            return api.getSections(filters);
        },
        staleTime: 5 * 60 * 1000
    });
};

// ... other hooks (params, scatter) would need similar updates or mocks if used
// For now, focusing on the main 3 endpoints + occurrences

export const useCheckdashHeatmap = (filters: any) => {
    return useQuery({
        queryKey: ['checkdash', 'heatmap', filters],
        queryFn: async () => {
            if (DEMO_MODE) {
                const data = await fetchDemoData(filters);
                return data.heatmap;
            }
            return null;
        },
        staleTime: 5 * 60 * 1000
    });
};



export const useCheckdashPareto = (filters: any) => {
    return useQuery({
        queryKey: ['checkdash', 'pareto', filters],
        queryFn: async () => {
            if (DEMO_MODE) {
                const data = await fetchDemoData(filters);
                return data.pareto;
            }
            return null;
        },
        staleTime: 5 * 60 * 1000
    });
};

export const useCheckdashTrend = (filters: any) => {
    return useQuery({
        queryKey: ['checkdash', 'trend', filters],
        queryFn: async () => {
            if (DEMO_MODE) {
                const data = await fetchDemoData(filters);
                return data.trend;
            }
            return null;
        },
        staleTime: 5 * 60 * 1000
    });
};

export const useCheckdashOccurrences = (filters: any) => {
    return useQuery({
        queryKey: ['checkdash', 'occurrences', filters],
        queryFn: async () => {
            if (DEMO_MODE) {
                const data = await fetchDemoData(filters);
                // Filter the generated checksheets based on drilldown context
                let items = data.checksheets;

                // 1. Welder Filter
                if (filters.welder_name) {
                    items = items.filter(c => c.welder === filters.welder_name);
                }

                // 2. Section Filter (Harder in list view, need to see if ANY section failed? or just filter checksheets containing failed section?)
                // API usually filters for checksheets that have an answer in that section...
                // Our DrilldownContent lists checksheets.
                if (filters.section_key) {
                    // Find checksheets where this section matches criteria?
                    // Usually drilldown from section compliance means "Show me checksheets where SXX failed"??
                    // Or just "Show me SXX history"?
                    // Let's assume fails if status is NOT_OK
                    items = items.filter(c => c.sections.find(s => s.key === filters.section_key || s.label === filters.section_key));
                }

                if (filters.date) {
                    items = items.filter(c => c.date === filters.date);
                }

                if (filters.defect_type) {
                    // Filter checksheets having this defect
                    items = items.filter(c =>
                        c.sections.some(s => s.questions.some(q => q.remark === filters.defect_type))
                    );
                }

                if (filters.has_defects) {
                    items = items.filter(c => c.status === 'Failed');
                }

                return { items };
            }
            return api.getOccurrences(filters);
        },
        keepPreviousData: true
    });
};

export const useChecksheetSnapshot = (id: number | null) => {
    return useQuery({
        queryKey: ['checkdash', 'snapshot', id],
        queryFn: () => api.getChecksheetSnapshot(id!),
        enabled: !!id,
        staleTime: Infinity
    });
};
// ... existing code

export const useCheckdashInsights = () => {
    return useQuery({
        queryKey: ['checkdash', 'insights'],
        queryFn: async () => {
            if (DEMO_MODE) {
                // Use default filters or passed ones? Generator needs filters obj
                const data = await fetchDemoData({});
                return data.insights;
            }
            return api.getInsights();
        },
        staleTime: 5 * 60 * 1000
    });
};
