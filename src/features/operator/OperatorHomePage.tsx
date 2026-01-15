import React, { useEffect, useState } from 'react';
import { getUser } from '@/lib/storage';
import { getOperatorHomeSummary, getOperatorJobs } from './api';
import { OperatorHomeSummary, JobSummary } from '@/types/jobs';
import { Link } from 'react-router-dom';
import {
    Briefcase,
    CheckCircle2,
    AlertTriangle,
    ArrowRight,
    Sun,
    Clock,
    Box,
    Layers,
    Calendar,
    MapPin,
    Play
} from 'lucide-react';

const OperatorHomePage: React.FC = () => {
    const user = getUser();
    const [summary, setSummary] = useState<OperatorHomeSummary | null>(null);
    const [quickJobs, setQuickJobs] = useState<JobSummary[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [summaryData, jobsData] = await Promise.all([
                    getOperatorHomeSummary(),
                    getOperatorJobs({ status: 'IN_PROGRESS' })
                ]);
                setSummary(summaryData);
                // Get top 10 for the carousel
                setQuickJobs(jobsData.slice(0, 10));
            } catch (error) {
                console.error("Error loading home data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-[#f2f4f6]">
                <div className="w-12 h-12 rounded-full border-[3px] border-slate-200 border-t-brand-green-dark animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="relative min-h-screen pb-32 p-6 md:p-8 font-sans selection:bg-brand-green-light/30">
            {/* --- 1. Ambient Mesh Background --- */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[10%] right-[-5%] w-[500px] h-[500px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            <div className="max-w-7xl mx-auto space-y-10">

                {/* --- 2. Welcome Glass Banner --- */}
                <div className="relative overflow-hidden rounded-[2.5rem] bg-white/60 backdrop-blur-2xl border border-white/60 shadow-2xl shadow-brand-blue/5 p-10 flex items-center justify-between group">
                    {/* Decorative Blob */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-brand-green-light/10 to-brand-blue/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-1000"></div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-3">
                            <span className="px-3 py-1 bg-white/50 rounded-full text-xs font-bold text-brand-blue border border-white/50 backdrop-blur-md shadow-sm">
                                Operator Portal
                            </span>
                            <span className="flex items-center gap-1 text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <Sun size={12} className="text-amber-400" /> Morning Shift
                            </span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight">
                            Hello, <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-blue to-brand-green-dark">{user?.username}</span>
                        </h1>
                        <p className="text-lg text-slate-500 mt-2 font-medium">Ready to start your production run?</p>
                    </div>

                    <div className="hidden md:block relative z-10">
                        <Link
                            to="/operator/jobs"
                            className="group flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-[1.5rem] font-bold shadow-xl shadow-slate-900/20 hover:scale-105 transition-all duration-300"
                        >
                            View Queue
                            <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white group-hover:text-slate-900 transition-colors">
                                <ArrowRight size={14} />
                            </div>
                        </Link>
                    </div>
                </div>

                {/* --- 3. Metric Cards Grid --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <MetricCard
                        to="/operator/jobs?status=IN_PROGRESS"
                        label="In Progress"
                        value={summary?.jobs_in_progress || 0}
                        icon={<Clock size={32} strokeWidth={1.5} />}
                        theme="brand-blue"
                    />
                    <MetricCard
                        to="/operator/jobs?status=COMPLETED"
                        label="Completed Today"
                        value={summary?.jobs_completed_today || 0}
                        icon={<CheckCircle2 size={32} strokeWidth={1.5} />}
                        theme="emerald"
                    />
                    <MetricCard
                        to="/operator/jobs?has_issues=true"
                        label="Active Issues"
                        value={summary?.jobs_with_issues || 0}
                        icon={<AlertTriangle size={32} strokeWidth={1.5} />}
                        theme="amber"
                    />
                </div>

                {/* --- 4. Quick Jobs Carousel (Proper Format) --- */}
                <div>
                    <div className="flex items-center justify-between mb-6 px-2">
                        <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                            <div className="w-1.5 h-8 bg-brand-green-dark rounded-full shadow-[0_0_10px_rgba(79,197,69,0.5)]"></div>
                            Quick Access
                        </h3>
                        <Link to="/operator/jobs" className="text-sm font-bold text-brand-blue hover:text-brand-green-dark flex items-center gap-1 transition-colors bg-white/50 px-4 py-2 rounded-xl border border-white/60 shadow-sm hover:bg-white">
                            All Jobs <ArrowRight size={16} />
                        </Link>
                    </div>

                    {quickJobs.length > 0 ? (
                        /* Horizontal Scroll Container */
                        <div className="overflow-x-auto pb-12 -mx-4 px-4 custom-scrollbar snap-x snap-mandatory">
                            <div className="flex gap-6 w-max">
                                {quickJobs.map(job => (
                                    <div key={job.id} className="snap-center">
                                        <GlassJobCard job={job} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="p-16 text-center border-2 border-dashed border-slate-300/50 rounded-[2.5rem] bg-white/20 backdrop-blur-sm flex flex-col items-center justify-center min-h-[300px]">
                            <div className="w-24 h-24 bg-white/40 rounded-full flex items-center justify-center mb-6 text-4xl shadow-inner border border-white/50">
                                ☕
                            </div>
                            <h4 className="text-2xl font-bold text-slate-700 mb-2">All Caught Up!</h4>
                            <p className="text-slate-500 max-w-md mx-auto leading-relaxed font-medium">
                                No active jobs assigned to you right now. Relax, your manager will update your schedule soon.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- Sub-Components ---

const MetricCard = ({ to, label, value, icon, theme }: any) => {
    const themes: any = {
        'brand-blue': { bg: 'from-brand-blue/10 to-brand-green-dark/10', iconBg: 'bg-brand-blue/10', iconText: 'text-brand-blue', text: 'text-brand-blue', border: 'group-hover:border-brand-blue/30' },
        emerald: { bg: 'from-emerald-500/10 to-teal-500/10', iconBg: 'bg-emerald-50', iconText: 'text-emerald-500', text: 'text-emerald-900', border: 'group-hover:border-emerald-200' },
        amber: { bg: 'from-amber-500/10 to-orange-500/10', iconBg: 'bg-amber-50', iconText: 'text-amber-500', text: 'text-amber-900', border: 'group-hover:border-amber-200' },
    };
    const t = themes[theme];

    return (
        <Link to={to} className="group h-full">
            <div className={`h-full bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 flex flex-col items-center text-center relative overflow-hidden ${t.border}`}>
                {/* Hover Gradient */}
                <div className={`absolute inset-0 bg-gradient-to-b ${t.bg} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                <div className={`w-20 h-20 rounded-[1.5rem] ${t.iconBg} flex items-center justify-center ${t.iconText} mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300 border border-white/50`}>
                    {icon}
                </div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</h3>
                <p className={`text-6xl font-black ${t.text} tracking-tighter relative z-10`}>{value}</p>
            </div>
        </Link>
    );
};

// Inline Glass Job Card for the Carousel
const GlassJobCard = ({ job }: { job: JobSummary }) => {
    return (
        <div className="group relative w-[340px] p-6 bg-white/40 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] shadow-xl shadow-brand-blue/5 hover:shadow-2xl hover:shadow-brand-blue/20 hover:-translate-y-2 transition-all duration-500 cursor-pointer overflow-hidden">
            {/* Hover Glow */}
            <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-brand-green-light" />

            <div className="relative z-10 flex flex-col h-full">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-white shadow-md flex items-center justify-center border border-white/50 text-brand-green-dark">
                            <Box size={24} strokeWidth={1.5} />
                        </div>
                        <div>
                            <h3 className="text-xl font-extrabold text-slate-800 tracking-tight group-hover:text-brand-blue transition-colors flex items-center gap-2">
                                {job.job_number}
                                {job.is_dummy && (
                                    <span className="bg-amber-100 text-amber-600 border border-amber-200 text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">
                                        Dummy
                                    </span>
                                )}
                            </h3>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">{job.job_model_name}</p>
                        </div>
                    </div>
                </div>

                {/* Info Lines */}
                <div className="space-y-3 mb-8">
                    <div className="flex items-center gap-3 text-sm font-medium text-slate-600 bg-white/40 p-2.5 rounded-xl border border-white/50">
                        <Layers size={16} className="text-brand-green-dark" />
                        <span className="truncate">{job.work_area_name}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm font-medium text-slate-600 bg-white/40 p-2.5 rounded-xl border border-white/50">
                        <Calendar size={16} className="text-brand-blue" />
                        <span>{new Date(job.created_at).toLocaleDateString()}</span>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-auto pt-6 border-t border-white/50 flex justify-between items-center">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current Stage</span>
                        <span className="text-sm font-bold text-slate-700">{job.current_stage_name || 'Initialized'}</span>
                    </div>

                    <Link to={`/operator/jobs/${job.id}`} className="w-12 h-12 rounded-full bg-slate-900 shadow-lg flex items-center justify-center text-white group-hover:scale-110 transition-transform duration-300">
                        <Play size={20} fill="currentColor" className="ml-1" />
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default OperatorHomePage;