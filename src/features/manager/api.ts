import http from "@/lib/httpClient";
import {
    PlantSummary,
    JobsPerDayPoint,
    IssuesPerDayPoint,
    WorkAreaSummary,
    IssueSeverityDistribution,
    DateRange,
    MachineStat,
    DefectStat,
} from "@/types/analytics";


// Mock data for development if backend is not ready
// In a real scenario, we would fetch from the backend
// For now, I will implement with real calls, but if they fail, I might need to mock.
// Assuming backend endpoints exist as per instructions.

export async function getPlantSummary(range: DateRange): Promise<PlantSummary> {
    const response = await http.get<PlantSummary>('/analytics/plant-summary', { params: range });
    return response.data;
}

export async function getJobsPerDay(range: DateRange, workAreaId?: number): Promise<JobsPerDayPoint[]> {
    const params: any = { ...range };
    if (workAreaId) params.work_area_id = workAreaId;
    const response = await http.get<JobsPerDayPoint[]>('/analytics/jobs-per-day', { params });
    return response.data;
}

export async function getIssuesPerDay(range: DateRange): Promise<IssuesPerDayPoint[]> {
    const response = await http.get<IssuesPerDayPoint[]>('/analytics/issues-per-day', { params: range });
    return response.data;
}

export async function getWorkAreaSummary(range: DateRange): Promise<WorkAreaSummary[]> {
    const response = await http.get<WorkAreaSummary[]>('/analytics/work-area-summary', { params: range });
    return response.data;
}

export async function getIssueSeverityDistribution(range: DateRange): Promise<IssueSeverityDistribution> {
    const response = await http.get<IssueSeverityDistribution>('/analytics/issue-severity-distribution', { params: range });
    return response.data;
}

export async function getFactoryOverview(range: DateRange): Promise<any> {
    const response = await http.get('/analytics/factory-overview', { params: range });
    return response.data;
}

export async function getQualityMetrics(range: DateRange): Promise<any> {
    const response = await http.get('/analytics/quality-metrics', { params: range });
    return response.data;
}

export async function getOperatorStats(range: DateRange): Promise<any> {
    const response = await http.get('/analytics/operator-stats', { params: range });
    return response.data;
}

export async function getMachineStats(range: DateRange): Promise<MachineStat[]> {
    const response = await http.get<MachineStat[]>('/analytics/machine-stats', { params: range });
    return response.data;
}

export async function getDefectStats(range: DateRange): Promise<DefectStat[]> {
    const response = await http.get<DefectStat[]>('/analytics/defect-stats', { params: range });
    return response.data;
}

export const getManagerJobs = async (params: any) => {
    const response = await http.get<any>('/jobs', { params: { ...params, view: 'manager' } });
    return response.data.data.items;
};

export const getJobDetails = async (jobId: string) => {
    const response = await http.get(`/jobs/${jobId}`);
    return response.data.data;
};

export const getJobStageDistribution = async (params: any) => {
    const response = await http.get('/jobs/stage-distribution', { params });
    return response.data;
};

export const getWorkAreas = async () => {
    const response = await http.get('/work-areas');
    return response.data.data;
};

export const getWorkLines = async (workAreaId?: number) => {
    const params = workAreaId ? { work_area_id: workAreaId } : {};
    const response = await http.get('/work-lines', { params });
    return response.data.data;
};

export const getJobStages = async (jobId: string) => {
    const response = await http.get(`/jobs/${jobId}/stages`);
    return response.data.data.stages;
};

export const getJobIssues = async (jobId: string) => {
    const response = await http.get(`/jobs/${jobId}/issues`);
    return response.data.data;
};

export interface DailyReportParams {
    work_area_id: number;
    work_line_id?: number;
    date: string;
}

export const getDailyProductionReport = async (params: DailyReportParams) => {
    const response = await http.get('/reports/daily-production', { params });
    return response.data;
};

export const exportDailyRegister = async (params: any) => {
    const response = await http.get('/exports/daily-register', {
        params,
        responseType: 'blob'
    });
    return response;
};

export const previewChecksheetData = async (params: any) => {
    const response = await http.get('/exports/checksheet-data', { params });
    return response.data;
};

export const exportChecksheetPDF = async (params: any) => {
    const response = await http.get('/exports/checksheet.pdf', {
        params,
        responseType: 'blob'
    });
    return response;
};
export const exportStageExecutionReport = async (params: any) => {
    const response = await http.get('/exports/stage-execution-report.pdf', {
        params,
        responseType: 'blob'
    });
    return response;
};
