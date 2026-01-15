import http from "@/lib/httpClient";
import { JobSummary, JobDetail, JobStage, OperatorHomeSummary } from "@/types/jobs";
import { IssueSummary, IssueDetail, IssueStatus } from "@/types/issues";
import { JobStagePhoto } from "@/types/media";

// --- Dashboard ---

export interface SupervisorDashboardSummary extends OperatorHomeSummary {
    open_issues_count: number;
    major_issues_count: number;
}

export async function getSupervisorDashboardSummary(): Promise<SupervisorDashboardSummary> {
    try {
        const response = await http.get<{ data: SupervisorDashboardSummary }>('/supervisor/dashboard-summary');
        return response.data.data;
    } catch (error) {
        console.warn("Failed to fetch supervisor dashboard summary, falling back to basic stats", error);
        // Fallback: fetch jobs and calculate
        const jobs = await getSupervisorJobs({});
        const inProgress = jobs.filter(j => j.status === 'IN_PROGRESS').length;
        const withIssues = jobs.filter(j => j.has_issues).length;

        // Fetch open issues count
        const issues = await getSupervisorIssues({ status: 'OPEN' });
        const majorIssues = issues.filter(i => i.issue_level === 'MAJOR').length;

        return {
            jobs_in_progress: inProgress,
            jobs_completed_today: 0, // Hard to calc without completed jobs list
            jobs_with_issues: withIssues,
            open_issues_count: issues.length,
            major_issues_count: majorIssues
        };
    }
}

export async function getSupervisorDashboardCharts(): Promise<{ issues_by_line: any[], issues_per_hour: any[] }> {
    try {
        const response = await http.get<{ data: { issues_by_line: any[], issues_per_hour: any[] } }>('/supervisor/dashboard-charts');
        return response.data.data;
    } catch (error) {
        console.warn("Failed to fetch supervisor charts", error);
        return { issues_by_line: [], issues_per_hour: [] };
    }
}

// --- Jobs ---

export async function getSupervisorJobs(params?: {
    status?: string;
    has_issues?: boolean;
    search?: string;
}): Promise<JobSummary[]> {
    const queryParams = new URLSearchParams();
    queryParams.append('scope', 'supervisor_work_area'); // Filter by supervisor's area

    if (params?.status && params.status !== 'ALL') queryParams.append('status', params.status);
    if (params?.has_issues) queryParams.append('has_issues', 'true');
    if (params?.search) queryParams.append('q', params.search);

    const response = await http.get<{ data: { items: JobSummary[] } | JobSummary[] }>(`/jobs?${queryParams.toString()}`);

    // Handle both paginated and non-paginated responses
    if ('items' in response.data.data) {
        return response.data.data.items;
    }
    return response.data.data || [];
}

export async function getSupervisorJobDetail(jobId: number): Promise<{ job: JobDetail; stages: JobStage[] }> {
    const [jobRes, stagesRes] = await Promise.all([
        http.get<{ data: JobDetail }>(`/jobs/${jobId}`),
        http.get<{ data: JobStage[] }>(`/jobs/${jobId}/stages`)
    ]);
    return {
        job: jobRes.data.data,
        stages: stagesRes.data.data || []
    };
}

// --- Issues ---

export async function getSupervisorIssues(params?: {
    status?: string;
    level?: string;
    search?: string;
    limit?: number;
}): Promise<IssueSummary[]> {
    const queryParams = new URLSearchParams();
    queryParams.append('scope', 'supervisor_work_area');

    if (params?.status && params.status !== 'ALL') queryParams.append('status', params.status);
    if (params?.level && params.level !== 'ALL') queryParams.append('level', params.level);
    if (params?.search) queryParams.append('q', params.search);
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const response = await http.get<{ data: IssueSummary[] }>(`/issues?${queryParams.toString()}`);
    return response.data.data || [];
}

export async function getIssueDetail(issueId: number): Promise<IssueDetail> {
    const response = await http.get<{ data: IssueDetail }>(`/issues/${issueId}`);
    return response.data.data;
}

export async function updateIssueStatus(
    issueId: number,
    payload: { status: IssueStatus; comment?: string }
): Promise<IssueDetail> {
    const response = await http.patch<{ data: IssueDetail }>(`/issues/${issueId}`, payload);
    return response.data.data;
}

export async function sendJobStageForRework(
    jobStageId: number,
    payload: { issue_id: number; comment?: string }
): Promise<void> {
    await http.post(`/job-stages/${jobStageId}/send-for-rework`, payload);
}

// --- Read-only Access ---

export async function getJobStagePhotos(jobStageId: number): Promise<JobStagePhoto[]> {
    const response = await http.get<{ data: JobStagePhoto[] }>(`/job-stages/${jobStageId}/photos`);
    return response.data.data || [];
}

export async function getJobStageChecklist(jobStageId: number): Promise<any> {
    const response = await http.get<{ data: any }>(`/job-stages/${jobStageId}/checklist`);
    return response.data.data;
}
