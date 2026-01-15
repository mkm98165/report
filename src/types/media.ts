export interface JobStagePhoto {
    id: number;
    job_id: number;
    job_stage_id: number;
    uploaded_by_id: number;
    uploaded_by_name: string;
    file_path: string;
    file_url?: string;
    file_name: string;
    mime_type: string;
    caption?: string;
    source_type: 'GENERAL' | 'ISSUE' | 'CHECKLIST';
    created_at: string;
}
