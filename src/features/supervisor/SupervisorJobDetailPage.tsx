import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSupervisorJobDetail, getJobStageChecklist, getJobStagePhotos } from './api';
import { JobDetail, JobStage, JobStagePhoto } from '@/types/jobs';
import JobStageTimeline from '@/components/jobs/JobStageTimeline';
import JobStatusBadge from '@/components/jobs/JobStatusBadge';
import { PhotoGallery } from '@/components/media/PhotoGallery';

const SupervisorJobDetailPage: React.FC = () => {
    const { jobId } = useParams<{ jobId: string }>();
    const navigate = useNavigate();
    const [job, setJob] = useState<JobDetail | null>(null);
    const [stages, setStages] = useState<JobStage[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Stage Detail Modal State
    const [selectedStage, setSelectedStage] = useState<JobStage | null>(null);
    const [stageChecklist, setStageChecklist] = useState<any>(null);
    const [stagePhotos, setStagePhotos] = useState<JobStagePhoto[]>([]);
    const [loadingStage, setLoadingStage] = useState(false);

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
            const { job: jobData, stages: stagesData } = await getSupervisorJobDetail(id);
            if (!jobData) {
                setError("Job not found");
            } else {
                setJob(jobData);
                setStages(stagesData || []);
            }
        } catch (error: any) {
            console.error("Failed to load job details", error);
            if (error.response && error.response.status === 404) {
                setError("Job not found");
            } else {
                setError(error.message || "Failed to load job details");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleStageClick = async (stageId: number) => {
        const stage = stages.find(s => s.id === stageId);
        if (!stage) return;

        setSelectedStage(stage);
        setLoadingStage(true);
        try {
            const [checklist, photos] = await Promise.all([
                getJobStageChecklist(stageId),
                getJobStagePhotos(stageId)
            ]);
            setStageChecklist(checklist);
            setStagePhotos(photos);
        } catch (error) {
            console.error("Failed to load stage details", error);
            // Don't block modal, just show empty/error state inside
        } finally {
            setLoadingStage(false);
        }
    };

    const closeStageModal = () => {
        setSelectedStage(null);
        setStageChecklist(null);
        setStagePhotos([]);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-400">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
                <p>Loading job details...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
                <div className="bg-slate-800 p-8 rounded-lg border border-slate-700 max-w-md">
                    <div className="text-red-500 mb-4">
                        <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">{error}</h2>
                    <p className="text-slate-400 mb-6">
                        We couldn't load the requested job. It might have been deleted or you may not have permission to view it.
                    </p>
                    <button
                        onClick={() => navigate('/supervisor/jobs')}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded transition-colors"
                    >
                        Back to Jobs
                    </button>
                </div>
            </div>
        );
    }

    if (!job) return null;

    return (
        <div className="space-y-6 relative pb-20">
            {/* Header */}
            <div className="bg-white/30 backdrop-blur-xl p-6 rounded-3xl shadow-xl shadow-sage-deep/5 border border-white/40">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-3xl font-bold text-neutral-dark">{job.job_number}</h1>
                            <JobStatusBadge status={job.status} />
                        </div>
                        <p className="text-neutral-mid">{job.work_area_name} • {job.customer_name}</p>
                    </div>
                    <div className="text-left md:text-right text-sm text-neutral-mid">
                        <p>Created: {new Date(job.created_at).toLocaleDateString()}</p>
                        <p>Route: {job.route_code}</p>
                    </div>
                </div>
            </div>

            {/* Timeline */}
            <div className="bg-white/30 backdrop-blur-xl p-6 rounded-3xl shadow-xl shadow-sage-deep/5 border border-white/40">
                <h3 className="text-xl font-bold text-neutral-dark mb-6">Production Stages</h3>
                <JobStageTimeline
                    stages={stages}
                    currentStageId={stages.find(s => s.order === job.current_stage_order)?.id}
                    onStageClick={handleStageClick}
                />
            </div>

            {/* Stage Detail Modal */}
            {selectedStage && (
                <div className="fixed inset-0 bg-neutral-dark/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col border border-white/60">
                        <div className="p-6 border-b border-neutral-mid/10 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-neutral-dark">{selectedStage.stage_name} Details</h3>
                            <button onClick={closeStageModal} className="text-neutral-mid hover:text-neutral-dark transition-colors">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        <div className="p-8 overflow-y-auto flex-1">
                            {loadingStage ? (
                                <div className="text-center py-8 text-neutral-mid">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sage-deep mx-auto mb-2"></div>
                                    Loading details...
                                </div>
                            ) : (
                                <div className="space-y-8">
                                    {/* Checklist Section */}
                                    <div>
                                        <h4 className="text-lg font-semibold text-neutral-dark mb-4 border-b border-neutral-mid/10 pb-2">Checklist</h4>
                                        {stageChecklist && stageChecklist.items && stageChecklist.items.length > 0 ? (
                                            <div className="space-y-2">
                                                {stageChecklist.items.map((item: any) => (
                                                    <div key={item.definition.id} className="flex justify-between items-center p-4 bg-white/50 rounded-xl border border-white/60 shadow-sm">
                                                        <span className="text-neutral-dark font-medium">{item.definition.label}</span>
                                                        <span className="font-bold text-neutral-dark">
                                                            {item.value ? (
                                                                item.definition.field_type === 'BOOLEAN' ? (
                                                                    item.value.value_boolean ?
                                                                        <span className="text-green-600 bg-green-100/50 px-2 py-1 rounded">OK</span> :
                                                                        <span className="text-red-600 bg-red-100/50 px-2 py-1 rounded">NOT OK</span>
                                                                ) :
                                                                    item.definition.field_type === 'NUMERIC' ? item.value.value_numeric :
                                                                        item.value.value_text
                                                            ) : <span className="text-neutral-mid">-</span>}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-neutral-mid italic">No checklist data available.</p>
                                        )}
                                    </div>

                                    {/* Photos Section */}
                                    <div>
                                        <h4 className="text-lg font-semibold text-neutral-dark mb-4 border-b border-neutral-mid/10 pb-2">Photos</h4>
                                        <PhotoGallery photos={stagePhotos} />
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-6 border-t border-neutral-mid/10 bg-white/50 flex justify-end rounded-b-3xl">
                            <button
                                onClick={closeStageModal}
                                className="px-6 py-2.5 bg-white border border-neutral-mid/20 text-neutral-dark font-medium rounded-xl hover:bg-neutral-50 transition-colors shadow-sm"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SupervisorJobDetailPage;
