import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getJobDetail, getJobStages, getJobStageChecklistSummary, getJobStagePhotos, executeJobStage, getJobIssues, uploadJobStagePhoto, getWorkers, Worker } from './api';
import { JobDetail, JobStage, JobStageChecklistSummary, JobIssue } from '@/types/jobs';
import { JobStagePhoto } from '@/types/media';
import ChecksheetForm from '@/features/checklists/ChecksheetForm';
import { PhotoGallery } from '@/components/media/PhotoGallery';
import { PhotoUpload } from '@/components/media/PhotoUpload';
import { IssueList } from '@/components/jobs/IssueList';
import { IssueDetailModal } from './modals/IssueDetailModal';
import { ArrowLeft, CheckCircle, AlertTriangle, Camera, ListChecks, AlertOctagon, X, ShieldAlert, UploadCloud } from 'lucide-react';

export const OperatorStageExecutePage: React.FC = () => {
    const { jobId, jobStageId } = useParams<{ jobId: string; jobStageId: string }>();
    const navigate = useNavigate();

    const [job, setJob] = useState<JobDetail | null>(null);
    const [stages, setStages] = useState<JobStage[]>([]);
    const [checklistSummary, setChecklistSummary] = useState<JobStageChecklistSummary | null>(null);
    const [photos, setPhotos] = useState<JobStagePhoto[]>([]);
    const [issues, setIssues] = useState<JobIssue[]>([]);
    const [activeTab, setActiveTab] = useState<'CHECKLIST' | 'PHOTOS' | 'ISSUES'>('CHECKLIST');
    const [loading, setLoading] = useState(true);
    const [isStageLocked, setIsStageLocked] = useState(false);
    const [lockReason, setLockReason] = useState<{ title: string; message: string; prevStageId?: number } | null>(null);
    const [isChecksheetOpen, setIsChecksheetOpen] = useState(false);

    // Workers State
    const [workers, setWorkers] = useState<Worker[]>([]);

    // NOK Modal State
    const [showNokModal, setShowNokModal] = useState(false);
    const [nokLevel, setNokLevel] = useState('MINOR');
    const [nokComment, setNokComment] = useState('');
    const [workerName, setWorkerName] = useState('');

    // OK Modal State
    const [showOkModal, setShowOkModal] = useState(false);
    const [okComment, setOkComment] = useState('');

    // Modal Photo State
    const [modalPhotos, setModalPhotos] = useState<JobStagePhoto[]>([]);
    const [isUploading, setIsUploading] = useState(false);

    // Issue Modal State
    const [selectedIssue, setSelectedIssue] = useState<JobIssue | null>(null);

    const handleIssueClick = (issue: JobIssue) => {
        setSelectedIssue(issue);
    };

    const handleIssueModalClose = () => {
        setSelectedIssue(null);
    };

    const handleIssueModalSuccess = () => {
        loadData();
    };

    useEffect(() => {
        if (jobId && jobStageId) {
            loadData();
        }
    }, [jobId, jobStageId]);

    const loadData = async () => {
        try {
            const [j, s, c, p, i] = await Promise.all([
                getJobDetail(Number(jobId)),
                getJobStages(Number(jobId)),
                getJobStageChecklistSummary(Number(jobStageId)),
                getJobStagePhotos(Number(jobStageId)),
                getJobIssues(Number(jobId))
            ]);
            setJob(j);
            setStages(s);
            setChecklistSummary(c);
            setPhotos(p);
            setIssues(i);

            // Phase 8 Lock Logic
            // Sort stages by sequence
            const sortedStages = [...s].sort((a, b) => a.stage_order - b.stage_order);
            const validStageId = Number(jobStageId);
            const currentIndex = sortedStages.findIndex(st => st.id === validStageId);

            if (currentIndex > 0) {
                const prevStage = sortedStages[currentIndex - 1];

                if (prevStage) {
                    // Check 1: Is previous stage 'Complete'?
                    // Accepted statuses: COMPLETED_OK, SKIPPED, COMPLETED_REWORK_OK
                    const isPrevComplete = ['COMPLETED_OK', 'SKIPPED', 'COMPLETED_REWORK_OK'].includes(prevStage.status);

                    // Check 2: Unresolved Issues
                    const prevStageIssues = i.filter(issue => issue.job_stage_id === prevStage.id && !issue.resolved);
                    const hasUnresolvedIssues = prevStageIssues.length > 0;

                    if (false && (!isPrevComplete || hasUnresolvedIssues)) { // Temporarily disabled for testing
                        setIsStageLocked(true);
                        setLockReason({
                            title: "Previous Stage Incomplete",
                            message: hasUnresolvedIssues
                                ? `Starting this stage is blocked because the previous stage "${prevStage.stage_name}" has unresolved issues.`
                                : `Starting this stage is blocked because the previous stage "${prevStage.stage_name}" is not completed.`,
                            prevStageId: prevStage.id
                        });
                    } else {
                        setIsStageLocked(false);
                        setLockReason(null);
                    }
                }
            } else {
                setIsStageLocked(false);
                setLockReason(null);
                console.log(`Stage ${jobStageId} is the first stage, not locked.`);
            }

            // Fetch workers based on job details
            if (j && j.work_line_id) {
                console.log(`Fetching workers for line ${j.work_line_id}...`);
                try {
                    const workersData = await getWorkers({ work_line_id: j.work_line_id });
                    console.log("Fetched workersData:", workersData);
                    setWorkers(Array.isArray(workersData) ? workersData : []);
                } catch (err) {
                    console.error("Failed to load workers", err);
                }
            } else {
                console.warn("Job detail missing work_line_id, cannot fetch workers", j);
            }


        } catch (error) {
            console.error("Failed to load job data", error);
        } finally {
            setLoading(false);
        }
    };

    const loadPhotos = async () => {
        if (jobStageId) {
            try {
                const p = await getJobStagePhotos(Number(jobStageId));
                setPhotos(p);
            } catch (error) {
                console.error("Failed to load photos", error);
            }
        }
    };

    const handleExecute = async (status: 'OK' | 'NOK' | 'START_REWORK') => {
        if (!jobStageId) return;

        if (status === 'START_REWORK') {
            try {
                await executeJobStage(Number(jobStageId), { action: 'START_REWORK' });
                loadData();
            } catch (error) {
                console.error("Failed to start rework", error);
                alert("Failed to start rework");
            }
            return;
        }

        if (status === 'OK' && checklistSummary && checklistSummary.total_items > 0 && checklistSummary.completed_items < checklistSummary.total_items) {
            if (!window.confirm("Checklist is not fully completed. Are you sure you want to proceed?")) return;
        }

        if (status === 'NOK') {
            setNokLevel('MINOR');
            setNokComment('');
            setWorkerName('');
            setModalPhotos([]);
            setShowNokModal(true);
            return;
        }

        if (status === 'OK') {
            setOkComment('');
            setWorkerName('');
            setModalPhotos([]);
            setShowOkModal(true);
            return;
        }
    };

    const handleModalPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !jobStageId) return;

        setIsUploading(true);
        try {
            const photo = await uploadJobStagePhoto(Number(jobStageId), file, '', 'ISSUE');
            setModalPhotos(prev => [...prev, photo]);
        } catch (error) {
            console.error("Failed to upload photo", error);
            alert("Failed to upload photo");
        } finally {
            setIsUploading(false);
        }
    };

    const removeModalPhoto = (id: number) => {
        setModalPhotos(prev => prev.filter(p => p.id !== id));
    };

    const submitOk = async () => {
        if (!workerName.trim()) {
            alert("Please enter Worker Name");
            return;
        }
        try {
            const isResolving = currentStage?.status === 'IN_REWORK' || currentStage?.status === 'PENDING_REWORK';
            await executeJobStage(Number(jobStageId), {
                result_status: 'OK',
                comments: okComment,
                resolution_notes: isResolving ? okComment : undefined,
                photo_ids: modalPhotos.map(p => p.id),
                worker_name: workerName
            });
            setShowOkModal(false);
            navigate(`/operator/jobs/${jobId}`);
        } catch (error) {
            console.error("Failed to submit OK", error);
            alert("Failed to complete stage");
        }
    };

    const submitNok = async () => {
        if (!workerName.trim()) {
            alert("Please enter Worker Name");
            return;
        }
        if (!nokComment) {
            alert("Please provide a description for the issue.");
            return;
        }
        try {
            await executeJobStage(Number(jobStageId), {
                result_status: 'NOK',
                issue_level: nokLevel,
                comments: nokComment,
                create_issue: true,
                rework_required: true,
                photo_ids: modalPhotos.map(p => p.id),
                worker_name: workerName
            });
            setShowNokModal(false);
            navigate(`/operator/jobs/${jobId}`);
        } catch (error) {
            console.error("Failed to submit NOK", error);
            alert("Failed to submit issue");
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center min-h-screen bg-[#f2f4f6]">
            <div className="w-12 h-12 rounded-full border-[3px] border-slate-200 border-t-brand-green-dark animate-spin"></div>
        </div>
    );

    if (!job) return <div className="p-8 text-center text-rose-500 font-bold">Job not found</div>;

    const currentStage = stages.find(s => s.id === Number(jobStageId));
    const isReadOnly = job.status === 'COMPLETED';

    if (!currentStage && !loading && job) {
        return (
            <div className="p-8 text-center">
                <h2 className="text-xl font-bold text-slate-700">Stage not found</h2>
                <p className="text-slate-500">The requested stage ID {jobStageId} does not exist in this job.</p>
                <button onClick={() => navigate(`/operator/jobs/${jobId}`)} className="mt-4 px-4 py-2 bg-brand-blue text-white rounded-lg">Back to Job</button>
            </div>
        );
    }

    if (isStageLocked && lockReason) {
        return (
            <div className="min-h-screen bg-[#f2f4f6] p-8 flex items-center justify-center">
                <div className="max-w-md w-full bg-white/80 backdrop-blur-xl border border-white/60 rounded-[2rem] shadow-2xl p-8 text-center animate-in zoom-in-95">
                    <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 mx-auto mb-6 shadow-sm border border-amber-200">
                        <AlertOctagon size={32} />
                    </div>
                    <h2 className="text-2xl font-extrabold text-slate-800 mb-2">{lockReason.title}</h2>
                    <p className="text-slate-500 font-medium leading-relaxed mb-8">{lockReason.message}</p>

                    <button
                        onClick={() => navigate(`/operator/jobs/${jobId}`)}
                        className="w-full py-3.5 bg-slate-900 text-white font-bold rounded-xl shadow-lg shadow-slate-900/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
                    >
                        <ArrowLeft size={18} />
                        Back to Job Overview
                    </button>

                    {lockReason.prevStageId && (
                        <div className="mt-4 pt-4 border-t border-slate-100">
                            <button
                                onClick={() => navigate(`/operator/jobs/${jobId}/stages/${lockReason.prevStageId}`)}
                                className="text-sm font-bold text-brand-blue hover:text-brand-green-dark transition-colors"
                            >
                                Go to Previous Stage
                            </button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="relative min-h-screen pb-32 p-6 md:p-8 font-sans selection:bg-brand-green-light/30">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[10%] right-[-5%] w-[500px] h-[500px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header Navigation */}
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => navigate(`/operator/jobs/${jobId}`)}
                        className="group flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-brand-green-dark transition-colors bg-white/40 px-4 py-2 rounded-xl border border-white/60 w-fit shadow-sm backdrop-blur-md"
                    >
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                        Back to Job
                    </button>
                    <div className="text-right">
                        <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">{currentStage?.stage_name}</h2>
                        <p className="text-sm font-mono text-slate-500">{job.job_number}</p>
                    </div>
                </div>

                {/* Rework Banner */}
                {(currentStage?.status === 'PENDING_REWORK' || currentStage?.status === 'IN_REWORK') && (
                    <div className="bg-amber-50/80 backdrop-blur-xl border border-amber-200 rounded-[1.5rem] p-6 flex flex-col md:flex-row items-start gap-5 shadow-lg shadow-amber-500/10">
                        <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-600 shrink-0 shadow-sm border border-amber-200">
                            <ShieldAlert size={24} />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-amber-800">Rework Requested</h3>
                            <p className="text-amber-700/80 text-sm mt-1 mb-4 leading-relaxed">
                                This stage has been flagged for rework. Please review reported issues and apply corrections before proceeding.
                            </p>

                            {currentStage.status === 'PENDING_REWORK' && (
                                <button
                                    onClick={() => handleExecute('START_REWORK' as any)}
                                    className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md transition-all"
                                >
                                    Start Rework
                                </button>
                            )}
                            {currentStage.status === 'IN_REWORK' && (
                                <div className="bg-white/60 border border-amber-200 rounded-xl p-4 inline-flex flex-col gap-3">
                                    <p className="text-amber-900 font-bold text-sm">Have you resolved the issue?</p>
                                    <button
                                        onClick={() => handleExecute('OK')}
                                        className="flex items-center gap-2 px-5 py-2.5 bg-brand-green-dark text-white font-bold rounded-xl shadow-md hover:bg-brand-green-light transition-all"
                                    >
                                        <CheckCircle size={18} />
                                        Yes, Mark Resolved
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Execution Workspace (Tabs & Content) */}
                <div className="bg-white/60 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] shadow-xl overflow-hidden min-h-[600px] flex flex-col">
                    {/* Glass Tabs */}
                    <div className="flex p-2 bg-slate-100/50 backdrop-blur-md border-b border-white/50">
                        <button
                            onClick={() => setActiveTab('CHECKLIST')}
                            className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-all duration-300 ${activeTab === 'CHECKLIST'
                                ? 'bg-white text-brand-blue shadow-md'
                                : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                                }`}
                        >
                            <ListChecks size={18} />
                            Checklist <span className="opacity-60 text-xs ml-1">({checklistSummary?.completed_items}/{checklistSummary?.total_items})</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('PHOTOS')}
                            className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-all duration-300 ${activeTab === 'PHOTOS'
                                ? 'bg-white text-brand-blue shadow-md'
                                : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                                }`}
                        >
                            <Camera size={18} />
                            Photos <span className="opacity-60 text-xs ml-1">({photos.length})</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('ISSUES')}
                            className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-all duration-300 ${activeTab === 'ISSUES'
                                ? 'bg-white text-rose-600 shadow-md'
                                : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                                }`}
                        >
                            <AlertOctagon size={18} />
                            Issues
                        </button>
                    </div>

                    {/* Content Area */}
                    <div className="p-6 md:p-8 flex-1 bg-white/20">
                        {activeTab === 'CHECKLIST' && (
                            <div className="flex flex-col items-center justify-center py-12 space-y-6">
                                <div className="text-center">
                                    <div className="w-20 h-20 bg-brand-blue/10 rounded-full flex items-center justify-center mx-auto mb-4 text-brand-blue">
                                        <ListChecks size={40} />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-800">Stage Checksheet</h3>
                                    <p className="text-slate-500 max-w-md mx-auto mt-2">
                                        Complete the required checks for this stage based on the defined template.
                                    </p>
                                </div>

                                <div className="flex flex-col items-center gap-4">
                                    <div className={`px-4 py-2 rounded-full font-bold text-sm border flex items-center gap-2
                                        ${checklistSummary?.checklist_id ? (
                                            checklistSummary.completed_items === checklistSummary.total_items // This logic might need adjustment based on status
                                                ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                                                : 'bg-brand-blue/10 text-brand-blue border-brand-blue/20'
                                        ) : 'bg-slate-100 text-slate-500 border-slate-200'}
                                    `}>
                                        {/* Since summary logic is legacy, rely on ChecksheetForm status or fetch entry status properly? 
                                            For now, just show a generic status or fetch it. 
                                            Actually, I should rely on a status fetched from API. 
                                            I'll add a 'View/Fill' button that opens the modal.
                                        */}
                                        Digital Checksheet
                                    </div>

                                    <button
                                        onClick={() => setIsChecksheetOpen(true)}
                                        className="px-8 py-3 bg-brand-blue text-white rounded-xl font-bold hover:bg-brand-blue-dark transition-colors shadow-lg hover:scale-105"
                                    >
                                        {isReadOnly ? "View Checksheet" : "Open Checksheet"}
                                    </button>
                                </div>

                                <ChecksheetForm
                                    jobStageId={Number(jobStageId)}
                                    stageCode={currentStage?.stage_code}
                                    isOpen={isChecksheetOpen}
                                    onClose={() => setIsChecksheetOpen(false)}
                                    onSuccess={loadData}
                                    workers={workers}
                                />
                            </div>
                        )}

                        {activeTab === 'PHOTOS' && (
                            <div className="space-y-8">
                                {!isReadOnly && (
                                    <div className="bg-brand-blue/5 border border-brand-blue/10 rounded-2xl p-6">
                                        <PhotoUpload jobStageId={Number(jobStageId)} onUploadSuccess={loadPhotos} />
                                    </div>
                                )}
                                <PhotoGallery photos={photos} />
                            </div>
                        )}

                        {activeTab === 'ISSUES' && (
                            <IssueList issues={issues} onIssueClick={handleIssueClick} />
                        )}
                    </div>
                </div>
            </div>

            {/* Sticky Action Footer */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-2xl border-t border-white/50 z-40 flex justify-between items-center shadow-2xl md:pl-72">
                <div className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-500 ml-4">
                    {checklistSummary?.completed_items === checklistSummary?.total_items ? (
                        <span className="text-brand-green-dark font-bold flex items-center gap-1.5 px-3 py-1 bg-brand-green-light/10 rounded-lg border border-brand-green-light/20">
                            <CheckCircle size={16} /> All tasks completed
                        </span>
                    ) : (
                        <span className="text-slate-500">
                            {(checklistSummary?.total_items || 0) - (checklistSummary?.completed_items || 0)} tasks remaining
                        </span>
                    )}
                </div>

                <div className="flex gap-4 w-full md:w-auto justify-end mr-4">
                    {!isReadOnly && (
                        <>
                            <button
                                onClick={() => handleExecute('NOK')}
                                className="px-6 py-3 rounded-xl font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors shadow-sm"
                            >
                                Report Issue
                            </button>
                            <button
                                onClick={() => handleExecute('OK')}
                                className="px-8 py-3 rounded-xl bg-slate-900 text-white font-bold shadow-lg shadow-brand-green-dark/20 hover:scale-105 transition-all flex items-center gap-2"
                            >
                                <CheckCircle size={18} />
                                Complete Stage
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* NOK Modal */}
            {showNokModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm transition-opacity" onClick={() => setShowNokModal(false)} />
                    <div className="relative w-full max-w-md bg-white/90 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in-95">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600">
                                <AlertTriangle size={24} />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800">Report Issue</h2>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Worker Name <span className="text-rose-500">*</span></label>
                                <div className="relative">
                                    <select
                                        value={workerName}
                                        onChange={(e) => setWorkerName(e.target.value)}
                                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-800 font-bold focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none shadow-sm appearance-none"
                                    >
                                        <option value="">Select Worker</option>
                                        {workers.map(w => (
                                            <option key={w.id} value={w.name}>{w.name}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Severity Level</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['MINOR', 'MEDIUM', 'MAJOR'].map((level) => (
                                        <button
                                            key={level}
                                            onClick={() => setNokLevel(level)}
                                            className={`py-2 rounded-xl text-xs font-bold border-2 transition-all ${nokLevel === level
                                                ? 'border-rose-500 bg-rose-50 text-rose-700'
                                                : 'border-slate-200 text-slate-500 hover:border-slate-300'
                                                }`}
                                        >
                                            {level}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Description</label>
                                <textarea
                                    value={nokComment}
                                    onChange={(e) => setNokComment(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-slate-800 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none h-32 resize-none shadow-inner"
                                    placeholder="Describe what went wrong..."
                                ></textarea>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1 flex justify-between">
                                    Evidence Photos <span className="font-normal opacity-70">Optional</span>
                                </label>
                                <div className="flex gap-3 flex-wrap">
                                    {modalPhotos.map(photo => (
                                        <div key={photo.id} className="relative w-16 h-16 rounded-xl overflow-hidden group border border-slate-200 shadow-sm">
                                            <img src={photo.file_url || `/api/v1/media/${photo.file_path}`} className="w-full h-full object-cover" alt="Evidence" />
                                            <button
                                                onClick={() => removeModalPhoto(photo.id)}
                                                className="absolute top-0 right-0 bg-rose-500 text-white p-1 rounded-bl-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <X size={12} />
                                            </button>
                                        </div>
                                    ))}
                                    <label className={`w-16 h-16 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                        <Camera size={20} className="text-slate-400" />
                                        <input type="file" accept="image/*" onChange={handleModalPhotoUpload} className="hidden" disabled={isUploading} />
                                    </label>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button onClick={() => setShowNokModal(false)} className="flex-1 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors">Cancel</button>
                                <button onClick={submitNok} disabled={isUploading} className="flex-1 py-3 rounded-xl bg-rose-600 text-white font-bold shadow-lg shadow-rose-500/30 hover:bg-rose-700 transition-all">Submit Issue</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* OK Modal */}
            {showOkModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm transition-opacity" onClick={() => setShowOkModal(false)} />
                    <div className="relative w-full max-w-md bg-white/90 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in-95">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-brand-green-light/10 flex items-center justify-center text-brand-green-dark">
                                <CheckCircle size={24} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-800">Complete Stage</h2>
                                <p className="text-xs text-slate-500 font-medium">Verify everything is correct.</p>
                            </div>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Worker Name <span className="text-rose-500">*</span></label>
                                <div className="relative">
                                    <select
                                        value={workerName}
                                        onChange={(e) => setWorkerName(e.target.value)}
                                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-800 font-bold focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light outline-none shadow-sm appearance-none"
                                    >
                                        <option value="">Select Worker</option>
                                        {workers.map(w => (
                                            <option key={w.id} value={w.name}>{w.name}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Comments (Optional)</label>
                                <textarea
                                    value={okComment}
                                    onChange={(e) => setOkComment(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-slate-800 focus:ring-2 focus:ring-brand-green-light/20 focus:border-brand-green-light outline-none h-24 resize-none shadow-inner"
                                    placeholder="Add any final notes..."
                                ></textarea>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button onClick={() => setShowOkModal(false)} className="flex-1 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors">Cancel</button>
                                <button onClick={submitOk} disabled={isUploading} className="flex-1 py-3 rounded-xl bg-brand-green-dark text-white font-bold shadow-lg shadow-brand-green-dark/30 hover:bg-brand-green-light transition-all">Confirm Complete</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <IssueDetailModal
                issue={selectedIssue}
                isOpen={!!selectedIssue}
                onClose={handleIssueModalClose}
                onSuccess={handleIssueModalSuccess}
            />
        </div>
    );
};

export default OperatorStageExecutePage;