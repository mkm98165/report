import http from "@/lib/httpClient";
import { AdminJobSummary, JobCreateRequest, JobImportBatchDetail, JobImportBatchSummary, JobImportJsonRequest } from "@/types/adminJobs";

// --- Jobs ---

export async function getAdminJobs(params?: {
    work_area_id?: number;
    status?: string;
    priority?: string;
    planned_date_from?: string;
    planned_date_to?: string;
    search?: string;
    page?: number;
    limit?: number;
}): Promise<AdminJobSummary[]> {
    const queryParams = new URLSearchParams();
    if (params?.work_area_id) queryParams.append('work_area_id', params.work_area_id.toString());
    if (params?.status && params.status !== 'ALL') queryParams.append('status', params.status);
    if (params?.priority && params.priority !== 'ALL') queryParams.append('priority', params.priority);
    if (params?.planned_date_from) queryParams.append('planned_date_from', params.planned_date_from);
    if (params?.planned_date_to) queryParams.append('planned_date_to', params.planned_date_to);
    if (params?.search) queryParams.append('q', params.search);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const response = await http.get<{ data: { items: AdminJobSummary[] } }>(`/jobs?${queryParams.toString()}`);
    return response.data.data.items || [];
}

export async function createJob(payload: JobCreateRequest): Promise<AdminJobSummary> {
    const response = await http.post<{ data: AdminJobSummary }>('/jobs', payload);
    return response.data.data;
}

// --- Import ---

export async function importJobsJson(payload: JobImportJsonRequest): Promise<any> {
    const response = await http.post('/jobs/import/json', payload);
    return response.data;
}

export async function importJobsCsv(formData: FormData): Promise<any> {
    const response = await http.post('/jobs/import/csv', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
}

export async function getJobImportBatches(): Promise<JobImportBatchSummary[]> {
    const response = await http.get<{ data: JobImportBatchSummary[] }>('/jobs/import/batches');
    return response.data.data || [];
}

export async function getJobImportBatchDetail(id: number): Promise<JobImportBatchDetail> {
    const response = await http.get<{ data: JobImportBatchDetail }>(`/jobs/import/batches/${id}`);
    return response.data.data;
}

// --- Master Data Helpers ---

export async function getWorkAreas(): Promise<any[]> {
    const response = await http.get<{ data: any[] }>('/work-areas');
    return response.data.data || [];
}

export async function getRoutes(workAreaId?: number): Promise<any[]> {
    const params = workAreaId ? { work_area_id: workAreaId } : {};
    const response = await http.get<{ data: any[] }>('/routes', { params });
    return response.data.data || [];
}
