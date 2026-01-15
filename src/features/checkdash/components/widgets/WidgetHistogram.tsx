import React from 'react';
import { GlassChartCard } from '../glass/GlassChartCard';
import { EChartWrapper } from './EChartWrapper';

interface WidgetProps {
    onDrilldown?: (context: any) => void;
}

export const WidgetHistogram: React.FC<WidgetProps> = ({ onDrilldown }) => {
    // Mock distribution data (e.g., measured weld thickness deviation)
    // Bins: -2, -1, 0, +1, +2
    const bins = ['< -2mm', '-2 to -1mm', '-1 to 0mm', '0 to 1mm', '1 to 2mm', '> 2mm'];
    const counts = [5, 12, 45, 38, 15, 6];

    const option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' }
        },
        grid: { bottom: '10%' },
        xAxis: {
            type: 'category',
            data: bins,
            name: 'Deviation',
            axisLabel: { interval: 0, rotate: 15 }
        },
        yAxis: {
            type: 'value',
            name: 'Count'
        },
        series: [
            {
                name: 'Frequency',
                type: 'bar',
                barWidth: '90%', // Histogram style
                data: counts,
                itemStyle: { color: '#6366f1', opacity: 0.8 }
            }
        ]
    };

    const handleChartClick = (params: any) => {
        if (onDrilldown) {
            onDrilldown({
                widgetId: 'histogram',
                clickedKey: params.name,
                clickedLabel: `Bin: ${params.name}`,
                payload: params
            });
        }
    };

    return (
        <GlassChartCard title="Value Distribution" subtitle="Dimensional Check Deviations">
            <EChartWrapper option={option} height={300} onChartClick={handleChartClick} />
        </GlassChartCard>
    );
};
