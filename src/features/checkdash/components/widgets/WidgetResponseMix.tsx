
import React from 'react';
import { GlassChartCard } from '../glass/GlassChartCard';
import { EChartWrapper } from './EChartWrapper';

interface WidgetProps {
    data: any;
    loading: boolean;
    onDrilldown?: (context: any) => void;
}

export const WidgetResponseMix: React.FC<WidgetProps> = ({ data, loading, onDrilldown }) => {
    if (loading || !data) {
        return <div className="h-64 bg-white/20 rounded-xl animate-pulse" />;
    }

    const { dropdown_totals } = data;
    const chartData = [
        { value: dropdown_totals.OK, name: 'OK', itemStyle: { color: '#4FC545' } }, // Brand Green
        { value: dropdown_totals.NOT_OK, name: 'NOT OK', itemStyle: { color: '#ef4444' } }, // Danger Red
        { value: dropdown_totals.NA, name: 'N/A', itemStyle: { color: '#94a3b8' } } // Slate 400
    ];

    const option = {
        tooltip: {
            trigger: 'item'
        },
        legend: {
            bottom: '0%',
            left: 'center',
            icon: 'circle'
        },
        series: [
            {
                name: 'Response Type',
                type: 'pie',
                radius: ['40%', '70%'],
                center: ['50%', '45%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 10,
                    borderColor: '#fff',
                    borderWidth: 2
                },
                label: {
                    show: false,
                    position: 'center'
                },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: 20,
                        fontWeight: 'bold'
                    }
                },
                labelLine: {
                    show: false
                },
                data: chartData
            }
        ]
    };

    const handleChartClick = (params: any) => {
        if (onDrilldown) {
            onDrilldown({
                widgetId: 'response_mix',
                clickedKey: params.name === 'NOT OK' ? 'defects' : params.name.toLowerCase(),
                label: `Response: ${params.name}`
            });
        }
    };

    return (
        <GlassChartCard title="Overall Response Mix" subtitle="Distribution of checks">
            <EChartWrapper option={option} height={300} onChartClick={handleChartClick} />
        </GlassChartCard>
    );
};
