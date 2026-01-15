import React, { useState, useEffect } from 'react';
import { X, CheckCircle, RefreshCcw } from 'lucide-react';
import { JobIssue } from '@/types/jobs';
import { JobStagePhoto } from '@/types/media';
import { resolveJobIssue, sendJobStageRework, uploadJobStagePhoto } from '@/features/operator/api';
import { GlassButton } from '@/components/ui/GlassButton';
import { PhotoUpload } from '@/components/media/PhotoUpload';

interface IssueDetailModalProps {
    issue: JobIssue | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export const IssueDetailModal: React.FC<IssueDetailModalProps> = ({ issue, isOpen, onClose, onSuccess }) => {
    const [mode, setMode] = useState<'VIEW' | 'RESOLVE' | 'REWORK'>('VIEW');
    const [comment, setComment] = useState('');
    const [workerName, setWorkerName] = useState('');
    const [photos, setPhotos] = useState<JobStagePhoto[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setMode('VIEW');
            setComment('');
            setWorkerName('');
            setPhotos([]);
        }
    }, [isOpen, issue]);

    if (!isOpen || !issue) return null;

    const handlePhotoUploadSuccess = (photo: JobStagePhoto) => {
        setPhotos(prev => [...prev, photo]);
    };

    const removePhoto = (photoId: number) => {
        setPhotos(prev => prev.filter(p => p.id !== photoId));
    };

    const handleResolve = async () => {
        if (!workerName.trim()) {
            alert("Please enter Worker Name");
            return;
        }
        if (!comment.trim()) {
            alert("Please provide resolution notes.");
            return;
        }
        setLoading(true);
        try {
            await resolveJobIssue(issue.id, {
                resolved: true,
                resolution_notes: comment,
                photo_ids: photos.map(p => p.id),
                worker_name: workerName
            });
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Failed to resolve issue", error);
            alert("Failed to resolve issue.");
        } finally {
            setLoading(false);
        }
    };

    const handleRework = async () => {
        if (!workerName.trim()) {
            alert("Please enter Worker Name");
            return;
        }
        if (!comment.trim()) {
            alert("Please provide a reason for rework.");
            return;
        }
        setLoading(true);
        try {
            const finalComment = `${comment}\n[Requested by: ${workerName}]`;
            await sendJobStageRework(issue.job_stage_id, {
                issue_id: issue.id,
                comment: finalComment,
                photo_ids: photos.map(p => p.id)
            });
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Failed to request rework", error);
            alert("Failed to request rework.");
        } finally {
            setLoading(false);
        }
    };

    const getIssueColor = (level: string) => {
        switch (level) {
            case 'CRITICAL': return 'bg-rose-100 text-rose-700 border-rose-200';
            case 'MAJOR': return 'bg-orange-100 text-orange-700 border-orange-200';
            case 'MINOR': return 'bg-amber-100 text-amber-700 border-amber-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
            <div className="relative w-full max-w-2xl bg-white/95 backdrop-blur-2xl border border-white/60 rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-gradient-to-br from-white to-slate-50/50">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getIssueColor(issue.issue_level)}`}>
                                {issue.issue_level}
                            </span>
                            <span className="text-slate-400 text-xs font-medium">#{issue.id} • {issue.created_at ? new Date(issue.created_at).toLocaleString() : ''}</span>
                        </div>
                        <h2 className="text-xl font-bold text-slate-800">Issue at {issue.stage_name}</h2>
                        <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                            <span>Reported by {issue.created_by_name || 'Unknown'}</span>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div className="overflow-y-auto p-6 space-y-6 flex-1">

                    {/* Description */}
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Description</h4>
                        <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{issue.description}</p>
                    </div>

                    {/* Existing Photos */}
                    {issue.photos && issue.photos.length > 0 && (
                        <div>
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Linked Photos</h4>
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                {issue.photos.map((photo: any) => (
                                    <div key={photo.id} className="aspect-square rounded-xl overflow-hidden border border-slate-200 relative group">
                                        <img
                                            src={photo.file_url || `/api/v1/media/${photo.file_path}`}
                                            alt={photo.caption}
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                                            <span className="text-white text-[10px] font-medium truncate">{photo.source_type}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Resolution History if Resolved */}
                    {issue.resolved && (
                        <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100">
                            <div className="flex items-center gap-2 mb-2 text-emerald-700 font-bold">
                                <CheckCircle size={16} />
                                <span>Resolved by {issue.resolved_by_name}</span>
                            </div>
                            <p className="text-emerald-800/80 text-sm mb-1">On {issue.resolved_at ? new Date(issue.resolved_at).toLocaleString() : ''}</p>
                            {issue.resolution_notes && (
                                <p className="text-emerald-900 mt-2 p-3 bg-white/60 rounded-xl text-sm italic border border-emerald-100/50">"{issue.resolution_notes}"</p>
                            )}
                        </div>
                    )}

                    {/* Interactive Modes */}
                    {!issue.resolved && (
                        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-1 overflow-hidden">
                            {mode === 'VIEW' ? (
                                <div className="p-4 flex gap-3">
                                    <button
                                        onClick={() => setMode('RESOLVE')}
                                        className="flex-1 py-4 rounded-2xl bg-emerald-50 text-emerald-700 font-bold hover:bg-emerald-100 transition-colors flex flex-col items-center gap-2 group"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-emerald-600 group-hover:scale-110 transition-transform">
                                            <CheckCircle size={20} />
                                        </div>
                                        <span>Resolve Issue</span>
                                    </button>
                                    <button
                                        onClick={() => setMode('REWORK')}
                                        className="flex-1 py-4 rounded-2xl bg-amber-50 text-amber-700 font-bold hover:bg-amber-100 transition-colors flex flex-col items-center gap-2 group"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-amber-600 group-hover:scale-110 transition-transform">
                                            <RefreshCcw size={20} />
                                        </div>
                                        <span>Request Rework</span>
                                    </button>
                                </div>
                            ) : (
                                <div className="p-5 animate-in slide-in-from-bottom-4 bg-slate-50/50">
                                    {/* Action Header */}
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-bold text-slate-700 flex items-center gap-2">
                                            {mode === 'RESOLVE' ? <CheckCircle className="text-emerald-500" size={20} /> : <RefreshCcw className="text-amber-500" size={20} />}
                                            {mode === 'RESOLVE' ? 'Resolve Issue' : 'Request Rework'}
                                        </h3>
                                        <button onClick={() => setMode('VIEW')} className="text-slate-400 hover:text-slate-600 text-sm font-medium">Cancel</button>
                                    </div>

                                    {/* Form */}
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Worker Name *</label>
                                            <input
                                                type="text"
                                                value={workerName}
                                                onChange={(e) => setWorkerName(e.target.value)}
                                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-slate-400/20 shadow-sm"
                                                placeholder="Enter your name"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
                                                {mode === 'RESOLVE' ? 'Resolution Notes' : 'Rework Reason / Comments'} *
                                            </label>
                                            <textarea
                                                value={comment}
                                                onChange={(e) => setComment(e.target.value)}
                                                className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400/20 h-28 resize-none shadow-sm"
                                                placeholder={mode === 'RESOLVE' ? "Describe how the issue was fixed..." : "Explain why rework is needed..."}
                                            ></textarea>
                                        </div>

                                        {/* Photos */}
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
                                                {mode === 'RESOLVE' ? 'Proof of Resolution (Optional)' : 'Evidence (Optional)'}
                                            </label>

                                            <div className="flex gap-3 overflow-x-auto py-2">
                                                {/* Photo Upload Button */}
                                                <div className="shrink-0 w-20">
                                                    <PhotoUpload
                                                        jobStageId={issue.job_stage_id}
                                                        onUploadSuccess={handlePhotoUploadSuccess}
                                                        compact={true}
                                                    />
                                                </div>

                                                {photos.map(p => (
                                                    <div key={p.id} className="shrink-0 relative w-20 h-20 rounded-xl overflow-hidden group border border-slate-200 shadow-sm bg-white">
                                                        <img src={p.file_url || `/api/v1/media/${p.file_path}`} className="w-full h-full object-cover" alt="Upload" />
                                                        <button
                                                            onClick={() => removePhoto(p.id)}
                                                            className="absolute top-0 right-0 bg-rose-500 text-white p-1 rounded-bl-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                                        >
                                                            <X size={12} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Submit Button */}
                                        <button
                                            onClick={mode === 'RESOLVE' ? handleResolve : handleRework}
                                            disabled={loading}
                                            className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all transform active:scale-95 ${mode === 'RESOLVE'
                                                ? 'bg-emerald-600 shadow-emerald-500/30 hover:bg-emerald-700'
                                                : 'bg-amber-500 shadow-amber-500/30 hover:bg-amber-600'
                                                }`}
                                        >
                                            {loading ? 'Processing...' : (mode === 'RESOLVE' ? 'Confirm Resolution' : 'Submit Rework Request')}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
