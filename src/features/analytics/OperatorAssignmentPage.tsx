import React, { useEffect, useState } from 'react';
import { getOperatorStats, OperatorStatsData } from './api';
import { GlassChartCard } from '@/components/charts/GlassChartCard';
import { OperatorTimeline } from '@/components/charts/OperatorTimeline';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const OperatorAssignmentPage: React.FC = () => {
    const [data, setData] = useState<OperatorStatsData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const result = await getOperatorStats();
            setData(result);
        } catch (error) {
            console.error("Failed to load operator stats", error);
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

    return (
        <div className="p-8 min-h-screen bg-gradient-to-br from-neutral-50 to-sage-light/20 space-y-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-dark">Workforce & Assignment</h1>
                    <p className="text-neutral-mid">Operator workload and schedule visibility</p>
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

            {/* Top Row: Workload & Capacity */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Operator Workload */}
                <GlassChartCard title="Current Workload" subtitle="Jobs assigned per operator">
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={data.workload}
                                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff40" />
                                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    cursor={{ fill: '#ffffff20' }}
                                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Bar dataKey="job_count" name="Jobs" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={40}>
                                    {data.workload.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.job_count > 8 ? '#ef4444' : entry.job_count > 5 ? '#f59e0b' : '#8b5cf6'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </GlassChartCard>

                {/* Capacity Usage (List/Gauge style) */}
                <GlassChartCard title="Capacity Utilization" subtitle="Based on assigned tasks">
                    <div className="h-[300px] overflow-y-auto pr-2 space-y-4">
                        {data.workload.map(op => (
                            <div key={op.operator_id} className="flex items-center gap-4 p-3 bg-white/40 rounded-xl border border-white/50">
                                <img src={op.avatar} alt={op.name} className="w-10 h-10 rounded-full border border-white shadow-sm" />
                                <div className="flex-1">
                                    <div className="flex justify-between mb-1">
                                        <span className="font-bold text-neutral-dark text-sm">{op.name}</span>
                                        <span className={`text-xs font-bold ${op.capacity_usage > 100 ? 'text-red-600' : 'text-neutral-mid'}`}>
                                            {op.capacity_usage}%
                                        </span>
                                    </div>
                                    <div className="h-2 bg-white/50 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full ${op.capacity_usage > 100 ? 'bg-red-500' : op.capacity_usage > 80 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                            style={{ width: `${Math.min(op.capacity_usage, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </GlassChartCard>
            </div>

            {/* Bottom Row: Timeline */}
            <GlassChartCard title="Job Timeline" subtitle="Real-time job progression per operator">
                <OperatorTimeline data={data.timeline} height={350} />
            </GlassChartCard>
        </div>
    );
};

export default OperatorAssignmentPage;
