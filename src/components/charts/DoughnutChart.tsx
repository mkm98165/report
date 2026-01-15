import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { defaultOptions } from '@/lib/chartSetup';
import { ChartData } from 'chart.js';

interface DoughnutChartProps {
    data: ChartData<'doughnut'>;
    title?: string;
    centerText?: string;
}

export const DoughnutChart: React.FC<DoughnutChartProps> = ({ data, title, centerText }) => {
    const options = {
        ...defaultOptions,
        cutout: '70%',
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

    // Custom plugin to draw text in center
    const textCenter = {
        id: 'textCenter',
        beforeDatasetsDraw(chart: any) {
            if (!centerText) return;
            const { ctx } = chart;
            const meta = chart.getDatasetMeta(0);
            if (!meta.data[0]) return;

            ctx.save();
            ctx.font = 'bold 24px Inter';
            ctx.fillStyle = '#374151';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(centerText, meta.data[0].x, meta.data[0].y);
            ctx.restore();
        }
    };

    return (
        <div className="w-full h-full min-h-[300px]">
            <Doughnut data={data} options={options as any} plugins={[textCenter]} redraw={true} />
        </div>
    );
};
