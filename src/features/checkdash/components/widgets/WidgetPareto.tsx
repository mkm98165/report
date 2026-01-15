import React from 'react';
import { GlassChartCard } from '../glass/GlassChartCard';
import { EChartWrapper } from './EChartWrapper';
import { MOCK_PARETO_DATA } from '../../data/mockData';

interface WidgetProps {
    data: any[];
    loading?: boolean;
    onDrilldown?: (context: any) => void;
}

export const WidgetPareto: React.FC<WidgetProps> = ({ data, loading, onDrilldown }) => {
    const items = data || [];
    const reasons = items.map(d => d.label);
    const counts = items.map(d => d.count);

    // Calculate cumulative percentage
    const total = counts.reduce((a, b) => a + b, 0);
    let cumulativeSum = 0;
    const cumulativePerc = counts.map(count => {
        cumulativeSum += count;
        return Number(((cumulativeSum / total) * 100).toFixed(1));
    });

    const option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'cross' }
        },
        legend: { bottom: 0 },
        grid: { bottom: '20%' }, // Increase bottom padding for labels
        xAxis: {
            type: 'category',
            data: reasons,
            axisLabel: {
                interval: 0,
                rotate: 25,
                width: 100,
                overflow: 'truncate',
                color: '#64748b' // Slate 500
            }
        },
        yAxis: [
            {
                type: 'value',
                name: 'Defects',
                min: 0,
                axisLabel: { color: '#64748b' }
            },
            {
                type: 'value',
                name: 'Cumulative %',
                min: 0,
                max: 100,
                interval: 20,
                axisLabel: { formatter: '{value} %', color: '#64748b' }
            }
        ],
        series: [
            {
                name: 'Defect Count',
                type: 'bar',
                data: counts,
                itemStyle: { color: '#286EF1' } // Brand Blue
            },
            {
                name: 'Cumulative %',
                type: 'line',
                yAxisIndex: 1,
                data: cumulativePerc,
                itemStyle: { color: '#f59e0b' }, // Amber
                lineStyle: { width: 3, type: 'dashed' },
                symbol: 'circle',
                symbolSize: 8
            }
        ]
    };

    const handleChartClick = (params: any) => {
        if (onDrilldown) {
            onDrilldown({
                widgetId: 'pareto',
                clickedKey: params.name,
                clickedLabel: params.name,
                payload: params
            });
        }
    };

    return (
        <GlassChartCard title="Top Defects Pareto" subtitle="Focus on the vital few">
            <EChartWrapper option={option} onChartClick={handleChartClick} />
        </GlassChartCard>
    );
};
