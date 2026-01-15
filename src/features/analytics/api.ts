import httpClient from '@/lib/httpClient';

export interface FactoryOverviewData {
    throughput: { date: string; units: number }[];
    oee: {
        score: number;
        availability: number;
        performance: number;
        quality: number;
    };
    production_vs_target: {
        work_area: string;
        actual: number;
        target: number;
    }[];
    issues_impact: {
        ok: number;
        impacted: number;
        scrap: number;
    };
}


export interface LinePerformanceData {
    utilization: {
        line_name: string;
        utilization_pct: number;
        active_jobs: number;
    }[];
    bottlenecks: {
        work_area: string;
        stage: string;
        avg_delay_hours: number;
    }[];
}

export interface QualityMetricsData {
    downtime_pareto: { reason: string; count: number }[];
    defect_trend: { date: string; defects_per_100: number }[];
}

export interface OperatorStatsData {
    workload: {
        operator_id: number;
        name: string;
        job_count: number;
        capacity_usage: number;
        avatar: string;
    }[];
    timeline: {
        operator_name: string;
        jobs: {
            job_number: string;
            status: string;
            start_time: string;
            end_time: string | null;
        }[];
    }[];
}

export const getFactoryOverview = async (from?: string, to?: string): Promise<FactoryOverviewData> => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);

    const response = await httpClient.get(`/analytics/factory-overview?${params.toString()}`);
    return response.data;
};

export const getLinePerformance = async (from?: string, to?: string): Promise<LinePerformanceData> => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);

    const response = await httpClient.get(`/analytics/line-performance?${params.toString()}`);
    return response.data;
};

export const getQualityMetrics = async (from?: string, to?: string): Promise<QualityMetricsData> => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);

    const response = await httpClient.get(`/analytics/quality-metrics?${params.toString()}`);
    return response.data;
};

export const getOperatorStats = async (from?: string, to?: string): Promise<OperatorStatsData> => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);

    const response = await httpClient.get(`/analytics/operator-stats?${params.toString()}`);
    return response.data;
};
