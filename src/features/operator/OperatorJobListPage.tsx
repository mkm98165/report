import React, { useEffect, useState } from 'react';
import { getOperatorJobs } from './api';
import { JobSummary } from '@/types/jobs';
import { useNavigate } from 'react-router-dom';
import {
    Search,
    Filter,
    Box,
    History,
    Clock,
    CheckCircle2,
    AlertTriangle,
    ChevronRight,
    Layers,
    Calendar,
    MapPin,
    ArrowRight,
    Play,
    AlertOctagon
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

const OperatorJobListPage: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [jobs, setJobs] = useState<JobSummary[]>([]);
    const [loading, setLoading] = useState(true);

    // Initialize filter from URL or default to 'ALL'
    const initialFilter = (() => {
        const status = searchParams.get('status');
        const hasIssues = searchParams.get('has_issues');
        if (hasIssues === 'true') return 'ISSUES';
        if (status) return status;
        const scope = searchParams.get('scope'); // Handle history scope legacy
        if (scope === 'history') return 'HISTORY';
        return 'ALL';
    })();

    const [statusFilter, setStatusFilter] = useState<string>(initialFilter);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const params: any = {};

            // Map filter state to API params
            if (statusFilter === 'ISSUES') {
                params.has_issues = true;
            } else if (statusFilter === 'HISTORY') {
                params.history = true;
            } else if (statusFilter !== 'ALL') {
                params.status = statusFilter;
            }

            if (searchQuery) params.search = searchQuery;

            const data = await getOperatorJobs(params);

            // Sorting: Issues -> Active -> Completed
            const sortedData = [...data].sort((a: any, b: any) => {
                if (a.has_issues && !b.has_issues) return -1;
                if (!a.has_issues && b.has_issues) return 1;
                return 0;
            });

            setJobs(sortedData);
        } catch (error) {
            console.error("Error loading jobs", error);
        } finally {
            setLoading(false);
        }
    };

    // Effect to fetch jobs when filter changes
    useEffect(() => {
        fetchJobs();

        // Update URL to match state
        const newParams: any = {};
        if (statusFilter === 'ISSUES') {
            newParams.has_issues = 'true';
        } else if (statusFilter === 'HISTORY') {
            // 'scope=history' handled by API, frontend URL convention can differ or follow suit
            // Let's keep it simple: ?status=HISTORY is not standard param but we can use it for state
            // But API expects scope=history. Let's use internal state convention.
            newParams.scope = 'history';
        } else if (statusFilter !== 'ALL') {
            newParams.status = statusFilter;
        }
        setSearchParams(newParams);

    }, [statusFilter]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchJobs();
    };

    return (
        <div className="relative min-h-screen pb-32 p-6 md:p-8 font-sans selection:bg-brand-green-light/30">
            {/* --- 1. Ambient Mesh Background --- */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-10%] left-[-10%] w-[700px] h-[700px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[10%] right-[-5%] w-[600px] h-[600px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
                <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] bg-brand-green-light/10 rounded-full blur-[100px] mix-blend-multiply animate-pulse delay-1000" />
            </div>

            {/* --- 2. Floating Header & Controls --- */}
            <div className="sticky top-6 z-30 mb-10 space-y-6">
                <div className="bg-white/60 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] p-6 shadow-2xl shadow-brand-blue/10 transition-all duration-300">
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">

                        {/* Title Section */}
                        <div className="flex items-center gap-5">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-green-light to-brand-green-dark flex items-center justify-center text-white shadow-lg shadow-brand-green-dark/30 shrink-0">
                                <Box size={32} strokeWidth={1.5} />
                            </div>
                            <div>
                                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Your Jobs</h1>
                                <p className="text-slate-500 font-medium mt-1">
                                    {statusFilter === 'HISTORY' ? 'Job history archive' :
                                        statusFilter === 'ISSUES' ? 'Jobs requiring attention' :
                                            "Manage your daily assignments"}
                                </p>
                            </div>
                        </div>

                        {/* Controls Group */}
                        <div className="flex flex-col md:flex-row gap-4 w-full lg:w-auto">
                            {/* Segmented Filter */}
                            <div className="bg-slate-100/80 p-1.5 rounded-2xl flex items-center overflow-x-auto no-scrollbar shadow-inner">
                                {[
                                    { id: 'ALL', label: 'All', icon: <Box size={14} /> },
                                    { id: 'PENDING', label: 'Pending', icon: <Clock size={14} /> },
                                    { id: 'IN_PROGRESS', label: 'In Progress', icon: <Play size={14} /> },
                                    { id: 'ISSUES', label: 'Issues', icon: <AlertOctagon size={14} /> },
                                    { id: 'COMPLETED', label: 'Completed', icon: <CheckCircle2 size={14} /> }
                                ].map(filter => (
                                    <button
                                        key={filter.id}
                                        onClick={() => setStatusFilter(filter.id)}
                                        className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold transition-all duration-300 whitespace-nowrap ${statusFilter === filter.id
                                            ? 'bg-white text-brand-blue shadow-md shadow-slate-200/50 scale-100'
                                            : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                                            }`}
                                    >
                                        {filter.icon}
                                        {filter.label}
                                    </button>
                                ))}
                            </div>

                            {/* Search */}
                            <form onSubmit={handleSearch} className="relative group w-full md:w-64">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Search className="text-slate-400 group-focus-within:text-brand-blue transition-colors" size={18} />
                                </div>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search jobs..."
                                    className="w-full pl-11 pr-4 py-4 rounded-2xl bg-white/50 border border-slate-200 text-slate-700 font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:bg-white transition-all shadow-sm"
                                />
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- 3. Job Grid --- */}
            {loading ? (
                <div className="flex justify-center p-20">
                    <div className="w-14 h-14 rounded-full border-[4px] border-slate-200 border-t-brand-green-dark animate-spin shadow-lg"></div>
                </div>
            ) : jobs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    {jobs.map(job => (
                        <GlassJobCard key={job.id} job={job} />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center p-24 bg-white/30 backdrop-blur-xl border border-white/50 rounded-[3rem] text-center border-dashed border-2 border-slate-300/30">
                    <div className="w-24 h-24 bg-white/50 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-indigo-500/10">
                        <Box size={48} className="text-slate-300" />
                    </div>
                    <h3 className="text-2xl font-extrabold text-slate-700">No jobs found</h3>
                    <p className="text-slate-500 mt-2 font-medium max-w-xs mx-auto">
                        Your queue is empty. Try adjusting your filters or check back later.
                    </p>
                </div>
            )}
        </div>
    );
};

// --- 4. Enhanced Glass Job Card Component ---
// Inlined for consistent theming and zero-dependency implementation
const GlassJobCard = ({ job }: { job: JobSummary }) => {
    const navigate = useNavigate();

    // Determine visual style based on status
    const isCompleted = job.status === 'COMPLETED';
    const isIssue = job.has_issues;
    const isActive = job.status === 'IN_PROGRESS';

    const statusColor = isCompleted ? 'text-emerald-600 bg-emerald-50 border-emerald-100' :
        isActive ? 'text-brand-blue bg-brand-blue/10 border-brand-blue/20' :
            'text-slate-500 bg-slate-50 border-slate-100';

    const iconColor = isCompleted ? 'text-emerald-500' : isActive ? 'text-brand-blue' : 'text-slate-400';

    return (
        <div
            onClick={() => navigate(`/operator/jobs/${job.id}`)}
            className={`group relative p-6 bg-white/40 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-brand-blue/10 hover:-translate-y-2 transition-all duration-500 cursor-pointer overflow-hidden ${isIssue ? 'ring-2 ring-rose-300/50' : ''
                }`}>
            {/* Background Glow Effect on Hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            <div className={`absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl opacity-20 group-hover:opacity-30 transition-opacity duration-500 ${isIssue ? 'bg-rose-500' : isCompleted ? 'bg-emerald-500' : 'bg-brand-green-light'
                }`} />

            <div className="relative z-10 flex flex-col h-full">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-2xl bg-white shadow-md flex items-center justify-center border border-white/50 ${iconColor}`}>
                            {isIssue ? <AlertTriangle size={24} className="text-rose-500" /> : <Box size={26} strokeWidth={1.5} />}
                        </div>
                        <div>
                            <h3 className="text-xl font-extrabold text-slate-800 tracking-tight group-hover:text-brand-blue transition-colors">
                                {job.job_number}
                            </h3>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">{job.job_model_name}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest border shadow-sm ${statusColor}`}>
                            {job.status.replace('_', ' ')}
                        </span>
                        {job.is_dummy && (
                            <span className="px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest border shadow-sm bg-amber-100 text-amber-700 border-amber-200">
                                DUMMY
                            </span>
                        )}
                    </div>
                </div>

                {/* Details Grid */}
                <div className="space-y-3 mb-8">
                    <div className="flex items-center gap-3 text-sm font-medium text-slate-600 bg-white/40 p-2.5 rounded-xl border border-white/50">
                        <Layers size={16} className="text-brand-green-dark" />
                        <span className="truncate">{job.work_area_name}</span>
                    </div>
                    {job.route_code && (
                        <div className="flex items-center gap-3 text-sm font-medium text-slate-600 bg-white/40 p-2.5 rounded-xl border border-white/50">
                            <MapPin size={16} className="text-brand-blue" />
                            <span>Route: {job.route_code}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-3 text-sm font-medium text-slate-600 bg-white/40 p-2.5 rounded-xl border border-white/50">
                        <Calendar size={16} className="text-brand-blue" />
                        <span>{new Date(job.created_at).toLocaleDateString()}</span>
                    </div>
                </div>

                {/* Footer / Action Area */}
                <div className="mt-auto pt-6 border-t border-white/50 flex justify-between items-center">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current Stage</span>
                        <span className="text-sm font-bold text-slate-700">{job.current_stage_name || 'Initialized'}</span>
                    </div>

                    <button className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-slate-300 group-hover:text-white group-hover:bg-slate-900 transition-all duration-300 group-hover:scale-110">
                        <ArrowRight size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OperatorJobListPage;