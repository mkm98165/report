import React, { useEffect, useState } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { getWorkAreaSummary } from './api';
import { WorkAreaSummary, DateRange } from '@/types/analytics';
import ChartCard from '@/components/common/ChartCard';

const ManagerWorkAreaComparisonPage: React.FC = () => {
    const [dateRange, setDateRange] = useState<DateRange>({
        from: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
        to: new Date().toISOString().split('T')[0]
    });

    const [data, setData] = useState<WorkAreaSummary[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [dateRange]);

    const loadData = async () => {
        setLoading(true);
        try {
            const result = await getWorkAreaSummary(dateRange);
            setData(result);
        } catch (error) {
            console.error("Failed to load work area comparison", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading && data.length === 0) {
        return <div className="p-8 text-center text-slate-400">Loading comparison data...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Work Area Comparison</h1>
                    <p className="text-slate-400">Compare performance metrics across different production lines</p>
                </div>
                <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                    <input
                        type="date"
                        value={dateRange.from}
                        onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
                        className="bg-transparent text-slate-300 text-sm px-2 outline-none"
                    />
                    <span className="text-slate-500 self-center">-</span>
                    <input
                        type="date"
                        value={dateRange.to}
                        onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
                        className="bg-transparent text-slate-300 text-sm px-2 outline-none"
                    />
                </div>
            </div>

            {/* Metrics Table */}
            <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
                <table className="w-full text-left text-sm text-slate-400">
                    <thead className="bg-slate-900 text-slate-200 uppercase font-medium">
                        <tr>
                            <th className="px-6 py-3">Work Area</th>
                            <th className="px-6 py-3 text-right">Completed</th>
                            <th className="px-6 py-3 text-right">In Progress</th>
                            <th className="px-6 py-3 text-right">NOK Jobs</th>
                            <th className="px-6 py-3 text-right">Total Issues</th>
                            <th className="px-6 py-3 text-right">Major Issues</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                        {data.map((wa) => (
                            <tr key={wa.work_area_id} className="hover:bg-slate-700/50 transition-colors">
                                <td className="px-6 py-4 font-medium text-white">{wa.work_area_name}</td>
                                <td className="px-6 py-4 text-right text-green-400">{wa.jobs_completed}</td>
                                <td className="px-6 py-4 text-right text-blue-400">{wa.jobs_in_progress}</td>
                                <td className="px-6 py-4 text-right text-red-400">{wa.nok_jobs}</td>
                                <td className="px-6 py-4 text-right text-yellow-400">{wa.issues_count}</td>
                                <td className="px-6 py-4 text-right text-red-500 font-bold">{wa.major_issues_count}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard title="Production Volume" subtitle="Completed vs In Progress">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="work_area_name" stroke="#94a3b8" fontSize={12} />
                            <YAxis stroke="#94a3b8" fontSize={12} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                                cursor={{ fill: '#334155', opacity: 0.4 }}
                            />
                            <Legend />
                            <Bar dataKey="jobs_completed" name="Completed" fill="#10b981" />
                            <Bar dataKey="jobs_in_progress" name="In Progress" fill="#3b82f6" />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Quality Issues" subtitle="NOK Jobs & Major Issues">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="work_area_name" stroke="#94a3b8" fontSize={12} />
                            <YAxis stroke="#94a3b8" fontSize={12} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                                cursor={{ fill: '#334155', opacity: 0.4 }}
                            />
                            <Legend />
                            <Bar dataKey="nok_jobs" name="NOK Jobs" fill="#ef4444" />
                            <Bar dataKey="major_issues_count" name="Major Issues" fill="#f59e0b" />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>
            </div>
        </div>
    );
};

export default ManagerWorkAreaComparisonPage;
