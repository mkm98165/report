export type IssueLevel = "MINOR" | "MEDIUM" | "MAJOR";
export type IssueStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED";

export interface IssueComment {
    id: number;
    author_name: string;
    message: string;
    created_at: string;
}

export interface IssueSummary {
    id: number;
    job_id: number;
    job_number: string;
    work_area_name: string;
    stage_name: string;
    level: IssueLevel;
    status: IssueStatus;
    created_at: string;
    created_by_name?: string;
    age_hours?: number;
}

export interface IssueDetail extends IssueSummary {
    description?: string;
    resolved_at?: string;
    resolved_by_name?: string;
    comments?: IssueComment[];
    // Photos related to the issue might be fetched separately or included here
    // For now, we'll assume they are fetched via the photos API with source_type='ISSUE'
}
