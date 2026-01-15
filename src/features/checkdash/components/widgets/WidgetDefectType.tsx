import React, { useRef, useEffect } from 'react';
import * as echarts from 'echarts';
import { GlassCard } from '../glass/GlassCard';

interface WidgetDefectTypeProps {
    data: any; // Using generated "pareto" data or similar defect counts
    loading?: boolean;
    onDrilldown?: (context: any) => void;
}

export const WidgetDefectType: React.FC<WidgetDefectTypeProps> = ({ data, loading, onDrilldown }) => {
    const chartRef = useRef<HTMLDivElement>(null);
    const chartInstance = useRef<echarts.ECharts | null>(null);

    useEffect(() => {
        if (!chartRef.current || !data) return;

        // Transform Pareto data (Top Defects) into Pie Format
        // Pareto is [{ label, count }]
        const pieData = (data || []).map((d: any) => ({
            name: d.label,
            value: d.count
        }));

        if (!chartInstance.current) {
            chartInstance.current = echarts.init(chartRef.current);

            // Interaction
            chartInstance.current.on('click', (params: any) => {
                if (onDrilldown) {
                    onDrilldown({
                        widgetId: 'defect_type',
                        clickedKey: params.data.name, // Defect Key
                        label: params.name
                    });
                }
            });
        }

        const option = {
            tooltip: {
                trigger: 'item',
                formatter: '{b}: {c} ({d}%)'
            },
            color: ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6'], // Red, Amber, Blue, Violet
            legend: {
                bottom: '5%',
                left: 'center',
                textStyle: { color: '#475569' } // Slate 600
            },
            series: [
                {
                    name: 'Defect Types',
                    type: 'pie',
                    radius: ['40%', '70%'],
                    center: ['50%', '50%'],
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
                            fontSize: 14,
                            fontWeight: 'bold'
                        },
                        scale: true,
                        scaleSize: 10
                    },
                    labelLine: {
                        show: false
                    },
                    data: pieData,
                    animationType: 'scale',
                    animationEasing: 'elasticOut',
                    animationDelay: (idx: number) => Math.random() * 200
                }
            ]
        };

        chartInstance.current.setOption(option);

        const handleResize = () => chartInstance.current?.resize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);

    }, [data, loading, onDrilldown]);

    return (
        <GlassCard className="h-full flex flex-col p-4">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">Defect Distribution</h3>
            <div className="flex-1 w-full relative">
                {loading ? (
                    <div className="absolute inset-0 flex items-center justify-center text-slate-400">
                        Loading...
                    </div>
                ) : (
                    <div ref={chartRef} className="w-full h-full" />
                )}
            </div>
        </GlassCard>
    );
};
