import React from 'react';
import { useDrilldown } from '@/features/checkdash/context/DrilldownContext';
import { useCheckdashOccurrences } from '../../hooks/useCheckdash';
import { ChecksheetSnapshotView } from './ChecksheetSnapshotView';
import { Calendar, User, AlertCircle, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface DrilldownContentProps {
    context?: any;
}

export const DrilldownContent: React.FC<DrilldownContentProps> = () => {
    const { state, openSnapshot } = useDrilldown();

    // Determine filters based on drilldown context
    const filters = React.useMemo(() => {
        const f: any = {};
        if (state.type === 'welder') f.welder_name = state.id;
        if (state.type === 'section') f.section_key = state.id;
        if (state.type === 'date') f.date = state.id; // Expects YYYY-MM-DD
        if (state.type === 'defect') f.defect_type = state.id; // Backend needs to support this
        if (state.type === 'defects') f.has_defects = true; // Show only NOT OK

        // Pass global date range if possible, but for now specific drilldown ignores date 
        // or assumes "All Time" unless passed. 
        // TODO: Access global filters via context if needed.
        return f;
    }, [state.type, state.id]);

    const { data, isLoading } = useCheckdashOccurrences(filters);

    if (state.level === 2 && state.id) {
        return <ChecksheetSnapshotView checksheetId={parseInt(state.id)} />;
    }

    if (isLoading) {
        return <div className="flex justify-center items-center h-48"><Loader2 className="animate-spin text-blue-500" /></div>;
    }

    const items = data?.items || [];

    // Calculate Summary Stats for Header Card
    const stats = React.useMemo(() => {
        if (!items.length) return null;
        const total = items.length;
        const failed = items.filter((i: any) => i.status === 'Failed').length;
        const passed = total - failed;
        const defectCount = items.reduce((acc: number, curr: any) => acc + (curr.issues || 0), 0);

        return { total, passed, failed, defectCount };
    }, [items]);

    const renderHeaderCard = () => {
        if (!stats) return null;

        let title = state.id;
        let icon = <User className="text-blue-500" />;
        let subtitle = "Performance Summary";

        if (state.type === 'section') {
            icon = <CheckCircle2 className="text-emerald-500" />;
            subtitle = "Section Compliance";
        } else if (state.type === 'defect' || state.type === 'defects') {
            icon = <AlertCircle className="text-red-500" />;
            subtitle = "Defect Analysis";
        }

        return (
            <div className="bg-gradient-to-br from-slate-50 to-white border border-slate-200 rounded-xl p-5 mb-6 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-white rounded-full shadow-sm border border-slate-100">
                        {icon}
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-800">{state.label || title}</h3>
                        <p className="text-sm text-slate-500">{subtitle}</p>
                    </div>
                </div>
                <div className="flex gap-6 text-center">
                    <div>
                        <div className="text-2xl font-bold text-slate-800">{stats.total}</div>
                        <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Total</div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-emerald-600">{stats.passed}</div>
                        <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Passed</div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-red-500">{stats.failed}</div>
                        <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Failed</div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            {renderHeaderCard()}

            {items.length === 0 ? (
                <div className="text-center text-slate-500 py-10">
                    <p>No records found for {state.type}: {state.id}</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3">
                    {items.map((item: any) => (
                        <div
                            key={item.id}
                            className="bg-white border border-slate-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group flex justify-between items-center"
                            onClick={() => openSnapshot(item.id, item)}
                        >
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <h5 className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
                                        Checksheet #{item.id}
                                    </h5>
                                    <Badge variant={item.status === 'Passed' ? 'outline' : 'destructive'} className={item.status === 'Passed' ? "text-emerald-600 bg-emerald-50 border-emerald-200" : ""}>
                                        {item.status}
                                    </Badge>
                                </div>
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-500">
                                    <span className="flex items-center gap-1"><Calendar size={12} /> {item.date}</span>
                                    <span className="flex items-center gap-1"><User size={12} /> {item.welder}</span>
                                    {item.issues > 0 && (
                                        <span className="flex items-center gap-1 text-red-500 font-medium">
                                            <AlertCircle size={12} /> {item.issues} Defects
                                        </span>
                                    )}
                                </div>
                            </div>
                            <ChevronRight size={16} className="text-slate-300 group-hover:text-blue-400 ml-3" />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
