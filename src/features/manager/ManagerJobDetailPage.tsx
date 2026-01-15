import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getJobDetails, getJobStages, getJobIssues } from './api';
import {
    ArrowLeft,
    Calendar,
    CheckCircle2,
    AlertTriangle,
    Clock,
    Layers,
    Factory,
    AlertOctagon,
    Camera,
    User,
    Box,
    FileText
} from 'lucide-react';

// --- Interfaces ---
interface JobSummary {
    total_stages: number;
    completed_ok: number;
    completed_nok: number;
    pending: number;
}

interface JobDetail {
    id: number;
    job_number: string;
    status: string;
    work_area_name: string;
    work_line_name: string;
    job_model_name: string;
    current_stage_order: number;
    created_at: string;
    production_date: string;
    summary: JobSummary;
}

interface JobStagePhoto {
    id: number;
    url: string;
    caption?: string;
}

interface JobStage {
    id: number;
    sequence_order: number;
    stage_name: string;
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED_OK' | 'COMPLETED_NOK';
    is_rework: boolean;
    completed_at?: string;
    completed_by_name?: string;
    performed_by_name?: string;
    photos?: JobStagePhoto[];
}

interface JobIssue {
    id: number;
    stage_name: string;
    issue_level: 'MINOR' | 'MAJOR' | 'CRITICAL';
    description: string;
    created_by_name: string;
    reported_by_name?: string;
    created_at: string;
    resolved: boolean;
    resolved_by_name?: string;
}

const ManagerJobDetailPage: React.FC = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState<JobDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [stages, setStages] = useState<JobStage[]>([]);
    const [issues, setIssues] = useState<JobIssue[]>([]);

    useEffect(() => {
        if (jobId) loadJob();
    }, [jobId]);

    const loadJob = async () => {
        setLoading(true);
        try {
            const [jobData, stagesData, issuesData] = await Promise.all([
                getJobDetails(jobId!),
                getJobStages(jobId!),
                getJobIssues(jobId!)
            ]);
            setJob(jobData);
            setStages(stagesData);
            setIssues(issuesData);
        } catch (error) {
            console.error("Failed to load job details", error);
        } finally {
            setLoading(false);
        }
    };

    // Helper for Status UI
    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'COMPLETED_OK':
                return { color: 'text-emerald-600', bg: 'bg-emerald-500', border: 'border-emerald-200', icon: <CheckCircle2 size={18} /> };
            case 'COMPLETED_NOK':
                return { color: 'text-rose-600', bg: 'bg-rose-500', border: 'border-rose-200', icon: <AlertTriangle size={18} /> };
            case 'IN_PROGRESS':
                return { color: 'text-brand-blue', bg: 'bg-brand-blue', border: 'border-brand-blue/30', icon: <Clock size={18} className="animate-pulse" /> };
            default:
                return { color: 'text-slate-400', bg: 'bg-slate-300', border: 'border-slate-200', icon: <Clock size={18} /> };
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-[#f2f4f6]">
                <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-brand-green-dark animate-spin"></div>
            </div>
        );
    }

    if (!job) return <div className="p-12 text-center text-rose-500 font-bold">Job not found</div>;

    return (
        <div className="relative min-h-screen pb-20 p-6 md:p-10 font-sans selection:bg-brand-green-light/30">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[10%] right-[-5%] w-[500px] h-[500px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            {/* Header Section */}
            <div className="space-y-6 mb-10">
                <button
                    onClick={() => navigate(-1)}
                    className="group flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-brand-green-dark transition-colors bg-white/40 px-4 py-2 rounded-xl border border-white/60 w-fit shadow-sm"
                >
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Dashboard
                </button>

                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                    <div className="flex-1">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-green-light to-brand-green-dark flex items-center justify-center text-white shadow-lg shadow-brand-green-dark/20">
                                <Box size={32} />
                            </div>
                            <div>
                                <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">{job.job_number}</h1>
                                <p className="text-slate-500 font-medium">{job.job_model_name}</p>
                            </div>
                        </div>
                    </div>

                    <div className={`px-6 py-3 rounded-2xl backdrop-blur-md border border-white/40 font-bold text-lg shadow-sm flex items-center gap-2 ${job.status === 'COMPLETED' ? 'bg-emerald-100/80 text-emerald-700' :
                        job.status === 'IN_PROGRESS' ? 'bg-brand-blue/10 text-brand-blue' : 'bg-white/60 text-slate-600'
                        }`}>
                        {job.status === 'COMPLETED' && <CheckCircle2 size={20} />}
                        {job.status.replace('_', ' ')}
                    </div>
                </div>

                {/* Job Metadata Bar */}
                <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-2 px-4 py-2 bg-white/40 border border-white/60 rounded-xl text-slate-600 text-sm font-semibold">
                        <Factory size={16} className="text-brand-green-dark" />
                        {job.work_area_name}
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-white/40 border border-white/60 rounded-xl text-slate-600 text-sm font-semibold">
                        <Layers size={16} className="text-brand-blue" />
                        {job.work_line_name}
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-white/40 border border-white/60 rounded-xl text-slate-600 text-sm font-semibold">
                        <Calendar size={16} className="text-rose-500" />
                        {new Date(job.production_date).toLocaleDateString()}
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[1.5rem] p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-all">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                        <CheckCircle2 size={24} />
                    </div>
                    <div>
                        <p className="text-3xl font-extrabold text-slate-800">{job.summary.completed_ok}</p>
                        <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Passed</p>
                    </div>
                </div>

                <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[1.5rem] p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-all">
                    <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600">
                        <AlertOctagon size={24} />
                    </div>
                    <div>
                        <p className="text-3xl font-extrabold text-slate-800">{job.summary.completed_nok}</p>
                        <p className="text-xs font-bold text-rose-600 uppercase tracking-wider">Issues</p>
                    </div>
                </div>

                <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[1.5rem] p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-all">
                    <div className="w-12 h-12 rounded-2xl bg-brand-blue/10 flex items-center justify-center text-brand-blue">
                        <Clock size={24} />
                    </div>
                    <div>
                        <p className="text-3xl font-extrabold text-slate-800">{job.summary.pending}</p>
                        <p className="text-xs font-bold text-brand-blue uppercase tracking-wider">Pending</p>
                    </div>
                </div>

                <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[1.5rem] p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-all">
                    <div className="w-12 h-12 rounded-2xl bg-brand-green-light/10 flex items-center justify-center text-brand-green-dark">
                        <Layers size={24} />
                    </div>
                    <div>
                        <p className="text-3xl font-extrabold text-slate-800">{job.summary.total_stages}</p>
                        <p className="text-xs font-bold text-brand-green-dark uppercase tracking-wider">Total Stages</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Main Timeline Column */}
                <div className="xl:col-span-2 space-y-8">
                    <h3 className="text-xl font-bold text-slate-700 flex items-center gap-2">
                        <div className="w-1.5 h-6 bg-brand-green-dark rounded-full" />
                        Production Timeline
                    </h3>

                    <div className="relative pl-6 space-y-10 before:absolute before:inset-0 before:ml-6 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-brand-green-light/20 before:to-transparent before:-z-10 pb-10">
                        {stages.map((stage) => {
                            const config = getStatusConfig(stage.status);

                            return (
                                <div key={stage.id} className="relative pl-10 group">
                                    {/* Timeline Dot */}
                                    <div className={`absolute left-0 top-8 -translate-x-1/2 w-10 h-10 rounded-full border-[4px] border-[#f2f4f6] ${config.bg} text-white flex items-center justify-center shadow-lg z-10`}>
                                        {config.icon}
                                    </div>

                                    <div className={`bg-white/60 backdrop-blur-xl border border-white/60 rounded-[1.5rem] p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden ${stage.status === 'COMPLETED_NOK' ? 'ring-2 ring-rose-200' : ''
                                        }`}>
                                        {/* Status Glow */}
                                        <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-20 pointer-events-none ${stage.status === 'COMPLETED_NOK' ? 'bg-rose-500' :
                                            stage.status === 'COMPLETED_OK' ? 'bg-emerald-500' : 'bg-slate-300'
                                            }`} />

                                        <div className="flex justify-between items-start mb-4 relative z-10">
                                            <div>
                                                <div className="flex items-center gap-3 mb-1">
                                                    <span className="text-xs font-mono font-bold text-slate-400 bg-white/50 px-2 py-0.5 rounded-lg border border-white/50">
                                                        STEP {stage.sequence_order}
                                                    </span>
                                                    {stage.is_rework && (
                                                        <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-700 rounded-lg uppercase tracking-wide border border-amber-200">
                                                            Rework
                                                        </span>
                                                    )}
                                                </div>
                                                <h4 className={`text-xl font-bold ${stage.status === 'PENDING' ? 'text-slate-400' : 'text-slate-800'}`}>
                                                    {stage.stage_name}
                                                </h4>
                                            </div>
                                            {stage.completed_at && (
                                                <div className="text-right">
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Completed</span>
                                                    <span className="text-sm font-bold text-slate-700 bg-white/50 px-2 py-1 rounded-lg">
                                                        {new Date(stage.completed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Stage Metadata */}
                                        <div className="flex items-center gap-4 text-xs font-medium text-slate-500 border-t border-slate-200/50 pt-4 mt-2 relative z-10">
                                            <div className="flex flex-col gap-2 mt-1">
                                                {stage.performed_by_name && (
                                                    <div className="flex items-center gap-2 bg-white/40 px-3 py-1.5 rounded-lg border border-white/50 w-fit">
                                                        <span className="text-[10px] font-bold bg-brand-green-light/10 text-brand-green-dark px-1.5 py-0.5 rounded border border-brand-green-light/20">DEO</span>
                                                        <span className="text-xs text-slate-700 font-semibold">{stage.performed_by_name}</span>
                                                    </div>
                                                )}
                                                {stage.completed_by_name && (
                                                    <div className="flex items-center gap-2 bg-white/40 px-3 py-1.5 rounded-lg border border-white/50 w-fit">
                                                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-200">WORKER</span>
                                                        <span className="text-xs text-slate-700 font-semibold">{stage.completed_by_name}</span>
                                                    </div>
                                                )}
                                                {!stage.performed_by_name && !stage.completed_by_name && (
                                                    <div className="flex items-center gap-2 bg-white/40 px-3 py-1.5 rounded-lg border border-white/50 w-fit">
                                                        <User size={14} className="text-slate-400" />
                                                        <span className="text-xs text-slate-400 italic">Unassigned</span>
                                                    </div>
                                                )}
                                            </div>

                                            {stage.photos && stage.photos.length > 0 && (
                                                <div className="flex items-center gap-2 bg-sky-50/50 px-3 py-1.5 rounded-lg border border-sky-100 text-sky-700">
                                                    <Camera size={14} />
                                                    <span className="font-bold">{stage.photos.length} Photos</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Photo Strip */}
                                        {stage.photos && stage.photos.length > 0 && (
                                            <div className="mt-5 flex gap-3 overflow-x-auto pb-2 custom-scrollbar relative z-10">
                                                {stage.photos.map((photo) => (
                                                    <div key={photo.id} className="relative flex-shrink-0 group/photo cursor-pointer">
                                                        <img
                                                            src={photo.url}
                                                            alt="Evidence"
                                                            className="h-24 w-24 object-cover rounded-xl border-2 border-white shadow-sm transition-transform hover:scale-105 hover:shadow-lg"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Right Column: Issues & Meta */}
                <div className="space-y-8">
                    <h3 className="text-xl font-bold text-slate-700 flex items-center gap-2">
                        <AlertTriangle size={20} className="text-rose-500" /> Issue Log
                    </h3>

                    {issues.length === 0 ? (
                        <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[1.5rem] p-8 text-center flex flex-col items-center">
                            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4 text-emerald-300">
                                <CheckCircle2 size={32} />
                            </div>
                            <p className="text-slate-500 font-medium">Clean Run</p>
                            <p className="text-xs text-slate-400 mt-1">No issues reported on this job.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {issues.map((issue) => (
                                <div key={issue.id} className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-[1.5rem] p-5 relative overflow-hidden group shadow-sm hover:shadow-lg transition-all">
                                    {/* Red Stripe */}
                                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-rose-500" />

                                    <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <AlertTriangle size={80} className="text-rose-500" />
                                    </div>

                                    <div className="relative z-10 pl-4">
                                        <div className="flex justify-between items-start mb-3">
                                            <span className="text-[10px] font-mono font-bold text-slate-400">#{issue.id}</span>
                                            <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-lg tracking-wider ${issue.issue_level === 'CRITICAL' ? 'bg-rose-100 text-rose-700' :
                                                issue.issue_level === 'MAJOR' ? 'bg-orange-100 text-orange-700' :
                                                    'bg-amber-100 text-amber-700'
                                                }`}>
                                                {issue.issue_level}
                                            </span>
                                        </div>

                                        <h4 className="font-bold text-slate-800 mb-2">{issue.stage_name}</h4>
                                        <div className="bg-rose-50/50 p-3 rounded-xl border border-rose-100 text-sm text-slate-600 mb-4 italic">
                                            "{issue.description}"
                                        </div>

                                        <div className="flex justify-between items-center text-xs font-medium text-slate-400 border-t border-slate-100 pt-3">
                                            <span className="flex items-center gap-1.5">
                                                <User size={12} /> {issue.reported_by_name || issue.created_by_name}
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <Calendar size={12} /> {new Date(issue.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManagerJobDetailPage;