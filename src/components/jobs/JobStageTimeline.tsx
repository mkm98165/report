import React from 'react';
import clsx from 'clsx';
import { JobStage } from '@/types/jobs';
import { Check, Clock, AlertTriangle, Play } from 'lucide-react';

interface JobStageTimelineProps {
    stages: JobStage[];
    currentStageId?: number;
    onStageClick?: (stageId: number) => void;
}

const JobStageTimeline: React.FC<JobStageTimelineProps> = ({ stages, currentStageId, onStageClick }) => {
    return (
        <div className="relative pl-4">
            {/* Vertical Line */}
            <div className="absolute left-[27px] top-4 bottom-4 w-0.5 bg-white/30" />

            <div className="space-y-8 relative">
                {stages.map((stage, index) => {
                    const isSelected = currentStageId === stage.id;
                    const isCurrent = stage.is_current;
                    const isCompleted = stage.status.includes('COMPLETED');
                    const isIssue = stage.status.includes('NOK') || stage.status.includes('REWORK');

                    return (
                        <div
                            key={stage.id}
                            className={`relative flex items-start group ${onStageClick ? 'cursor-pointer' : ''}`}
                            onClick={() => onStageClick && onStageClick(stage.id)}
                        >
                            {/* Bubble */}
                            <div
                                className={clsx(
                                    'absolute left-0 w-14 h-14 rounded-2xl flex items-center justify-center border transition-all duration-300 shadow-sm z-10',
                                    isSelected
                                        ? 'bg-sage-deep text-white border-sage-light shadow-lg scale-110'
                                        : isCurrent
                                            ? 'bg-white/80 backdrop-blur-md border-sage-warm text-sage-dark ring-4 ring-sage-warm/20'
                                            : isIssue
                                                ? 'bg-amber-100/80 backdrop-blur-md border-amber-200 text-amber-600'
                                                : isCompleted
                                                    ? 'bg-mint-100/80 backdrop-blur-md border-mint-200 text-mint-600'
                                                    : 'bg-white/20 backdrop-blur-sm border-white/30 text-neutral-mid'
                                )}
                            >
                                {isCompleted ? <Check size={24} /> :
                                    isIssue ? <AlertTriangle size={24} /> :
                                        isCurrent ? <Play size={24} fill="currentColor" /> :
                                            <span className="text-lg font-bold">{index + 1}</span>}
                            </div>

                            {/* Content */}
                            <div className="ml-20 pt-1 flex-1">
                                <div className="flex items-center justify-between">
                                    <h4
                                        className={clsx(
                                            'text-lg font-bold transition-colors',
                                            isSelected ? 'text-sage-dark' : isCurrent ? 'text-sage-dark' : 'text-neutral-dark'
                                        )}
                                    >
                                        {stage.stage_name}
                                    </h4>
                                    {stage.status !== 'PENDING' && (
                                        <span className={clsx(
                                            'text-xs font-bold px-2 py-1 rounded-lg border',
                                            isCompleted ? 'bg-mint-100/50 text-mint-700 border-mint-200' :
                                                isIssue ? 'bg-amber-100/50 text-amber-700 border-amber-200' :
                                                    'bg-white/40 text-neutral-mid border-white/50'
                                        )}>
                                            {stage.status.replace(/_/g, ' ')}
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center gap-3 mt-1">
                                    {stage.expected_role && (
                                        <span className="text-xs font-medium text-neutral-mid bg-white/30 px-2 py-0.5 rounded border border-white/40">
                                            {stage.expected_role}
                                        </span>
                                    )}
                                    {stage.rework_count > 0 && (
                                        <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
                                            <AlertTriangle size={10} />
                                            Rework #{stage.rework_count}
                                        </span>
                                    )}
                                </div>
                                {stage.completed_by_name && (
                                    <div className="mt-2 space-y-1">
                                        {stage.performed_by_name && (
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-[9px] font-bold bg-slate-100 text-slate-600 px-1 py-0.5 rounded border border-slate-200">DEO</span>
                                                <span className="text-xs text-neutral-dark">{stage.performed_by_name}</span>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[9px] font-bold bg-mint-100 text-mint-700 px-1 py-0.5 rounded border border-mint-200">WORKER</span>
                                            <span className="text-xs font-semibold text-neutral-dark">{stage.completed_by_name}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default JobStageTimeline;
