import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface OEEGaugeProps {
    value: number; // 0 to 100
    label?: string;
    subLabel?: string;
    color?: string;
    height?: number;
}

export const OEEGauge: React.FC<OEEGaugeProps> = ({
    value,
    label = "OEE",
    subLabel,
    color = "#10b981", // Emerald 500
    height = 250
}) => {
    // Ensure value is between 0 and 100
    const safeValue = Math.min(Math.max(value, 0), 100);

    const data = [
        { name: 'Value', value: safeValue },
        { name: 'Remaining', value: 100 - safeValue },
    ];

    return (
        <div className="relative flex flex-col items-center justify-center" style={{ height }}>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-4xl font-bold text-neutral-dark">{safeValue}%</span>
                <span className="text-sm text-neutral-mid uppercase tracking-wider mt-1">{label}</span>
                {subLabel && <span className="text-xs text-neutral-mid/70 mt-1">{subLabel}</span>}
            </div>
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius="70%"
                        outerRadius="90%"
                        startAngle={180}
                        endAngle={0}
                        paddingAngle={0}
                        dataKey="value"
                        stroke="none"
                    >
                        <Cell key="cell-value" fill={color} />
                        <Cell key="cell-remaining" fill="#e5e7eb" /> {/* Gray 200 */}
                    </Pie>
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};
