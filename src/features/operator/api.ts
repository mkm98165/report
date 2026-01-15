import http from "@/lib/httpClient";
import {
    JobSummary,
    JobDetail,
    JobStage,
    JobStageChecklistSummary,
    OperatorHomeSummary
} from "@/types/jobs";
import { ChecklistRuntime, ChecklistItemValue } from "@/types/checklist";
import { JobStagePhoto } from "@/types/media";
import { normalizeStages } from "@/utils/jobs";

// Get jobs filtered for the operator (my work area)
export async function getOperatorJobs(params?: { status?: string; search?: string; history?: boolean; has_issues?: boolean }): Promise<JobSummary[]> {
    const queryParams = new URLSearchParams();

    if (params?.history) {
        queryParams.append('scope', 'history');
    } else {
        // Backend expects 'scope=my_work_area' to filter by user's work area (active jobs)
        queryParams.append('scope', 'my_work_area');
    }

    if (params?.status && params.status !== 'ALL') {
        queryParams.append('status', params.status);
    }
    if (params?.has_issues) {
        queryParams.append('has_issues', 'true');
    }
    if (params?.search) {
        queryParams.append('q', params.search);
    }

    const response = await http.get<{ data: { items: JobSummary[] } }>(`/jobs?${queryParams.toString()}`);
    return response.data.data.items || [];
}

// Helper to get summary stats for the home page
export async function getOperatorHomeSummary(): Promise<OperatorHomeSummary> {
    try {
        const response = await http.get<{ data: OperatorHomeSummary }>('/dashboard/operator/summary');
        return response.data.data;
    } catch (error) {
        console.error("Failed to fetch home summary", error);
        return { jobs_in_progress: 0, jobs_completed_today: 0, jobs_with_issues: 0 };
    }
}

// Get single job detail
export async function getJobDetail(jobId: number): Promise<JobDetail> {
    const response = await http.get<{ data: JobDetail }>(`/jobs/${jobId}`);
    return response.data.data;
}

// Get stages for a job
export async function getJobStages(jobId: number): Promise<JobStage[]> {
    const response = await http.get<{ data: any }>(`/jobs/${jobId}/stages`);
    return normalizeStages(response.data.data);
}

// Get checklist summary for a stage
export async function getJobStageChecklistSummary(jobStageId: number): Promise<JobStageChecklistSummary> {
    try {
        const response = await http.get<{ data: any }>(`/job-stages/${jobStageId}/checklist`);
        const checklist = response.data.data;

        if (!checklist) {
            return { checklist_id: 0, total_items: 0, completed_items: 0 };
        }

        if (checklist.items && checklist.items.length > 0) {
            const items = checklist.items;
            const total = items.length;
            const completed = items.filter((i: any) => i.is_checked || i.value).length;
            return {
                checklist_id: checklist.id,
                total_items: total,
                completed_items: completed
            };
        }

        // Digital Checksheet Fallback (Snapshot based)
        // Since we don't have template structure here to count actual items, rely on status.
        // DRAFT/REJECTED = Incomplete, SUBMITTED/VERIFIED = Complete.
        const isComplete = checklist.status === 'SUBMITTED' || checklist.status === 'VERIFIED';
        return {
            checklist_id: checklist.id,
            total_items: 1, // Treat as single unit
            completed_items: isComplete ? 1 : 0
        };
    } catch (error) {
        // 404 means no checklist, which is fine
        return { checklist_id: 0, total_items: 0, completed_items: 0 };
    }
}

// Get photos for a stage
export async function getJobStagePhotos(jobStageId: number): Promise<JobStagePhoto[]> {
    try {
        const response = await http.get<{ data: { items: JobStagePhoto[] } }>(`/job-stages/${jobStageId}/photos`);
        return response.data.data.items || [];
    } catch (error) {
        console.warn("Failed to fetch photos", error);
        return [];
    }
}

// Execute a stage (Mark OK / NOK)
export async function executeJobStage(
    jobStageId: number,
    payload: {
        action?: "COMPLETE" | "SKIP" | "START_REWORK";
        result_status?: "OK" | "NOK";
        issue_level?: string;
        comments?: string;
        create_issue?: boolean;
        rework_required?: boolean;
        photo_ids?: number[];
        resolution_notes?: string;
        worker_name?: string;
    }
) {
    // Default to COMPLETE if not specified and result_status is present
    if (!payload.action && payload.result_status) {
        payload.action = 'COMPLETE';
    }
    const response = await http.post(`/job-stages/${jobStageId}/execute`, payload);
    return response.data;
}

export async function getJobIssues(jobId: number) {
    const response = await http.get<{ data: any[] }>(`/jobs/${jobId}/issues`);
    return response.data.data;
}

// --- Checklist APIs ---

// --- Checklist APIs ---

export async function getJobStageChecklist(jobStageId: number): Promise<ChecklistRuntime> {
    const response = await http.get<{ data: ChecklistRuntime }>(`/job-stages/${jobStageId}/entry`); // Use canonical entry endpoint
    return response.data.data;
}

export async function getChecklistTemplate(templateKey: string): Promise<any> {
    const response = await http.get<{ data: any }>(`/checklists/templates/${templateKey}`);
    return response.data.data;
}

export async function saveJobStageChecklist(
    jobStageId: number,
    snapshot_json: string | Record<string, any>,
    details?: Record<string, any>
): Promise<void> {
    await http.put(`/job-stages/${jobStageId}/entry`, {
        snapshot_json,
        remarks: details?.remarks,
        action: 'DRAFT'
    });
}

export async function submitJobStageChecklist(
    jobStageId: number,
    snapshot_json: string | Record<string, any>,
    details?: Record<string, any>
): Promise<void> {
    await http.put(`/job-stages/${jobStageId}/entry`, {
        snapshot_json,
        remarks: details?.remarks,
        action: 'SUBMIT'
    });
}

// --- Photo APIs ---

export async function uploadJobStagePhoto(
    jobStageId: number,
    file: File,
    caption?: string,
    sourceType: 'GENERAL' | 'ISSUE' | 'CHECKLIST' = 'GENERAL'
): Promise<JobStagePhoto> {
    const formData = new FormData();
    formData.append('file', file);
    if (caption) formData.append('caption', caption);
    formData.append('source_type', sourceType);

    const response = await http.post<{ data: JobStagePhoto }>(
        `/job-stages/${jobStageId}/photos`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data.data;
}

export async function uploadChecklistItemPhoto(
    jobStageId: number,
    checklistItemResultId: number,
    file: File,
    caption?: string
): Promise<JobStagePhoto> {
    const formData = new FormData();
    formData.append('file', file);
    if (caption) formData.append('caption', caption);
    formData.append('source_type', 'CHECKLIST');
    formData.append('checklist_item_result_id', checklistItemResultId.toString());

    const response = await http.post<{ data: JobStagePhoto }>(
        `/job-stages/${jobStageId}/photos`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data.data;
}

export async function resolveJobIssue(
    issueId: number,
    payload: {
        resolved: boolean;
        resolution_notes?: string;
        photo_ids?: number[];
        mark_stage_ok_if_rework_completed?: boolean;
        worker_name?: string;
    }
) {
    const response = await http.patch(`/job-issues/${issueId}/resolve`, payload);
    return response.data;
}

export async function sendJobStageRework(
    jobStageId: number,
    payload: {
        issue_id: number;
        comment?: string;
        photo_ids?: number[];
    }
) {
    const response = await http.post(`/job-stages/${jobStageId}/send-for-rework`, payload);
    return response.data;
}
export async function getWorkers(params?: { work_area_id?: number; work_line_id?: number }) {
    const queryParams = new URLSearchParams();
    if (params?.work_area_id) queryParams.append('work_area_id', params.work_area_id.toString());
    if (params?.work_line_id) queryParams.append('work_line_id', params.work_line_id.toString());

    const response = await http.get<any>(`/workers?${queryParams.toString()}`);
    // Support both wrapped {data: [...]} and raw [...]
    return response.data.data || response.data || [];
}

export interface Worker {
    id: number;
    name: string;
    work_area_id: number;
    work_line_id: number;
    is_active: boolean;
}
