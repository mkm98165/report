import React from 'react';
import { GlassChartCard } from '../glass/GlassChartCard';
import { EChartWrapper } from './EChartWrapper';

interface WidgetProps {
    onDrilldown?: (context: any) => void;
}

export const WidgetTreemap: React.FC<WidgetProps> = ({ onDrilldown }) => {
    const data = [
        {
            name: 'Welding Defects',
            itemStyle: { color: '#ef4444' },
            children: [
                { name: 'Porosity', value: 45 },
                { name: 'Undercut', value: 32 },
                { name: 'Spatter', value: 28 },
                { name: 'Cracks', value: 15 }
            ]
        },
        {
            name: 'Dimensional',
            itemStyle: { color: '#f59e0b' },
            children: [
                { name: 'Length', value: 20 },
                { name: 'Width', value: 12 },
                { name: 'Angle', value: 8 }
            ]
        },
        {
            name: 'Visual',
            itemStyle: { color: '#0d9488' },
            children: [
                { name: 'Scratches', value: 10 },
                { name: 'Paint', value: 5 }
            ]
        }
    ];

    const option = {
        tooltip: {
            formatter: '{b}: {c}'
        },
        series: [
            {
                type: 'treemap',
                visibleMin: 300,
                label: {
                    show: true,
                    formatter: '{b}'
                },
                itemStyle: {
                    borderColor: '#fff'
                },
                levels: [
                    {
                        itemStyle: {
                            borderWidth: 0,
                            gapWidth: 5
                        }
                    },
                    {
                        itemStyle: {
                            gapWidth: 1
                        }
                    },
                    {
                        colorSaturation: [0.35, 0.5],
                        itemStyle: {
                            gapWidth: 1,
                            borderColorSaturation: 0.6
                        }
                    }
                ],
                data: data
            }
        ]
    };

    const handleChartClick = (params: any) => {
        // Only drilldown on leaf nodes usually
        if (!params.data.children) {
            if (onDrilldown) {
                onDrilldown({
                    widgetId: 'treemap',
                    clickedKey: params.name,
                    clickedLabel: params.name,
                    payload: params
                });
            }
        }
    };

    return (
        <GlassChartCard title="Defect Hierarchy" subtitle="Treemap View">
            <EChartWrapper option={option} height={300} onChartClick={handleChartClick} />
        </GlassChartCard>
    );
};
