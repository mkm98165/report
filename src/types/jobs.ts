export interface JobSummary {
    id: number;
    job_number: string;
    work_area_name: string;
    current_stage_order?: number;
    current_stage_name?: string;
    status: string;
    has_issues?: boolean;
    production_date?: string;
    line_number?: number;
    job_model_name?: string;
    work_line_id?: number;
    work_line_name?: string;
    created_at?: string;
    planned_date?: string;
    // Supervisor fields
    has_open_issues?: boolean;
    issue_count?: number;
    delayed?: boolean;
    is_dummy?: boolean;
}

export interface WorkLine {
    id: number;
    name: string;
    code: string;
    work_area_id: number;
    work_area_name?: string;
    is_active: boolean;
    operator_count?: number;
}

export interface JobModel {
    id: number;
    name: string;
    model_code: string;
    component_type: string;
    route_id: number;
    route_name?: string;
    default_work_area_id: number;
    default_work_area_name?: string;
    created_at: string;
}

export interface JobDetail extends JobSummary {
    customer_name?: string;
    route_name?: string;
    current_stage_status?: string; // e.g. "IN_PROGRESS", "PENDING"
    // Add other metadata fields as needed
}

export interface JobStage {
    id: number;
    stage_order: number;
    stage_name: string;
    stage_code: string;
    status: string; // "PENDING", "IN_PROGRESS", "OK", "NOK"
    is_current: boolean;
    is_completed: boolean;
    completed_at?: string;
    completed_by_name?: string;
    performed_by_name?: string;
    // Rework fields
    rework_count?: number;
    is_rework?: boolean;
    last_rework_requested_at?: string;
}

export interface JobStageChecklistSummary {
    checklist_id: number;
    total_items: number;
    completed_items: number;
}

export interface JobStagePhoto {
    id: number;
    file_url: string;
    caption?: string;
    created_at?: string;
}

export interface OperatorHomeSummary {
    jobs_in_progress: number;
    jobs_completed_today: number;
    jobs_with_issues: number;
}

export type Job = JobSummary;
export interface JobIssue {
    id: number;
    job_id: number;
    job_number?: string;
    job_stage_id: number;
    stage_sequence?: number;
    stage_name?: string;
    issue_level: 'MINOR' | 'MAJOR' | 'CRITICAL';
    description: string;
    created_by_id: number;
    created_by_name?: string;
    reported_by_name?: string;
    created_at: string;
    resolved: boolean;
    resolved_by_name?: string;
    resolved_at?: string;
    resolution_notes?: string;
    photos?: any[]; // Using any[] to avoid circular dependency or import issues for now, or Import JobStagePhoto
    age_hours?: number;
    sent_for_rework?: boolean;
    rework_stage_id?: number;
}
