import React from 'react';
import { PolarArea } from 'react-chartjs-2';
import { defaultOptions } from '@/lib/chartSetup';
import { ChartData } from 'chart.js';

interface PolarAreaChartProps {
    data: ChartData<'polarArea'>;
    title?: string;
}

export const PolarAreaChart: React.FC<PolarAreaChartProps> = ({ data, title }) => {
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
        },
        scales: {
            r: {
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { display: false }
            }
        }
    };

    return (
        <div className="w-full h-full min-h-[300px]">
            <PolarArea data={data} options={options as any} redraw={true} />
        </div>
    );
};
