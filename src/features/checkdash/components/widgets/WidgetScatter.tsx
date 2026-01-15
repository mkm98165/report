import React from 'react';
import { GlassChartCard } from '../glass/GlassChartCard';
import { EChartWrapper } from './EChartWrapper';

interface WidgetProps {
    onDrilldown?: (context: any) => void;
}

export const WidgetScatter: React.FC<WidgetProps> = ({ onDrilldown }) => {
    // Mock scatter data: [Voltage, DefectCount] or similar params
    const data = Array.from({ length: 50 }, () => [
        (Math.random() * 10 + 20).toFixed(1), // Voltage 20-30
        Math.floor(Math.random() * 10) // Defects
    ]);

    const option = {
        tooltip: {
            trigger: 'item',
            formatter: (params: any) => `Voltage: ${params.value[0]} V<br />Defects: ${params.value[1]}`
        },
        xAxis: {
            type: 'value',
            name: 'Voltage (V)',
            nameLocation: 'middle',
            nameGap: 25,
            scale: true
        },
        yAxis: {
            type: 'value',
            name: 'Defects',
            scale: true
        },
        series: [
            {
                symbolSize: 10,
                data: data,
                type: 'scatter',
                itemStyle: {
                    color: (params: any) => {
                        return params.value[1] > 5 ? '#ef4444' : '#0d9488';
                    },
                    opacity: 0.7
                }
            }
        ]
    };

    const handleChartClick = (params: any) => {
        if (onDrilldown) {
            onDrilldown({
                widgetId: 'scatter',
                clickedKey: `V${params.value[0]}`,
                clickedLabel: `Voltage: ${params.value[0]}`,
                payload: params
            });
        }
    };

    return (
        <GlassChartCard title="Param Correlation" subtitle="Voltage vs Defects">
            <EChartWrapper option={option} height={300} onChartClick={handleChartClick} />
        </GlassChartCard>
    );
};
