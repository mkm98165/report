import React, { useEffect, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
// Import only necessary modules to reduce bundle size if needed, but for now importing full echarts is easier
import * as echarts from 'echarts';

// Custom theme or config
const theme = {
    color: [
        '#0d9488', // primary (teal)
        '#059669', // success (green)
        '#083387', // brand blue
        '#f59e0b', // warning (amber)
        '#ef4444', // destructive (red)
        '#6366f1', // indigo
        '#ec4899', // pink
        '#8b5cf6', // violet
    ],
    backgroundColor: 'transparent',
    tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderColor: '#e2e8f0',
        textStyle: {
            color: '#1e293b'
        },
        padding: [10, 14],
        extraCssText: 'box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1); backdrop-filter: blur(8px); border-radius: 8px;'
    },
    grid: {
        top: 40,
        right: 20,
        bottom: 24,
        left: 36,
        containLabel: true
    },
    title: {
        textStyle: {
            color: '#1e293b',
            fontSize: 14,
            fontWeight: 600
        }
    },
    categoryAxis: {
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: '#64748b' },
        splitLine: { show: false }
    },
    valueAxis: {
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: '#64748b' },
        splitLine: {
            show: true,
            lineStyle: {
                color: '#e2e8f0',
                type: 'dashed'
            }
        }
    }
};

echarts.registerTheme('glass', theme);

interface EChartWrapperProps {
    option: any; // ECharts option object
    height?: number | string;
    onChartClick?: (params: any) => void;
    className?: string;
}

export const EChartWrapper: React.FC<EChartWrapperProps> = ({
    option,
    height = '100%',
    onChartClick,
    className
}) => {
    const chartRef = useRef<ReactECharts>(null);

    return (
        <ReactECharts
            ref={chartRef}
            echarts={echarts}
            option={option}
            style={{ height, width: '100%' }}
            theme="glass"
            className={className}
            onEvents={{
                click: onChartClick
            }}
            opts={{ renderer: 'svg' }} // SVG for crisp rendering on high DPI
        />
    );
};
