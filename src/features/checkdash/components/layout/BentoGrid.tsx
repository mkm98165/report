import React from 'react';
import { GlassStatCard } from '../glass/GlassStatCard';
import { MOCK_KPIS } from '../../data/mockData';
import { Activity, CheckCircle, AlertTriangle, Clock, DollarSign, BarChart3 } from 'lucide-react';

interface BentoGridProps {
    children?: React.ReactNode;
}

export const BentoGrid: React.FC<BentoGridProps> = ({ children }) => {
    // Icons mapping for mock KPIs
    const icons = [Activity, CheckCircle, AlertTriangle, Clock, Clock, DollarSign];
    // Using index to map, simpler for mock

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* KPI Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {MOCK_KPIS.map((kpi, index) => {
                    const Icon = icons[index] || BarChart3;
                    let color: 'default' | 'primary' | 'success' | 'destructive' = 'default';
                    if (kpi.label.includes('Efficiency')) color = 'primary';
                    if (kpi.label.includes('Defect')) color = 'destructive';
                    if (kpi.label.includes('Active')) color = 'success';

                    return (
                        <GlassStatCard
                            key={index}
                            title={kpi.label}
                            value={kpi.value}
                            label={kpi.subtext}
                            trend={{
                                value: kpi.trend,
                                isPositive: kpi.isPositive
                            }}
                            icon={Icon}
                            color={color}
                            onClick={() => console.log('Drilldown', kpi.label)}
                        />
                    );
                })}
            </div>

            {/* Main Widget Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px]">
                {/* We will inject children widgets here soon */}
                <div className="lg:col-span-12">
                    {children}
                </div>
            </div>
        </div>
    );
};
