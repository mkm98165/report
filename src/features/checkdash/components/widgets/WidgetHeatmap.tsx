import React from 'react';
import { GlassChartCard } from '../glass/GlassChartCard';
import { EChartWrapper } from './EChartWrapper';
interface WidgetProps {
    data: any;
    loading?: boolean;
    onDrilldown?: (context: any) => void;
}

export const WidgetHeatmap: React.FC<WidgetProps> = ({ data, loading, onDrilldown }) => {
    // Generate heatmap data: x=Sections, y=Welders, value=Defect Rate (simulated)
    const welders = data?.welders || [];
    const sections = data?.sections || [];
    const heatmapData = data?.data || [];


    const option = {
        tooltip: {
            position: 'top'
        },
        grid: {
            height: '70%',
            top: '10%'
        },
        xAxis: {
            type: 'category',
            data: sections,
            splitArea: { show: true },
            axisLabel: { interval: 0, rotate: 30, color: '#64748b' }
        },
        yAxis: {
            type: 'category',
            data: welders,
            splitArea: { show: true },
            axisLabel: { color: '#64748b' }
        },
        visualMap: {
            min: 0,
            max: 10,
            calculable: true,
            orient: 'horizontal',
            left: 'center',
            bottom: '0%',
            textStyle: { color: '#64748b' },
            inRange: {
                color: ['#dcfce7', '#4FC545', '#f59e0b', '#ef4444'] // Pale Green -> Brand Green -> Amber -> Red
            }
        },
        series: [
            {
                name: 'Defects',
                type: 'heatmap',
                data: heatmapData,
                label: { show: true },
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }
        ]
    };

    const handleChartClick = (params: any) => {
        if (onDrilldown) {
            onDrilldown({
                widgetId: 'heatmap',
                clickedKey: `${params.name}-${params.seriesName}`,
                clickedLabel: `Section: ${params.name}, Welder: ${params.value[1]}`, // Needs mapping back to name technically
                payload: params
            });
        }
    };

    return (
        <GlassChartCard title="Defect Heatmap" subtitle="Welders vs Sections">
            <EChartWrapper option={option} onChartClick={handleChartClick} />
        </GlassChartCard>
    );
};
