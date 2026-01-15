import React, { useEffect, useState } from 'react';
import { getLinePerformance, getQualityMetrics, LinePerformanceData, QualityMetricsData } from './api';
import { GlassChartCard } from '@/components/charts/GlassChartCard';
import { BottleneckHeatmap } from '@/components/charts/BottleneckHeatmap';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, ComposedChart } from 'recharts';

const LineQualityPage: React.FC = () => {
    const [lineData, setLineData] = useState<LinePerformanceData | null>(null);
    const [qualityData, setQualityData] = useState<QualityMetricsData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [lineResult, qualityResult] = await Promise.all([
                getLinePerformance(),
                getQualityMetrics()
            ]);
            setLineData(lineResult);
            setQualityData(qualityResult);
        } catch (error) {
            console.error("Failed to load line & quality data", error);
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

    if (!lineData || !qualityData) return <div className="p-8 text-center">Failed to load data</div>;

    return (
        <div className="p-8 min-h-screen bg-gradient-to-br from-neutral-50 to-sage-light/20 space-y-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-dark">Line & Quality</h1>
                    <p className="text-neutral-mid">Performance metrics and bottleneck analysis</p>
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

            {/* Top Row: Line Utilization */}
            <GlassChartCard title="Line Utilization" subtitle="Current active jobs vs capacity">
                <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            layout="vertical"
                            data={lineData.utilization}
                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#ffffff40" />
                            <XAxis type="number" domain={[0, 100]} hide />
                            <YAxis dataKey="line_name" type="category" width={100} tick={{ fill: '#4b5563', fontWeight: 500 }} axisLine={false} tickLine={false} />
                            <Tooltip
                                cursor={{ fill: '#ffffff20' }}
                                contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                            />
                            <Bar dataKey="utilization_pct" name="Utilization %" radius={[0, 4, 4, 0]} barSize={20}>
                                {lineData.utilization.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.utilization_pct > 90 ? '#ef4444' : entry.utilization_pct > 75 ? '#f59e0b' : '#10b981'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </GlassChartCard>

            {/* Middle Row: Bottleneck Heatmap */}
            <GlassChartCard title="Stage Bottlenecks" subtitle="Average delay (hours) per stage">
                <BottleneckHeatmap data={lineData.bottlenecks} height={350} />
            </GlassChartCard>

            {/* Bottom Row: Quality Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Downtime/Issues Pareto */}
                <GlassChartCard title="Top Issues" subtitle="Pareto analysis of issue types">
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart
                                data={qualityData.downtime_pareto}
                                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                            >
                                <CartesianGrid stroke="#f5f5f5" vertical={false} />
                                <XAxis dataKey="reason" scale="band" tick={{ fontSize: 12 }} />
                                <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                                <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                                <Tooltip />
                                <Bar yAxisId="left" dataKey="count" barSize={20} fill="#413ea0" radius={[4, 4, 0, 0]} />
                                {/* Cumulative line could be added here if we calculated it */}
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </GlassChartCard>

                {/* Defect Trend */}
                <GlassChartCard title="Defect Rate Trend" subtitle="Defects per 100 units">
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={qualityData.defect_trend}
                                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff40" />
                                <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                                <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Line type="monotone" dataKey="defects_per_100" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, fill: '#ef4444' }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </GlassChartCard>
            </div>
        </div>
    );
};

export default LineQualityPage;
