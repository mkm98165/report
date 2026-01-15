import React from 'react';
import { GlassChartCard } from '../glass/GlassChartCard';
import { EChartWrapper } from './EChartWrapper';

interface WidgetProps {
    data: any[];
    loading: boolean;
    onDrilldown?: (context: any) => void;
}

export const WidgetRepeatOffenders: React.FC<WidgetProps> = ({ data, loading, onDrilldown }) => {
    // Sort welders by highest Defect Rate or Total Defects
    // Using Total Defects might be more impactful for absolute numbers, but Rate is fairer.
    // Let's us total defects as "Offenders" implies volume of issues.

    const sortedWelders = (data || [])
        .filter((w: any) => w.total_defects > 0)
        .sort((a, b) => b.total_defects - a.total_defects)
        .slice(0, 5);

    const option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' }
        },
        grid: { left: '3%', right: '10%', bottom: '3%', containLabel: true },
        xAxis: {
            type: 'value',
            boundaryGap: [0, 0.01],
            axisLabel: { color: '#64748b' }
        },
        yAxis: {
            type: 'category',
            data: sortedWelders.map((w: any) => w.welder_name).reverse(),
            axisLabel: { color: '#64748b', width: 90, overflow: 'break' }
        },
        series: [
            {
                name: 'Defects',
                type: 'bar',
                data: sortedWelders.map((w: any) => w.total_defects).reverse(),
                itemStyle: {
                    color: '#ef4444',
                    borderRadius: [0, 4, 4, 0]
                },
                label: {
                    show: true,
                    position: 'right',
                    formatter: '{c}',
                    fontWeight: 'bold'
                }
            }
        ]
    };

    const handleChartClick = (params: any) => {
        if (onDrilldown) {
            onDrilldown({
                widgetId: 'repeat_offenders',
                clickedKey: params.name,
                clickedLabel: params.name,
                payload: params
            });
        }
    };

    return (
        <GlassChartCard title="Repeat Offenders" subtitle="Highest Defect Count" loading={loading}>
            <EChartWrapper option={option} onChartClick={handleChartClick} />
        </GlassChartCard>
    );
};
