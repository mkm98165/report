import { JobSummary } from "./jobs";

export interface AdminJobSummary extends JobSummary {
    route_code?: string;
    route_id?: number;
    work_area_id?: number;
    part_number?: string;
    customer?: string;
    planned_date?: string;
    priority?: string; // HIGH, NORMAL, LOW
    external_ref?: string;
}

export interface AdminJobDetail extends AdminJobSummary {
    remarks?: string;
    // stages?: JobStage[]; // Can reuse JobStage from ./jobs if needed
}

export interface JobImportBatchSummary {
    id: number;
    created_at: string;
    created_by_name: string;
    total_records: number;
    success_count: number;
    error_count: number;
    status: string; // PENDING, PROCESSED, FAILED
}

export interface JobImportBatchDetail extends JobImportBatchSummary {
    errors: JobImportError[];
}

export interface JobImportError {
    row_index: number;
    job_number?: string;
    error_message: string;
}

export interface JobImportJsonRequest {
    validate_only: boolean;
    on_duplicate: 'ERROR' | 'SKIP' | 'UPDATE';
    jobs: JobImportJsonJobItem[];
}

export interface JobImportJsonJobItem {
    job_number: string;
    work_area_code: string;
    route_code: string;
    planned_date?: string;
    customer?: string;
    priority?: string;
    external_ref?: string;
    remarks?: string;
    part_number?: string;
}

export interface JobCreateRequest {
    job_number: string;
    work_area_id: number;
    route_id: number;
    planned_date?: string;
    customer?: string;
    priority?: string;
    external_ref?: string;
    remarks?: string;
    part_number?: string;
}
