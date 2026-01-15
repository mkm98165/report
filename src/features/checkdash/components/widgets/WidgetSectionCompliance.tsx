import React from 'react';
import { GlassChartCard } from '../glass/GlassChartCard';
import { EChartWrapper } from './EChartWrapper';

interface WidgetProps {
    data: any[];
    loading: boolean;
    onDrilldown?: (context: any) => void;
}

export const WidgetSectionCompliance: React.FC<WidgetProps> = ({ data, loading, onDrilldown }) => {
    // data: [{ section, ok_count, not_ok_count, compliance_rate }]
    const chartData = (data || []).sort((a, b) => b.compliance_rate - a.compliance_rate);

    const option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            formatter: (params: any) => {
                const item = chartData[params[0].dataIndex];
                if (!item) return '';
                return `<b>${item.section}</b><br/>` +
                    `OK: ${item.ok_count} (${item.compliance_rate}%)<br/>` +
                    `NOT OK: ${item.not_ok_count}`;
            }
        },
        legend: {
            data: ['OK', 'NOT OK'],
            bottom: 0,
            textStyle: { color: '#64748b' }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '10%',
            containLabel: true
        },
        xAxis: {
            type: 'value',
            min: 0,
            max: 100, // 100% stacked
            axisLabel: { formatter: '{value}%', color: '#64748b' }
        },
        yAxis: {
            type: 'category',
            data: chartData.map((d: any) => d.section),
            axisLabel: { color: '#64748b', interact: true, width: 100, overflow: 'break' }
        },
        series: [
            {
                name: 'OK',
                type: 'bar',
                stack: 'total',
                data: chartData.map((d: any) => {
                    const total = (d.ok_count + d.not_ok_count) || 1;
                    return (d.ok_count / total * 100).toFixed(1);
                }),
                itemStyle: { color: '#10b981' },
                label: { show: true, formatter: '{c}%', position: 'inside', color: '#fff' }
            },
            {
                name: 'NOT OK',
                type: 'bar',
                stack: 'total',
                data: chartData.map((d: any) => {
                    const total = (d.ok_count + d.not_ok_count) || 1;
                    return (d.not_ok_count / total * 100).toFixed(1);
                }),
                itemStyle: { color: '#ef4444' }
            }
        ]
    };

    const handleChartClick = (params: any) => {
        if (onDrilldown) {
            onDrilldown({
                widgetId: 'section_compliance',
                clickedKey: params.name, // Section Name
                payload: params
            });
        }
    };

    return (
        <GlassChartCard title="Section Compliance" subtitle="Pass Rate Breakdown" loading={loading}>
            <EChartWrapper option={option} onChartClick={handleChartClick} />
        </GlassChartCard>
    );
};
