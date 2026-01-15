import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getJobDetail, getJobStages } from './api';
import { JobDetail, JobStage } from '@/types/jobs';
import JobStageTimeline from '@/components/jobs/JobStageTimeline';
import { ArrowLeft, Play, AlertTriangle, Calendar, Layers, CheckCircle2, Clock, MapPin, Box } from 'lucide-react';

const OperatorJobDetailPage: React.FC = () => {
    const { jobId } = useParams<{ jobId: string }>();
    const navigate = useNavigate();
    const [job, setJob] = useState<JobDetail | null>(null);
    const [stages, setStages] = useState<JobStage[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!jobId || isNaN(Number(jobId))) {
            setError("Invalid Job ID");
            setLoading(false);
            return;
        }
        loadJobData(Number(jobId));
    }, [jobId]);

    const loadJobData = async (id: number) => {
        setLoading(true);
        setError(null);
        try {
            const [jobData, stagesData] = await Promise.all([
                getJobDetail(id),
                getJobStages(id)
            ]);

            if (!jobData) {
                setError("Job not found");
            } else {
                setJob(jobData);
                setStages(Array.isArray(stagesData) ? stagesData : []);
            }
        } catch (error: any) {
            console.error("Failed to load job details", error);
            if (error.response && error.response.status === 404) {
                setError("Job not found");
            } else {
                setError(error.message || "Failed to load job details. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleStageClick = (stageId: number) => {
        navigate(`/operator/jobs/${jobId}/stages/${stageId}`);
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'COMPLETED': return { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', icon: <CheckCircle2 size={16} /> };
            case 'IN_PROGRESS': return { bg: 'bg-brand-blue/10', text: 'text-brand-blue', border: 'border-brand-blue/20', icon: <Clock size={16} className="animate-pulse" /> };
            case 'PENDING': return { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', icon: <Clock size={16} /> };
            default: return { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', icon: <Clock size={16} /> };
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[50vh]">
                <div className="w-12 h-12 rounded-full border-[3px] border-slate-200 border-t-brand-green-dark animate-spin"></div>
            </div>
        );
    }

    if (error || !job) {
        return (
            <div className="flex justify-center items-center min-h-[60vh] p-4">
                <div className="bg-white/40 backdrop-blur-xl border border-rose-200 rounded-[2rem] p-10 text-center max-w-md shadow-xl">
                    <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6 text-rose-500 shadow-inner border border-rose-100">
                        <AlertTriangle size={40} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">{error || "Job not found"}</h2>
                    <p className="text-slate-500 mb-8 leading-relaxed">
                        We couldn't load the requested job. It might have been deleted or you may not have permission to view it.
                    </p>
                    <button
                        onClick={() => navigate('/operator/jobs')}
                        className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:scale-105 transition-transform shadow-lg"
                    >
                        Return to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    const currentStageId = stages.find(s => s.order === job.current_stage_order)?.id;
    const currentStage = stages.find(s => s.id === currentStageId);
    const statusConfig = getStatusConfig(job.status);

    return (
        <div className="relative min-h-screen pb-32 p-6 md:p-8 font-sans selection:bg-brand-green-light/30">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[10%] right-[-5%] w-[500px] h-[500px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            <div className="max-w-5xl mx-auto space-y-8">
                {/* Back Button */}
                <button
                    onClick={() => navigate('/operator/jobs')}
                    className="group flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-brand-green-dark transition-colors bg-white/40 px-4 py-2 rounded-xl border border-white/60 w-fit shadow-sm backdrop-blur-md"
                >
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Jobs
                </button>

                {/* Job Header Card */}
                <div className="relative overflow-hidden rounded-[2.5rem] bg-white/60 backdrop-blur-2xl border border-white/60 shadow-2xl shadow-brand-blue/10 p-8">
                    {/* Decorative Gradient Blob */}
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-gradient-to-br from-brand-green-light/20 to-brand-green-dark/20 rounded-full blur-3xl" />

                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative z-10">
                        <div className="flex items-start gap-5">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-green-light to-brand-green-dark flex items-center justify-center text-white shadow-lg shadow-brand-green-dark/30 shrink-0">
                                <Box size={32} strokeWidth={1.5} />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">{job.job_number}</h1>
                                    <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}>
                                        {statusConfig.icon}
                                        {job.status.replace('_', ' ')}
                                    </span>
                                    {job.is_dummy && (
                                        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border bg-amber-100 text-amber-700 border-amber-200">
                                            DUMMY
                                        </span>
                                    )}
                                </div>
                                <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-500 mt-2">
                                    <span className="flex items-center gap-1.5">
                                        <Layers size={16} className="text-brand-green-dark" /> {job.work_area_name}
                                    </span>
                                    <span className="w-1 h-1 rounded-full bg-slate-300 self-center hidden sm:block" />
                                    <span className="flex items-center gap-1.5">
                                        <Calendar size={16} className="text-brand-blue" /> {new Date(job.created_at).toLocaleDateString()}
                                    </span>
                                    {job.route_code && (
                                        <>
                                            <span className="w-1 h-1 rounded-full bg-slate-300 self-center hidden sm:block" />
                                            <span className="flex items-center gap-1.5">
                                                <MapPin size={16} className="text-brand-blue" /> Route: {job.route_code}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Primary Action */}
                        {currentStage && (
                            <button
                                onClick={() => handleStageClick(currentStage.id)}
                                className="group relative overflow-hidden rounded-2xl bg-slate-900 text-white px-8 py-4 font-bold text-lg shadow-xl shadow-brand-green-dark/20 hover:scale-105 hover:shadow-brand-green-dark/40 transition-all duration-300 flex items-center gap-3 w-full lg:w-auto justify-center"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-brand-green-light to-brand-green-dark opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                <span className="relative flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white text-white group-hover:text-brand-green-dark transition-colors">
                                        <Play size={16} fill="currentColor" />
                                    </div>
                                    {job.status === 'PENDING' ? 'Start Job' : 'Continue Job'}
                                </span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Timeline Section */}
                <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2.5rem] p-8 shadow-xl relative overflow-hidden">
                    <div className="flex items-center justify-between mb-10 relative z-10">
                        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                            <span className="w-1.5 h-6 bg-brand-green-dark rounded-full" />
                            Production Stages
                        </h3>
                        <div className="px-4 py-2 bg-white/60 rounded-xl text-sm font-bold text-brand-blue border border-white/60 shadow-sm">
                            {stages.filter(s => s.status.includes('COMPLETED')).length} / {stages.length} Completed
                        </div>
                    </div>

                    <div className="relative z-10 pl-2">
                        {stages.length > 0 ? (
                            <JobStageTimeline
                                stages={stages}
                                currentStageId={currentStageId}
                                onStageClick={handleStageClick}
                            />
                        ) : (
                            <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-300/50 rounded-2xl bg-white/20">
                                <Layers size={48} className="text-slate-300 mb-4" />
                                <p className="text-slate-500 font-medium">No stages defined for this job.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OperatorJobDetailPage;