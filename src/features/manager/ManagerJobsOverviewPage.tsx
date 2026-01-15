import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getManagerJobs, getJobStageDistribution, getWorkAreas, getWorkLines } from './api';
import { JobSummary } from '@/types/jobs';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement,
} from 'chart.js';
import {
    CheckCircle2,
    Clock,
    ChevronRight,
    Briefcase,
    PieChart,
    TrendingUp,
    Activity,
    List,
    Search,
    Calendar,
    AlertTriangle
} from 'lucide-react';

// Register ChartJS components
ChartJS.register(
    CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement
);

// --- 🎨 Visual Style Constants ---
const COLORS = {
    primary: '#4FC545',   // Brand Green Light
    purple: '#009552',    // Brand Green Dark
    success: '#10b981',   // Emerald-500
    warning: '#f59e0b',   // Amber-500
    danger: '#f43f5e',    // Rose-500
    info: '#083387',      // Brand Blue
    slate: '#64748b',     // Slate-500
    text: '#334155'       // Slate-700
};

// --- Chart Options ---
const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            titleColor: '#f8fafc',
            bodyColor: '#cbd5e1',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 12,
            displayColors: true,
            usePointStyle: true,
        }
    },
    scales: {
        x: {
            stacked: true,
            grid: { display: false },
            ticks: { color: COLORS.slate, font: { size: 11 } }
        },
        y: {
            stacked: true,
            beginAtZero: true,
            grid: { color: 'rgba(0,0,0,0.05)', borderDash: [5, 5] },
            ticks: { color: COLORS.slate, font: { size: 11 }, padding: 10 }
        }
    },
    layout: { padding: 10 }
};

const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: {
        legend: { position: 'bottom' as const, labels: { usePointStyle: true, padding: 20, color: COLORS.text, font: { size: 11, weight: 'bold' as const } } }
    }
};

// --- Interfaces ---
interface WorkArea { id: number; name: string; }
interface WorkLine { id: number; name: string; }

const ManagerJobsOverviewPage: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    // State
    const [jobs, setJobs] = useState<JobSummary[]>([]);
    const [stageDist, setStageDist] = useState<{ stage: string, status: string, count: number }[]>([]);
    const [loading, setLoading] = useState(true);
    const [workAreas, setWorkAreas] = useState<WorkArea[]>([]);
    const [workLines, setWorkLines] = useState<WorkLine[]>([]);
    const [selectedStage, setSelectedStage] = useState<string | null>(null);

    // Filter Values
    const statusFilter = searchParams.get('status') || '';
    const searchFilter = searchParams.get('search') || '';
    const waFilter = searchParams.get('work_area') || '';
    const wlFilter = searchParams.get('work_line') || '';
    const dateFilter = searchParams.get('date') || '';

    // --- Effects ---
    useEffect(() => { loadFilters(); }, []);
    useEffect(() => { loadData(); }, [searchParams]);
    useEffect(() => {
        if (waFilter) {
            loadWorkLines(parseInt(waFilter));
        } else if (workAreas.length > 0) {
            // Default to first work area if none selected
            handleFilterChange('work_area', String(workAreas[0].id));
        } else {
            setWorkLines([]);
        }
    }, [waFilter, workAreas]); // Added workAreas dependency to trigger default select

    // --- Data Loading ---
    const loadFilters = async () => {
        try {
            const areas = await getWorkAreas();
            setWorkAreas(areas);
        } catch (error) { console.error("Failed to load work areas", error); }
    };

    const loadWorkLines = async (areaId: number) => {
        try {
            const lines = await getWorkLines(areaId);
            setWorkLines(lines);
        } catch (error) { console.error("Failed to load work lines", error); }
    };

    const loadData = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (statusFilter) params.status = statusFilter;
            if (searchFilter) params.job_number = searchFilter;
            if (waFilter) params.work_area_id = waFilter;
            if (wlFilter) params.work_line_id = wlFilter;
            if (dateFilter) params.production_date = dateFilter;

            const [jobsData, distData] = await Promise.all([
                getManagerJobs(params),
                getJobStageDistribution(params)
            ]);

            setJobs(jobsData);
            setStageDist(distData.data || []);
        } catch (error) { console.error("Failed to load data", error); }
        finally { setLoading(false); }
    };

    const handleFilterChange = (key: string, value: string) => {
        const newParams = new URLSearchParams(searchParams);
        if (value) newParams.set(key, value);
        else newParams.delete(key);
        setSearchParams(newParams);
    };

    // --- Metrics & Chart Data ---
    const totalJobs = jobs.length;
    const issuesCount = jobs.filter(j => j.has_issues).length;
    const completedCount = jobs.filter(j => j.status === 'COMPLETED').length;
    const inProgressCount = jobs.filter(j => j.status === 'IN_PROGRESS').length;
    const pendingCount = jobs.filter(j => j.status === 'PENDING').length;

    // 1. Bar Chart Data (Stage Distribution - Stacked)
    // Aggregate unique stages
    const uniqueStages = Array.from(new Set(stageDist.map(d => d.stage)));

    const pendingData = uniqueStages.map(stage => {
        const item = stageDist.find(d => d.stage === stage && d.status === 'PENDING');
        return item ? item.count : 0;
    });

    const inProgressData = uniqueStages.map(stage => {
        const item = stageDist.find(d => d.stage === stage && d.status === 'IN_PROGRESS');
        // Also include 'IN_REWORK' or 'PENDING_REWORK' as 'Active' if backend sends them, 
        // but backend currently filters for PENDING, IN_PROGRESS.
        return item ? item.count : 0;
    });

    const barChartData = {
        labels: uniqueStages,
        datasets: [
            {
                label: 'In Progress',
                data: inProgressData,
                backgroundColor: 'rgba(79, 197, 69, 0.8)', // Brand Green Light
                borderRadius: 4,
                barThickness: 30
            },
            {
                label: 'Pending',
                data: pendingData,
                backgroundColor: 'rgba(203, 213, 225, 0.6)', // Slate-300
                borderRadius: 4,
                barThickness: 30
            }
        ],
    };

    const handleChartClick = (_event: any, elements: any[]) => {
        if (elements.length > 0) {
            const index = elements[0].index;
            const stageName = uniqueStages[index];
            setSelectedStage(prev => prev === stageName ? null : stageName); // Toggle
        } else {
            // Clicked outside bars
            setSelectedStage(null);
        }
    };

    const filteredJobs = selectedStage
        ? jobs.filter(j => j.current_stage_name === selectedStage)
        : jobs;

    // 2. Doughnut Chart Data (Status Breakdown)
    const doughnutData = {
        labels: ['Completed', 'In Progress', 'Pending', 'Issues'],
        datasets: [{
            data: [completedCount, inProgressCount, pendingCount, issuesCount],
            backgroundColor: [COLORS.success, COLORS.info, COLORS.slate, COLORS.danger],
            borderWidth: 0,
            hoverOffset: 15
        }],
    };

    return (
        <div className="relative min-h-screen pb-20 p-6 md:p-10 font-sans selection:bg-brand-green-light/30">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[10%] right-[-5%] w-[500px] h-[500px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            {/* --- 1. Header & Summary Cards --- */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Production Overview</h1>
                    <p className="text-slate-500 font-medium mt-2">Real-time monitoring of shop floor activities.</p>
                </div>
                <div className="flex gap-4 items-center">
                    {/* Work Area Selector (Header) */}
                    <div className="bg-white/40 backdrop-blur-xl border border-white/60 px-4 py-2.5 rounded-2xl flex items-center gap-3 shadow-sm min-w-[200px]">
                        <Briefcase size={18} className="text-brand-green-dark" />
                        <select
                            value={waFilter}
                            onChange={(e) => handleFilterChange('work_area', e.target.value)}
                            className="bg-transparent border-none text-sm font-bold text-slate-700 focus:outline-none w-full cursor-pointer appearance-none"
                        >
                            {workAreas.map(area => (
                                <option key={area.id} value={area.id}>{area.name}</option>
                            ))}
                        </select>
                        <ChevronRight size={14} className="text-slate-400 rotate-90" />
                    </div>
                </div>
            </div>

            {/* Work Line Selectors (Replaces Quick Metrics) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {workLines.length > 0 ? (
                    workLines.map(line => {
                        const isSelected = wlFilter === String(line.id);
                        return (
                            <div
                                key={line.id}
                                onClick={() => handleFilterChange('work_line', isSelected ? '' : String(line.id))}
                                className={`relative cursor-pointer group overflow-hidden rounded-[2rem] p-6 transition-all duration-300 ${isSelected
                                    ? 'bg-gradient-to-br from-brand-green-light to-brand-green-dark text-white shadow-xl shadow-brand-green-dark/30 scale-[1.02]'
                                    : 'bg-white/40 backdrop-blur-xl border border-white/60 hover:-translate-y-1 shadow-lg shadow-slate-200/50 hover:bg-white/60'
                                    }`}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isSelected ? 'bg-white/20 text-white' : 'bg-brand-green-light/10 text-brand-green-dark'} shadow-sm`}>
                                        <Activity size={20} />
                                    </div>
                                    {isSelected && <CheckCircle2 size={20} className="text-white/80" />}
                                </div>
                                <div>
                                    <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${isSelected ? 'text-green-50' : 'text-slate-400'}`}>Work Line</p>
                                    <h2 className={`text-2xl font-extrabold tracking-tight ${isSelected ? 'text-white' : 'text-slate-800'}`}>{line.name}</h2>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-span-4 p-8 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-[2rem]">
                        Select a Work Area to view Lines
                    </div>
                )}
            </div>

            {/* --- 2. Fixed Sticky Filter Bar (UPDATED DESIGN) --- */}
            <div className="sticky top-6 z-30 mb-8">
                <div className="bg-white/80 backdrop-blur-2xl border border-white/50 p-3 rounded-[1.5rem] shadow-xl shadow-slate-200/50 flex flex-col xl:flex-row gap-4 items-center">

                    {/* Left: Segmented Status Toggle */}
                    <div className="bg-slate-100/80 p-1.5 rounded-2xl flex items-center w-full xl:w-auto overflow-x-auto custom-scrollbar">
                        {[
                            { id: '', label: 'All', icon: <List size={14} /> },
                            { id: 'IN_PROGRESS', label: 'Active', icon: <Activity size={14} /> },
                            { id: 'PENDING', label: 'Pending', icon: <Clock size={14} /> },
                            { id: 'COMPLETED', label: 'Done', icon: <CheckCircle2 size={14} /> }
                        ].map(status => (
                            <button
                                key={status.id}
                                onClick={() => handleFilterChange('status', status.id)}
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${statusFilter === status.id
                                    ? 'bg-white text-brand-blue shadow-md shadow-slate-200 scale-100'
                                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                                    }`}
                            >
                                {status.icon}
                                <span className="hidden sm:inline">{status.label}</span>
                            </button>
                        ))}
                    </div>

                    {/* Divider */}
                    <div className="hidden xl:block w-px h-8 bg-slate-200"></div>

                    {/* Middle: Dropdowns (Reduced) */}
                    <div className="flex items-center gap-3 flex-1 w-full xl:w-auto">
                        {/* Area and Line selectors moved/removed */}
                        <div className="relative flex-1 xl:max-w-[200px]">
                            <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                            <input
                                type="date"
                                value={dateFilter}
                                onChange={(e) => handleFilterChange('date', e.target.value)}
                                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white/50 border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 hover:bg-white/80 transition-colors"
                            />
                        </div>
                    </div>

                    {/* Right: Search Bar */}
                    <div className="relative w-full xl:w-64">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchFilter}
                            onChange={(e) => handleFilterChange('search', e.target.value)}
                            placeholder="Search..."
                            className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-brand-green-light/20 transition-all shadow-inner focus:shadow-sm"
                        />
                    </div>
                </div>
            </div>

            {/* --- 3. Bento Grid Layout --- */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* Top Row: Full Width Analytics Graph */}
                <div className="lg:col-span-12">
                    <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 h-[400px] flex flex-col relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                            <TrendingUp size={120} className="text-brand-blue" />
                        </div>
                        <div className="flex justify-between items-center mb-6 relative z-10">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                                    <Activity size={20} className="text-brand-green-dark" /> Stage Distribution
                                </h3>
                                <p className="text-sm text-slate-500 mt-1">Real-time load across all production stages</p>
                            </div>
                        </div>
                        <div className="flex-1 w-full relative z-10">
                            <Bar
                                data={barChartData}
                                options={{
                                    ...chartOptions,
                                    onClick: handleChartClick
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* Left Column: Data Table (Takes 8/12 columns) */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2rem] shadow-xl overflow-hidden min-h-[500px]">
                        <div className="p-6 border-b border-white/50 bg-white/30 backdrop-blur-md flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <h3 className="font-bold text-slate-800 text-lg">Active Job List</h3>
                                {selectedStage && (
                                    <span className="text-xs font-bold text-brand-green-dark bg-brand-green-light/10 px-3 py-1.5 rounded-lg border border-brand-green-light/20 flex items-center gap-1">
                                        Filtered by: {selectedStage}
                                        <button onClick={() => setSelectedStage(null)} className="hover:text-brand-green-dark/70 ml-1">×</button>
                                    </span>
                                )}
                            </div>
                            <span className="text-xs font-bold text-slate-500 bg-white/50 px-3 py-1.5 rounded-lg border border-white/50">
                                {filteredJobs.length} Results
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-slate-700">
                                <thead className="bg-slate-50/50 text-xs uppercase font-bold text-slate-400">
                                    <tr>
                                        <th className="px-8 py-5">Job Details</th>
                                        <th className="px-8 py-5">Location</th>
                                        <th className="px-8 py-5">Status</th>
                                        <th className="px-8 py-5 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/50">
                                    {loading ? (
                                        <tr><td colSpan={4} className="p-12 text-center text-slate-400">Loading...</td></tr>
                                    ) : filteredJobs.length > 0 ? (
                                        filteredJobs.map((job) => (
                                            <tr key={job.id}
                                                onClick={() => navigate(`/manager/jobs/${job.id}`)}
                                                className="group hover:bg-white/40 cursor-pointer transition-colors"
                                            >
                                                <td className="px-8 py-5">
                                                    <div className="font-bold text-brand-blue text-lg">{job.job_number}</div>
                                                    <div className="text-xs text-slate-500 mt-1 font-medium">{job.job_model_name}</div>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <div className="font-bold text-slate-700">{job.work_area_name}</div>
                                                    <div className="text-xs text-slate-500 mt-1">{job.work_line_name || '-'}</div>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <StatusBadge status={job.status} hasIssues={!!job.has_issues} />
                                                </td>
                                                <td className="px-8 py-5 text-right">
                                                    <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/0 group-hover:bg-white/80 transition-colors text-slate-300 group-hover:text-brand-green-dark shadow-sm">
                                                        <ChevronRight size={20} />
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan={4} className="p-12 text-center text-slate-400">No jobs found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Column: Side Visualizations (Takes 4/12 columns) */}
                <div className="lg:col-span-4 space-y-6">

                    {/* 1. Status Doughnut Chart */}
                    <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2rem] p-8 flex flex-col items-center justify-center min-h-[350px] shadow-xl">
                        <h3 className="text-lg font-bold text-slate-800 mb-6 w-full text-left flex items-center gap-2">
                            <PieChart size={20} className="text-brand-green-dark" /> Status Breakdown
                        </h3>
                        <div className="w-full h-[220px] relative">
                            <Doughnut data={doughnutData} options={doughnutOptions} />
                            {/* Center Text */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-5xl font-extrabold text-slate-800 tracking-tighter">{totalJobs}</span>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Jobs</span>
                            </div>
                        </div>
                    </div>

                    {/* 2. Issues Summary List */}
                    <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2rem] overflow-hidden shadow-xl">
                        <div className="p-6 border-b border-white/50 bg-amber-50/50 flex justify-between items-center">
                            <h3 className="font-bold text-amber-800 flex items-center gap-2">
                                <AlertTriangle size={18} className="text-amber-600" /> Recent Issues
                            </h3>
                            <span className="text-xs font-bold bg-amber-100 text-amber-700 px-3 py-1 rounded-full border border-amber-200">{issuesCount} Active</span>
                        </div>
                        <div className="p-6 space-y-4">
                            {jobs.filter(j => j.has_issues).slice(0, 3).map((job) => (
                                <div key={job.id} className="flex items-start gap-4 p-4 rounded-2xl bg-white/60 border border-white/60 hover:bg-white cursor-pointer transition-colors shadow-sm" onClick={() => navigate(`/manager/jobs/${job.id}`)}>
                                    <div className="mt-1.5 w-2.5 h-2.5 rounded-full bg-amber-500 flex-shrink-0 animate-pulse"></div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">{job.job_number}</p>
                                        <p className="text-xs text-slate-500 mt-1">Issue reported at <span className="font-semibold text-slate-700">{job.current_stage_name}</span></p>
                                    </div>
                                    <ChevronRight size={16} className="ml-auto text-slate-300 self-center" />
                                </div>
                            ))}
                            {issuesCount === 0 && (
                                <div className="text-center py-8 text-slate-400 text-sm">
                                    <CheckCircle2 size={36} className="mx-auto text-emerald-300 mb-3" />
                                    No active issues reported.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 3. Efficiency/Target Card */}
                    <div className="bg-gradient-to-br from-brand-green-light to-brand-green-dark rounded-[2rem] p-8 text-white shadow-xl shadow-brand-green-dark/20">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="font-bold text-lg">Daily Target</h3>
                            <span className="text-xs font-bold text-brand-green-dark bg-white px-3 py-1 rounded-full">85% Reached</span>
                        </div>
                        <div className="w-full bg-white/20 rounded-full h-3 mb-6 overflow-hidden backdrop-blur-sm">
                            <div className="bg-white h-3 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]" style={{ width: '85%' }}></div>
                        </div>
                        <div className="flex justify-between text-xs font-bold text-white/90 uppercase tracking-wider">
                            <span>Completed: {completedCount}</span>
                            <span>Target: {Math.ceil(completedCount * 1.2)}</span>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

// --- Subcomponents ---

const StatusBadge = ({ status, hasIssues }: { status: string, hasIssues: boolean }) => (
    <div className="flex flex-col items-start gap-1.5">
        <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide border ${status === 'COMPLETED' ? 'bg-emerald-100/50 text-emerald-700 border-emerald-200' :
            status === 'IN_PROGRESS' ? 'bg-brand-blue/10 text-brand-blue border-brand-blue/20' :
                'bg-slate-100/50 text-slate-600 border-slate-200'
            }`}>
            {status.replace('_', ' ')}
        </span>
        {hasIssues && (
            <span className="flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
                <AlertTriangle size={10} /> Issue Reported
            </span>
        )}
    </div>
);

export default ManagerJobsOverviewPage;