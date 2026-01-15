import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getIssueDetail, getJobStageChecklist, getJobStagePhotos, updateIssueStatus, sendJobStageForRework } from './api';
import { IssueDetail } from '@/types/issues';
import { JobStagePhoto } from '@/types/media';
import { PhotoGallery } from '@/components/media/PhotoGallery';

const SupervisorIssueDetailPage: React.FC = () => {
    const { issueId } = useParams<{ issueId: string }>();
    const navigate = useNavigate();

    const [issue, setIssue] = useState<IssueDetail | null>(null);
    const [checklist, setChecklist] = useState<any>(null);
    const [photos, setPhotos] = useState<JobStagePhoto[]>([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [comment, setComment] = useState('');

    // Rework Modal State
    const [showReworkModal, setShowReworkModal] = useState(false);
    const [reworkComment, setReworkComment] = useState('');

    useEffect(() => {
        if (issueId) {
            loadData(Number(issueId));
        }
    }, [issueId]);

    const loadData = async (id: number) => {
        try {
            const issueData = await getIssueDetail(id);
            setIssue(issueData);

            // Load related stage data
            if (issueData.job_stage_id) {
                const [checklistData, photosData] = await Promise.all([
                    getJobStageChecklist(issueData.job_stage_id),
                    getJobStagePhotos(issueData.job_stage_id)
                ]);
                setChecklist(checklistData);
                setPhotos(photosData);
            }
        } catch (error) {
            console.error("Failed to load issue details", error);
        } finally {
            setLoading(false);
        }
    };

    const handleResolve = async () => {
        if (!issueId) return;
        if (!window.confirm("Are you sure you want to close this issue?")) return;

        setProcessing(true);
        try {
            await updateIssueStatus(Number(issueId), {
                status: 'RESOLVED',
                comment: comment
            });
            alert("Issue closed successfully.");
            navigate('/supervisor/issues');
        } catch (error) {
            console.error("Failed to close issue", error);
            alert("Failed to close issue.");
        } finally {
            setProcessing(false);
        }
    };

    const handleRework = async () => {
        if (!issueId || !issue) return;

        setProcessing(true);
        try {
            await sendJobStageForRework(issue.job_stage_id, {
                issue_id: Number(issueId),
                comment: reworkComment
            });
            alert("Rework requested successfully.");
            setShowReworkModal(false);
            loadData(Number(issueId)); // Reload to show updated status
        } catch (error) {
            console.error("Failed to send for rework", error);
            alert("Failed to send for rework.");
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-400">Loading issue details...</div>;
    if (!issue) return <div className="p-8 text-center text-red-400">Issue not found</div>;

    return (
        <div className="space-y-6 relative pb-20">
            {/* Header */}
            <div className="bg-white/30 backdrop-blur-xl p-6 rounded-3xl shadow-xl shadow-sage-deep/5 border border-white/40 flex justify-between items-start">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-2xl font-bold text-neutral-dark">Issue #{issue.id}</h1>
                        <span className={`px-2.5 py-1 rounded-lg text-sm font-bold border ${issue.issue_level === 'MAJOR' ? 'bg-red-100/50 text-red-700 border-red-200' :
                            issue.issue_level === 'MEDIUM' ? 'bg-orange-100/50 text-orange-700 border-orange-200' :
                                'bg-yellow-100/50 text-yellow-700 border-yellow-200'
                            }`}>
                            {issue.issue_level}
                        </span>
                        <span className={`px-2.5 py-1 rounded-lg text-sm font-bold border ${issue.resolved ? 'bg-green-100/50 text-green-700 border-green-200' : 'bg-red-100/50 text-red-700 border-red-200'
                            }`}>
                            {issue.resolved ? 'RESOLVED' : 'OPEN'}
                        </span>
                    </div>
                    <p className="text-neutral-mid">
                        Job: <span className="text-neutral-dark font-medium">{issue.job_number}</span> •
                        Stage: <span className="text-neutral-dark font-medium">{issue.stage_name}</span>
                    </p>
                </div>
                <div className="text-right text-sm text-neutral-mid">
                    <p>Reported by: {issue.created_by_name}</p>
                    <p>Date: {new Date(issue.created_at).toLocaleString()}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Issue Details & Actions */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white/30 backdrop-blur-xl p-6 rounded-3xl shadow-xl shadow-sage-deep/5 border border-white/40">
                        <h3 className="text-lg font-bold text-neutral-dark mb-4">Description</h3>
                        <div className="bg-white/50 p-4 rounded-xl border border-white/60 text-neutral-dark min-h-[100px] shadow-sm">
                            {issue.description}
                        </div>
                    </div>

                    {!issue.resolved && (
                        <div className="bg-white/30 backdrop-blur-xl p-6 rounded-3xl shadow-xl shadow-sage-deep/5 border border-white/40">
                            <h3 className="text-lg font-bold text-neutral-dark mb-4">Actions</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm text-neutral-mid mb-1">Supervisor Comments</label>
                                    <textarea
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        className="w-full bg-white/50 border border-white/60 rounded-xl p-3 text-neutral-dark text-sm focus:border-sage-deep focus:ring-sage-deep outline-none shadow-sm placeholder-neutral-mid/50"
                                        rows={3}
                                        placeholder="Add remarks..."
                                    />
                                </div>
                                <div className="flex flex-col gap-3">
                                    <button
                                        onClick={handleResolve}
                                        disabled={processing}
                                        className="w-full py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 font-medium shadow-lg shadow-green-600/20 transition-all"
                                    >
                                        Close Issue (Resolved)
                                    </button>

                                    <button
                                        onClick={() => setShowReworkModal(true)}
                                        disabled={processing}
                                        className="w-full py-2.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 disabled:opacity-50 font-medium shadow-lg shadow-orange-500/20 transition-all"
                                    >
                                        Send for Rework
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right: Context (Photos & Checklist) */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Photos */}
                    <div className="bg-white/30 backdrop-blur-xl p-6 rounded-3xl shadow-xl shadow-sage-deep/5 border border-white/40">
                        <h3 className="text-lg font-bold text-neutral-dark mb-4">Stage Photos</h3>
                        <PhotoGallery photos={photos} />
                    </div>

                    {/* Checklist */}
                    <div className="bg-white/30 backdrop-blur-xl p-6 rounded-3xl shadow-xl shadow-sage-deep/5 border border-white/40">
                        <h3 className="text-lg font-bold text-neutral-dark mb-4">Checklist Data</h3>
                        {checklist && checklist.items && checklist.items.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {checklist.items.map((item: any) => (
                                    <div key={item.definition.id} className="flex justify-between items-center p-4 bg-white/50 rounded-xl border border-white/60 shadow-sm">
                                        <span className="text-neutral-dark text-sm font-medium">{item.definition.label}</span>
                                        <span className="font-bold text-neutral-dark text-sm">
                                            {item.value ? (
                                                item.definition.field_type === 'BOOLEAN' ? (
                                                    item.value.value_boolean ?
                                                        <span className="text-green-600 bg-green-100/50 px-2 py-1 rounded">OK</span> :
                                                        <span className="text-red-600 bg-red-100/50 px-2 py-1 rounded">NOT OK</span>
                                                ) :
                                                    item.definition.field_type === 'NUMERIC' ? item.value.value_numeric :
                                                        item.value.value_text
                                            ) : '-'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-neutral-mid italic">No checklist data available.</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Rework Modal */}
            {showReworkModal && (
                <div className="fixed inset-0 bg-neutral-dark/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl max-w-md w-full border border-white/60 p-8">
                        <h3 className="text-xl font-bold text-neutral-dark mb-4">Send for Rework</h3>
                        <p className="text-neutral-mid mb-6">
                            This will mark the stage as <strong>PENDING REWORK</strong> and notify the operator.
                        </p>
                        <div className="mb-6">
                            <label className="block text-sm text-neutral-dark font-medium mb-2">Rework Instructions</label>
                            <textarea
                                value={reworkComment}
                                onChange={(e) => setReworkComment(e.target.value)}
                                className="w-full bg-white border border-neutral-mid/20 rounded-xl p-3 text-neutral-dark text-sm focus:border-sage-deep focus:ring-sage-deep outline-none shadow-inner"
                                rows={4}
                                placeholder="Describe what needs to be reworked..."
                            />
                        </div>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowReworkModal(false)}
                                className="px-4 py-2 bg-white border border-neutral-mid/20 text-neutral-dark font-medium rounded-xl hover:bg-neutral-50 transition-colors shadow-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRework}
                                disabled={processing || !reworkComment.trim()}
                                className="px-6 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 disabled:opacity-50 font-medium shadow-lg shadow-orange-500/20 transition-all"
                            >
                                Confirm Rework
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SupervisorIssueDetailPage;
