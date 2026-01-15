import React from 'react';
import { GlassChartCard } from '../glass/GlassChartCard';
import { EChartWrapper } from './EChartWrapper';

interface WidgetProps {
    data: any[];
    loading: boolean;
    onDrilldown?: (context: any) => void;
}

export const WidgetWorkloadQuality: React.FC<WidgetProps> = ({ data, loading, onDrilldown }) => {
    // Transform Data
    const chartData = (data || []).slice(0, 15); // Top 15 welders

    const option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'cross' }
        },
        legend: {
            data: ['Total Checksheets', 'Defect Rate %'],
            bottom: 0,
            textStyle: { color: '#64748b' }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '10%',
            containLabel: true
        },
        xAxis: [
            {
                type: 'category',
                data: chartData.map((w: any) => w.welder_name),
                axisPointer: { type: 'shadow' },
                axisLabel: { interval: 0, rotate: 30, color: '#64748b' }
            }
        ],
        yAxis: [
            {
                type: 'value',
                name: 'Volume',
                min: 0,
                axisLabel: { color: '#64748b' },
                splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } }
            },
            {
                type: 'value',
                name: 'Rate %',
                min: 0,
                max: 100,
                axisLabel: { formatter: '{value} %', color: '#64748b' },
                splitLine: { show: false }
            }
        ],
        series: [
            {
                name: 'Total Checksheets',
                type: 'bar',
                data: chartData.map((w: any) => w.total_checklists || w.total_responses),
                itemStyle: { color: '#286EF1', borderRadius: [4, 4, 0, 0] }, // Brand Blue
                barMaxWidth: 30
            },
            {
                name: 'Defect Rate %',
                type: 'line',
                yAxisIndex: 1,
                data: chartData.map((w: any) => {
                    const total = w.total_checklists || w.total_responses || 0;
                    return total > 0 ? ((w.total_defects / total) * 100).toFixed(1) : 0;
                }),
                itemStyle: { color: '#f59e0b' },
                lineStyle: { type: 'solid', width: 3 }
            }
        ]
    };

    const handleChartClick = (params: any) => {
        if (onDrilldown) {
            onDrilldown({
                widgetId: 'workload_quality',
                clickedKey: params.name, // Welder Name
                payload: params
            });
        }
    };

    return (
        <GlassChartCard title="Welder Performance" subtitle="Volume vs Quality" loading={loading}>
            <EChartWrapper option={option} onChartClick={handleChartClick} />
        </GlassChartCard>
    );
};


