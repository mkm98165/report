import React from 'react';
import { GlassChartCard } from '../glass/GlassChartCard';
import { EChartWrapper } from './EChartWrapper';
import { MOCK_TREND_DATA } from '../../data/mockData';
import * as echarts from 'echarts';

interface WidgetProps {
    data: any[];
    loading?: boolean;
    onDrilldown?: (context: any) => void;
}

export const WidgetTrendLine: React.FC<WidgetProps> = ({ data, loading, onDrilldown }) => {
    const items = data || [];
    const dates = items.map(d => d.date);
    const defects = items.map(d => d.defect_rate); // Using Rate %

    const option = {
        tooltip: {
            trigger: 'axis'
        },
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: dates,
            axisLabel: { color: '#64748b' }
        },
        yAxis: {
            type: 'value',
            axisLabel: { color: '#64748b' }
        },
        series: [
            {
                name: 'Defect trend',
                type: 'line',
                smooth: true,
                symbol: 'none',
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(239, 68, 68, 0.5)' },
                        { offset: 1, color: 'rgba(239, 68, 68, 0.05)' }
                    ])
                },
                itemStyle: { color: '#ef4444' },
                data: defects,
                markLine: {
                    silent: true,
                    data: [{ yAxis: 10, label: { formatter: 'Threshold' }, lineStyle: { color: 'red' } }] // threshold line
                }
            }
        ]
    };

    const handleChartClick = (params: any) => {
        if (onDrilldown) {
            onDrilldown({
                widgetId: 'trend',
                clickedKey: params.name, // Date
                clickedLabel: params.name,
                payload: params
            });
        }
    };

    return (
        <GlassChartCard title="Defect Trend" subtitle="Daily Defects over time">
            <EChartWrapper option={option} height={300} onChartClick={handleChartClick} />
        </GlassChartCard>
    );
};
