
import React from 'react';
import { format } from 'date-fns';
import { CheckCircle2, XCircle, AlertTriangle, Thermometer, Zap, Activity, User, Calendar, MapPin } from 'lucide-react';
import { cn } from '@/utils/cn';

interface SnapshotProps {
    data: any; // The checksheet object
    onClose?: () => void;
}

export const ChecksheetSnapshotView: React.FC<SnapshotProps> = ({ data }) => {
    if (!data) return <div className="p-8 text-center text-slate-400">No Checksheet Selected</div>;

    const { id, welder, date, work_area, sections, status, issues } = data;

    return (
        <div className="space-y-6">
            {/* Header Card */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-xl">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-2">Checksheet #{id}</h2>
                        <div className="flex gap-4 text-slate-300 text-sm">
                            <span className="flex items-center gap-1"><User size={14} /> {welder}</span>
                            <span className="flex items-center gap-1"><Calendar size={14} /> {date}</span>
                            <span className="flex items-center gap-1"><MapPin size={14} /> {work_area}</span>
                        </div>
                    </div>
                    <div className={cn("px-4 py-2 rounded-full font-bold flex items-center gap-2",
                        status === 'Passed' ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/50" : "bg-rose-500/20 text-rose-400 border border-rose-500/50"
                    )}>
                        {status === 'Passed' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                        {status.toUpperCase()}
                    </div>
                </div>

                {/* Mini Stats */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-black/20 rounded-lg p-3 text-center">
                        <div className="text-xs text-slate-400 uppercase tracking-wider">Defects</div>
                        <div className={cn("text-xl font-bold", issues > 0 ? "text-rose-400" : "text-emerald-400")}>{issues}</div>
                    </div>
                    <div className="bg-black/20 rounded-lg p-3 text-center">
                        <div className="text-xs text-slate-400 uppercase tracking-wider">Sections</div>
                        <div className="text-xl font-bold text-blue-400">{sections.length}</div>
                    </div>
                    <div className="bg-black/20 rounded-lg p-3 text-center">
                        <div className="text-xs text-slate-400 uppercase tracking-wider">Completion</div>
                        <div className="text-xl font-bold text-amber-400">100%</div>
                    </div>
                </div>
            </div>

            {/* Sections List */}
            <div className="space-y-4">
                {sections.map((section: any, idx: number) => (
                    <div key={idx} className="bg-white/5 backdrop-blur-sm rounded-xl overflow-hidden border border-white/10">
                        {/* Section Header */}
                        <div className="px-5 py-3 bg-white/5 flex justify-between items-center border-b border-white/5">
                            <h3 className="font-semibold text-slate-200">{section.label}</h3>
                            <div className={cn("text-xs px-2 py-1 rounded",
                                section.status === 'OK' ? "bg-emerald-500/20 text-emerald-400" :
                                    section.status === 'NOT_OK' ? "bg-rose-500/20 text-rose-400" : "bg-slate-500/20 text-slate-400"
                            )}>
                                {section.status}
                            </div>
                        </div>

                        {/* Questions */}
                        <div className="divide-y divide-white/5">
                            {section.questions.map((q: any, qIdx: number) => (
                                <div key={qIdx} className="px-5 py-3 flex items-center justify-between hover:bg-white/5 transition-colors group">
                                    <div className="flex-1">
                                        <div className="text-sm text-slate-300">{q.label}</div>
                                        {q.is_issue && (
                                            <div className="text-xs text-rose-400 mt-1 flex items-center gap-1 animate-pulse">
                                                <AlertTriangle size={12} /> {q.remark || 'Defect Detected'}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-4">
                                        {/* Value Display */}
                                        <div className="text-right">
                                            <div className={cn("font-mono font-medium",
                                                q.is_issue ? "text-rose-400" : "text-emerald-400"
                                            )}>
                                                {q.value} <span className="text-xs text-slate-500">{q.unit}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
