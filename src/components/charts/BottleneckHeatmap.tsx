import React, { useMemo } from 'react';

interface HeatmapData {
    work_area: string;
    stage: string;
    avg_delay_hours: number;
}

interface BottleneckHeatmapProps {
    data: HeatmapData[];
    height?: number;
}

export const BottleneckHeatmap: React.FC<BottleneckHeatmapProps> = ({ data, height = 300 }) => {
    // 1. Extract unique Work Areas and Stages
    const workAreas = useMemo(() => Array.from(new Set(data.map(d => d.work_area))).sort(), [data]);
    const stages = useMemo(() => Array.from(new Set(data.map(d => d.stage))).sort(), [data]);

    // 2. Create a lookup map
    const dataMap = useMemo(() => {
        const map = new Map<string, number>();
        data.forEach(d => {
            map.set(`${d.work_area}-${d.stage}`, d.avg_delay_hours);
        });
        return map;
    }, [data]);

    // 3. Helper to get color based on delay
    const getColor = (delay: number) => {
        if (delay === undefined) return 'bg-neutral-100'; // No data
        if (delay < 1) return 'bg-green-100 text-green-800';
        if (delay < 4) return 'bg-yellow-100 text-yellow-800';
        if (delay < 8) return 'bg-orange-100 text-orange-800';
        return 'bg-red-100 text-red-800';
    };

    return (
        <div className="overflow-auto" style={{ height }}>
            <div className="min-w-[500px]">
                {/* Header Row */}
                <div className="flex">
                    <div className="w-32 p-2 font-bold text-neutral-mid text-sm border-b border-r border-white/40 bg-white/20">Stage \ Area</div>
                    {workAreas.map(wa => (
                        <div key={wa} className="flex-1 p-2 font-bold text-neutral-dark text-sm text-center border-b border-white/40 bg-white/20">
                            {wa}
                        </div>
                    ))}
                </div>

                {/* Data Rows */}
                {stages.map(stage => (
                    <div key={stage} className="flex">
                        <div className="w-32 p-2 font-medium text-neutral-dark text-sm border-r border-white/40 bg-white/10 truncate" title={stage}>
                            {stage}
                        </div>
                        {workAreas.map(wa => {
                            const delay = dataMap.get(`${wa}-${stage}`);
                            const colorClass = delay !== undefined ? getColor(delay) : 'bg-transparent';

                            return (
                                <div key={`${wa}-${stage}`} className="flex-1 p-2 border-b border-r border-white/20 flex items-center justify-center">
                                    {delay !== undefined ? (
                                        <div className={`w-full h-full rounded-lg flex items-center justify-center text-xs font-bold ${colorClass} transition-all hover:scale-105 shadow-sm`}>
                                            {delay}h
                                        </div>
                                    ) : (
                                        <span className="text-neutral-mid/30 text-xs">-</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
};
