import {
    JobSummary,
    JobDetail,
    JobStage,
    JobStageChecklistSummary,
    OperatorHomeSummary
} from "@/types/jobs";
import { ChecklistRuntime, ChecklistItemValue } from "@/types/checklist";
import { JobStagePhoto } from "@/types/media";

export async function getOperatorHomeSummary(): Promise<OperatorHomeSummary> {
    return {
        jobs_in_progress: 1,
        jobs_completed_today: 0,
        jobs_with_issues: 0
    };
}

export async function getOperatorJobs(params?: { status?: string; search?: string }): Promise<JobSummary[]> {
    return [{
        id: 999,
        job_number: 'MOCK-JOB-001',
        work_area_name: 'Arm Fabrication',
        current_stage_name: 'Assembly',
        status: 'IN_PROGRESS',
        has_issues: false,
        created_at: new Date().toISOString()
    }];
}

export async function getJobDetail(jobId: number): Promise<JobDetail> {
    return {
        id: 999,
        job_number: 'MOCK-JOB-001',
        work_area_name: 'Arm Fabrication',
        customer_name: 'Mock Customer',
        status: 'IN_PROGRESS',
        created_at: new Date().toISOString(),
        current_stage_order: 1,
        has_issues: false
    };
}

export async function getJobStages(jobId: number): Promise<JobStage[]> {
    return [
        {
            id: 101,
            job_id: 999,
            stage_name: 'Assembly',
            order: 1,
            status: 'IN_PROGRESS',
            is_completed: false,
            has_checklist: true
        },
        {
            id: 102,
            job_id: 999,
            stage_name: 'Welding',
            order: 2,
            status: 'PENDING',
            is_completed: false,
            has_checklist: true
        }
    ];
}

export async function getJobStageChecklistSummary(jobStageId: number): Promise<JobStageChecklistSummary> {
    return {
        checklist_id: 1,
        total_items: 2,
        completed_items: 1
    };
}

export async function getJobStagePhotos(jobStageId: number): Promise<JobStagePhoto[]> {
    return [];
}

export async function executeJobStage(
    jobStageId: number,
    payload: {
        result_status: "OK" | "NOK";
        issue_level?: string;
        issue_description?: string;
    }
) {
    return { success: true };
}

export async function getJobStageChecklist(jobStageId: number): Promise<ChecklistRuntime> {
    return {
        checklist_id: 1,
        status: 'IN_PROGRESS',
        items: [
            {
                definition: {
                    id: 1,
                    sequence_order: 1,
                    label: 'Check weld integrity',
                    field_type: 'BOOLEAN',
                    is_mandatory: true
                },
                value: null
            },
            {
                definition: {
                    id: 2,
                    sequence_order: 2,
                    label: 'Measure gap (mm)',
                    field_type: 'NUMERIC',
                    min_value: 1,
                    max_value: 5,
                    unit: 'mm',
                    is_mandatory: true
                },
                value: { id: 102, item_definition_id: 2, value_numeric: 3 }
            }
        ]
    };
}

export async function saveJobStageChecklist(
    jobStageId: number,
    items: Partial<ChecklistItemValue>[]
): Promise<void> {
    console.log("Mock save checklist", items);
}

export async function submitJobStageChecklist(jobStageId: number): Promise<void> {
    console.log("Mock submit checklist");
}

export async function uploadJobStagePhoto(
    jobStageId: number,
    file: File,
    caption?: string,
    sourceType: 'GENERAL' | 'ISSUE' | 'CHECKLIST' = 'GENERAL'
): Promise<JobStagePhoto> {
    console.log("Mock upload photo", file.name);
    return {
        id: Math.floor(Math.random() * 1000),
        job_id: 999,
        job_stage_id: jobStageId,
        uploaded_by_id: 1,
        uploaded_by_name: 'Mock User',
        file_path: 'https://via.placeholder.com/150',
        file_name: file.name,
        mime_type: file.type,
        caption: caption,
        source_type: sourceType,
        created_at: new Date().toISOString()
    };
}
