import React from 'react';
import { GlassCard } from '../glass/GlassCard';
import { CheckCircle2, XCircle, AlertTriangle, FileText, ArrowUpRight } from 'lucide-react';

interface WidgetProps {
    data: any;
    loading: boolean;
    onDrilldown: (context: any) => void;
}

const KPICard: React.FC<{
    label: string,
    value: string | number,
    subtext?: string,
    icon: React.ReactNode,
    color: string,
    onClick: () => void
}> = ({ label, value, subtext, icon, color, onClick }) => (
    <GlassCard
        onClick={onClick}
        variant="flat"
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-white/40 transition-all border-white/40"
    >
        <div>
            <p className="text-sm text-slate-500 font-medium mb-1">{label}</p>
            <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
            {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
        </div>
        <div className={`p-3 rounded-xl bg-${color}-100 text-${color}-600 bg-opacity-50`}>
            {icon}
        </div>
    </GlassCard>
);

export const WidgetKPIStrip: React.FC<WidgetProps> = ({ data, loading, onDrilldown }) => {
    if (loading || !data) {
        return <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-white/20 rounded-xl" />)}
        </div>;
    }

    const { total_checklists, dropdown_totals, ok_rate, defect_count, avg_current, avg_voltage } = data;

    return (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <KPICard
                label="Total Checksheets"
                value={total_checklists === -1 ? 'N/A' : total_checklists}
                subtext={total_checklists === -1 ? '(Rollup)' : 'Completed'}
                icon={<FileText size={24} />}
                color="blue"
                onClick={() => onDrilldown({ widgetId: 'kpi_total', clickedKey: 'total', label: 'Total Volume' })}
            />
            <KPICard
                label="OK Rate"
                value={`${ok_rate}%`}
                subtext="Target: >95%"
                icon={<CheckCircle2 size={24} className="text-emerald-500" />}
                color="emerald"
                onClick={() => onDrilldown({ widgetId: 'kpi_ok', clickedKey: 'ok_rate', label: 'OK Rate Trend' })}
            />
            <KPICard
                label="Defects (NOT OK)"
                value={defect_count}
                subtext="Action Required"
                icon={<XCircle size={24} className="text-rose-500" />}
                color="rose"
                onClick={() => onDrilldown({ widgetId: 'kpi_defect', clickedKey: 'defects', label: 'Defect Analysis' })}
            />
            <KPICard
                label="N/A Responses"
                value={dropdown_totals?.NA || 0}
                subtext="Skipped Checks"
                icon={<AlertTriangle size={24} className="text-slate-500" />}
                color="slate"
                onClick={() => onDrilldown({ widgetId: 'kpi_na', clickedKey: 'na', label: 'N/A Analysis' })}
            />
            <KPICard
                label="Avg Current"
                value={avg_current ? `${avg_current} A` : '-'}
                subtext="Target: 300-320 A"
                icon={<ArrowUpRight size={24} className="text-amber-500" />}
                color="amber"
                onClick={() => onDrilldown({ widgetId: 'kpi_param', clickedKey: 'current', label: 'Current Analysis' })}
            />
            <KPICard
                label="Avg Voltage"
                value={avg_voltage ? `${avg_voltage} V` : '-'}
                subtext="Target: 29-37 V"
                icon={<ArrowUpRight size={24} className="text-purple-500" />}
                color="purple"
                onClick={() => onDrilldown({ widgetId: 'kpi_param', clickedKey: 'voltage', label: 'Voltage Analysis' })}
            />
        </div>
    );
};
