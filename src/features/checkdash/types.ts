export interface WelderSummary {
    id: string;
    name: string;
    station: string;
    totalJobs: number;
    completedJobs: number;
    defectRate: number; // percentage
    dpu: number; // defects per unit
    efficiency: number; // percentage
    topDefect: string;
}

export interface SectionSummary {
    id: string;
    name: string;
    totalChecks: number;
    passedChecks: number;
    failedChecks: number;
    complianceRate: number; // percentage
}

export interface KPI {
    label: string;
    value: string;
    trend: number;
    isPositive: boolean;
    subtext: string;
}
