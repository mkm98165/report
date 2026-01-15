import React, { useEffect, useState } from 'react';
import { getFactoryOverview, FactoryOverviewData } from './api';
import { GlassChartCard } from '@/components/charts/GlassChartCard';
import { AnimatedAreaChart } from '@/components/charts/AnimatedAreaChart';
import { OEEGauge } from '@/components/charts/OEEGauge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

const FactoryOverviewPage: React.FC = () => {
    const [data, setData] = useState<FactoryOverviewData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const result = await getFactoryOverview();
            setData(result);
        } catch (error) {
            console.error("Failed to load factory overview", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-neutral-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sage-deep"></div>
            </div>
        );
    }

    if (!data) return <div className="p-8 text-center">Failed to load data</div>;

    // Prepare data for Issues Impact Donut
    const impactData = [
        { name: 'OK Output', value: data.issues_impact.ok, color: '#10b981' }, // Emerald 500
        { name: 'Impacted', value: data.issues_impact.impacted, color: '#f59e0b' }, // Amber 500
        { name: 'Scrap', value: data.issues_impact.scrap, color: '#ef4444' }, // Red 500
    ];

    const totalUnits = data.issues_impact.ok + data.issues_impact.impacted + data.issues_impact.scrap;
    const impactPercentage = totalUnits > 0 ? Math.round(((data.issues_impact.impacted + data.issues_impact.scrap) / totalUnits) * 100) : 0;

    return (
        <div className="p-8 min-h-screen bg-gradient-to-br from-neutral-50 to-sage-light/20 space-y-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-dark">Factory Overview</h1>
                    <p className="text-neutral-mid">Real-time production visibility</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={loadData} className="px-4 py-2 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl text-neutral-dark hover:bg-white/80 transition-all shadow-sm">
                        Refresh
                    </button>
                    <div className="px-4 py-2 bg-sage-deep text-white rounded-xl shadow-lg shadow-sage-deep/20 font-medium">
                        Live
                    </div>
                </div>
            </div>

            {/* Top Row: OEE & Impact */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* OEE Gauge */}
                <GlassChartCard title="OEE Score" subtitle="Overall Equipment Effectiveness">
                    <div className="flex items-center justify-center">
                        <OEEGauge value={data.oee.score} height={250} color="#8b5cf6" /> {/* Violet 500 */}
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                        <div className="p-2 bg-white/40 rounded-lg">
                            <div className="text-xs text-neutral-mid uppercase">Avail</div>
                            <div className="font-bold text-neutral-dark">{data.oee.availability}%</div>
                        </div>
                        <div className="p-2 bg-white/40 rounded-lg">
                            <div className="text-xs text-neutral-mid uppercase">Perf</div>
                            <div className="font-bold text-neutral-dark">{data.oee.performance}%</div>
                        </div>
                        <div className="p-2 bg-white/40 rounded-lg">
                            <div className="text-xs text-neutral-mid uppercase">Qual</div>
                            <div className="font-bold text-neutral-dark">{data.oee.quality}%</div>
                        </div>
                    </div>
                </GlassChartCard>

                {/* Issues Impact */}
                <GlassChartCard title="Issues Impact" subtitle="Production quality breakdown">
                    <div className="relative h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={impactData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {impactData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    itemStyle={{ color: '#1f2937' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-3xl font-bold text-neutral-dark">{impactPercentage}%</span>
                            <span className="text-xs text-neutral-mid uppercase">Impacted</span>
                        </div>
                    </div>
                    <div className="flex justify-center gap-4 mt-2">
                        {impactData.map((item) => (
                            <div key={item.name} className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                                <span className="text-xs text-neutral-mid">{item.name}</span>
                            </div>
                        ))}
                    </div>
                </GlassChartCard>

                {/* KPI Cards (Mini) */}
                <div className="space-y-6">
                    <GlassChartCard title="Total Output" className="h-[calc(50%-12px)]">
                        <div className="flex items-end gap-2">
                            <span className="text-4xl font-bold text-neutral-dark">
                                {data.throughput.reduce((acc, curr) => acc + curr.units, 0)}
                            </span>
                            <span className="text-sm text-neutral-mid mb-2">units (30d)</span>
                        </div>
                        <div className="mt-2 h-2 bg-neutral-100 rounded-full overflow-hidden">
                            <div className="h-full bg-sage-deep w-3/4 rounded-full"></div>
                        </div>
                    </GlassChartCard>

                    <GlassChartCard title="Active Jobs" className="h-[calc(50%-12px)]">
                        <div className="flex items-end gap-2">
                            <span className="text-4xl font-bold text-neutral-dark">
                                {data.production_vs_target.reduce((acc, curr) => acc + curr.actual, 0)}
                            </span>
                            <span className="text-sm text-neutral-mid mb-2">in progress</span>
                        </div>
                        <div className="mt-2 h-2 bg-neutral-100 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 w-1/2 rounded-full"></div>
                        </div>
                    </GlassChartCard>
                </div>
            </div>

            {/* Middle Row: Throughput */}
            <GlassChartCard title="Throughput Over Time" subtitle="Daily production output">
                <AnimatedAreaChart
                    data={data.throughput}
                    xKey="date"
                    dataKey="units"
                    color="#0ea5e9" // Sky 500
                    height={300}
                />
            </GlassChartCard>

            {/* Bottom Row: Production vs Target */}
            <GlassChartCard title="Production vs Target" subtitle="Performance by Work Area">
                <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={data.production_vs_target}
                            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff40" />
                            <XAxis dataKey="work_area" axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                            <Tooltip
                                cursor={{ fill: '#ffffff20' }}
                                contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                            />
                            <Bar dataKey="actual" name="Actual" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
                            <Bar dataKey="target" name="Target" fill="#e5e7eb" radius={[4, 4, 0, 0]} barSize={30} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </GlassChartCard>
        </div>
    );
};

export default FactoryOverviewPage;
