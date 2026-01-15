import React from 'react';
import { Radar } from 'react-chartjs-2';
import { defaultOptions } from '@/lib/chartSetup';
import { ChartData } from 'chart.js';

interface RadarChartProps {
    data: ChartData<'radar'>;
    title?: string;
}

export const RadarChart: React.FC<RadarChartProps> = ({ data, title }) => {
    const options = {
        ...defaultOptions,
        plugins: {
            ...defaultOptions.plugins,
            title: {
                display: !!title,
                text: title,
                color: '#374151',
                font: { size: 16, weight: 'bold' }
            }
        }
    };

    return (
        <div className="w-full h-full min-h-[300px]">
            <Radar data={data} options={options as any} redraw={true} />
        </div>
    );
};
