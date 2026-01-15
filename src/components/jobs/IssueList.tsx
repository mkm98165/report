import React from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { JobIssue } from '@/types/jobs';

interface IssueListProps {
    issues: JobIssue[];
    onIssueClick?: (issue: JobIssue) => void;
}

export const IssueList: React.FC<IssueListProps> = ({ issues, onIssueClick }) => {
    if (issues.length === 0) {
        return (
            <div className="text-center py-12 text-neutral-mid/70 border-2 border-dashed border-white/40 rounded-2xl bg-white/20">
                <div className="w-12 h-12 rounded-full bg-white/40 flex items-center justify-center mx-auto mb-3 text-neutral-mid">
                    <CheckCircle size={24} />
                </div>
                <p className="font-medium">No issues reported for this job.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {issues.map((issue) => {
                const issuePhotos = issue.photos?.filter((p: any) => p.source_type === 'ISSUE') || [];
                const resolutionPhotos = issue.photos?.filter((p: any) => p.source_type === 'ISSUE_RESOLUTION') || [];

                return (
                    <GlassCard
                        key={issue.id}
                        onClick={() => onIssueClick && onIssueClick(issue)}
                        className={`p-5 border transition-all duration-300 ${onIssueClick ? 'cursor-pointer hover:shadow-md hover:scale-[1.01]' : ''} ${issue.resolved
                            ? 'bg-mint-50/40 border-mint-200'
                            : 'bg-red-50/40 border-red-200 shadow-red-100/50 hover:shadow-red-200/50'
                            }`}
                    >
                        {/* Header */}
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                                <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wide border ${issue.issue_level === 'CRITICAL' ? 'bg-rose-100 text-rose-700 border-rose-200' :
                                    issue.issue_level === 'MAJOR' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                                        'bg-amber-100 text-amber-700 border-amber-200' // MINOR
                                    }`}>
                                    {issue.issue_level}
                                </span>
                                <span className="text-sage-dark font-bold text-sm">{issue.stage_name}</span>
                            </div>
                            <span className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border backdrop-blur-md ${issue.resolved
                                ? 'bg-mint-100/50 text-mint-700 border-mint-200'
                                : 'bg-red-100/50 text-red-700 border-red-200'
                                }`}>
                                {issue.resolved ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
                                {issue.resolved ? 'RESOLVED' : 'OPEN'}
                            </span>
                        </div>

                        {/* Description */}
                        <p className="text-neutral-dark font-medium mb-3 leading-relaxed text-sm">{issue.description}</p>

                        {/* Issue Photos */}
                        {issuePhotos.length > 0 && (
                            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                                {issuePhotos.map((p: any) => (
                                    <div key={p.id} className="relative group rounded-lg overflow-hidden w-20 h-20 border border-white/50 shrink-0">
                                        <img src={p.file_url || p.url || `/api/v1/media/${p.file_path}`} alt={p.caption} className="w-full h-full object-cover" />
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Resolution Section */}
                        {issue.resolved && (
                            <div className="mt-4 pt-4 border-t border-mint-200/50 bg-mint-100/30 -mx-5 -mb-5 p-5 rounded-b-2xl">
                                <div className="flex items-center gap-2 mb-2 text-mint-800 font-bold text-xs uppercase tracking-wider">
                                    <CheckCircle size={12} /> Resolution Details
                                </div>
                                <p className="text-neutral-dark text-sm mb-3">{issue.resolution_notes || "No resolution notes provided."}</p>

                                {resolutionPhotos.length > 0 && (
                                    <div className="flex gap-2 mb-2 overflow-x-auto pb-2">
                                        {resolutionPhotos.map((p: any) => (
                                            <div key={p.id} className="relative group rounded-lg overflow-hidden w-20 h-20 border border-white/50 shrink-0">
                                                <img src={p.file_url || p.url || `/api/v1/media/${p.file_path}`} alt={p.caption} className="w-full h-full object-cover" />
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="flex justify-between items-center text-xs font-medium text-mint-700/70">
                                    <span>Resolved by {issue.resolved_by_name}</span>
                                    <span>{issue.resolved_at ? new Date(issue.resolved_at).toLocaleString() : ''}</span>
                                </div>
                            </div>
                        )}

                        {/* Time Footer */}
                        {!issue.resolved && (
                            <div className="flex justify-between items-center text-xs font-medium text-neutral-mid pt-3 border-t border-red-200/30">
                                <span className="flex items-center gap-1.5">
                                    <div className="w-5 h-5 rounded-full bg-sage-warm/30 flex items-center justify-center text-sage-dark font-bold text-[10px]">
                                        {(issue.reported_by_name || issue.created_by_name)?.charAt(0) || '?'}
                                    </div>
                                    {issue.reported_by_name || issue.created_by_name}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Clock size={12} />
                                    {issue.created_at ? new Date(issue.created_at).toLocaleString() : ''}
                                </span>
                            </div>
                        )
                        }
                    </GlassCard>
                );
            })}
        </div >
    );
};
