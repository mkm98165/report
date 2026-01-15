import { WelderSummary, SectionSummary, KPI } from '../types';

export const MOCK_KPIS: KPI[] = [
    { label: 'Active Jobs', value: '142', trend: 12, isPositive: true, subtext: 'vs last week' },
    { label: 'Overall Efficiency', value: '94%', trend: 2.5, isPositive: true, subtext: 'vs target' },
    { label: 'Defect Rate', value: '1.2%', trend: -0.4, isPositive: true, subtext: 'improved' },
    { label: 'Pending Checks', value: '28', trend: 5, isPositive: false, subtext: 'needs attention' },
    { label: 'Avg Cycle Time', value: '4.2h', trend: -1.0, isPositive: true, subtext: 'faster' },
    { label: 'Rework Cost', value: '$1.2k', trend: -15, isPositive: true, subtext: 'this month' },
];

export const MOCK_WELDERS: WelderSummary[] = [
    { id: 'W001', name: 'Rajesh Kumar', station: 'Station A', totalJobs: 45, completedJobs: 42, defectRate: 2.1, dpu: 0.05, efficiency: 95, topDefect: 'Porosity' },
    { id: 'W002', name: 'Amit Singh', station: 'Station B', totalJobs: 38, completedJobs: 35, defectRate: 1.5, dpu: 0.03, efficiency: 98, topDefect: 'Undercut' },
    { id: 'W003', name: 'Suresh Patil', station: 'Station C', totalJobs: 40, completedJobs: 30, defectRate: 5.2, dpu: 0.12, efficiency: 88, topDefect: 'Crack' },
    { id: 'W004', name: 'Vikram Malhotra', station: 'Station A', totalJobs: 42, completedJobs: 40, defectRate: 0.8, dpu: 0.01, efficiency: 99, topDefect: 'Spatter' },
    { id: 'W005', name: 'Deepak Verma', station: 'Station D', totalJobs: 35, completedJobs: 32, defectRate: 3.5, dpu: 0.08, efficiency: 92, topDefect: 'Blowhole' },
];

export const MOCK_SECTIONS: SectionSummary[] = [
    { id: 'S1', name: 'Fit-up', totalChecks: 1200, passedChecks: 1180, failedChecks: 20, complianceRate: 98.3 },
    { id: 'S2', name: 'Root Pass', totalChecks: 1200, passedChecks: 1150, failedChecks: 50, complianceRate: 95.8 },
    { id: 'S3', name: 'Hot Pass', totalChecks: 1100, passedChecks: 1090, failedChecks: 10, complianceRate: 99.1 },
    { id: 'S4', name: 'Fill Pass 1', totalChecks: 1000, passedChecks: 980, failedChecks: 20, complianceRate: 98.0 },
    { id: 'S5', name: 'Fill Pass 2', totalChecks: 900, passedChecks: 850, failedChecks: 50, complianceRate: 94.4 },
    { id: 'S6', name: 'Capping', totalChecks: 800, passedChecks: 790, failedChecks: 10, complianceRate: 98.7 },
    { id: 'S7', name: 'Visual', totalChecks: 700, passedChecks: 650, failedChecks: 50, complianceRate: 92.8 },
    { id: 'S8', name: 'NDT Prep', totalChecks: 600, passedChecks: 590, failedChecks: 10, complianceRate: 98.3 },
    { id: 'S9', name: 'UT Testing', totalChecks: 500, passedChecks: 480, failedChecks: 20, complianceRate: 96.0 },
    { id: 'S10', name: 'MPT', totalChecks: 400, passedChecks: 395, failedChecks: 5, complianceRate: 98.7 },
];

export const MOCK_PARETO_DATA = [
    { reason: 'Porosity', count: 45 },
    { reason: 'Undercut', count: 32 },
    { reason: 'Spatter', count: 28 },
    { reason: 'Crack', count: 15 },
    { reason: 'Blowhole', count: 12 },
    { reason: 'Incomplete Fusion', count: 8 },
    { reason: 'Slag Inclusion', count: 5 },
];

export const MOCK_TREND_DATA = [
    { date: '2024-01-01', defects: 5, jobs: 20 },
    { date: '2024-01-02', defects: 8, jobs: 22 },
    { date: '2024-01-03', defects: 4, jobs: 18 },
    { date: '2024-01-04', defects: 12, jobs: 25 }, // Spike
    { date: '2024-01-05', defects: 6, jobs: 21 },
    { date: '2024-01-06', defects: 3, jobs: 15 },
    { date: '2024-01-07', defects: 5, jobs: 19 },
];
