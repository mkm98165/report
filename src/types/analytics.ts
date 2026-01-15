export interface PlantSummary {
    total_jobs_created: number;
    total_jobs_completed: number;
    jobs_in_progress: number;
    jobs_with_issues: number;
    nok_jobs_count: number;
    rework_count: number;
    ok_rate?: number;   // percentage
    nok_rate?: number;  // percentage
}

export interface JobsPerDayPoint {
    date: string;           // ISO date
    jobs_completed: number; // Total
    jobs_started?: number;
    [key: string]: string | number | undefined; // Allow dynamic line names
}

export interface IssuesPerDayPoint {
    date: string;
    issues_count: number;
    major_issues_count: number;
}

export interface WorkAreaSummary {
    work_area_id: number;
    work_area_name: string;
    jobs_completed: number;
    jobs_in_progress: number;
    nok_jobs: number;
    issues_count: number;
    major_issues_count: number;
    average_cycle_time_hours?: number;
}

export interface IssueSeverityDistribution {
    minor: number;
    medium: number;
    major: number;
}

export interface DateRange {
    from: string; // YYYY-MM-DD
    to: string;   // YYYY-MM-DD
}

export interface MachineStat {
    machine_name: string;
    load: number;
    efficiency: number;
    output: number;
}

export interface DefectStat {
    type: string;
    count: number;
}
