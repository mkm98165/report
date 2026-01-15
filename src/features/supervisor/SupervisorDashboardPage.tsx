import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getSupervisorDashboardSummary, getSupervisorJobs, getSupervisorIssues, getSupervisorDashboardCharts, SupervisorDashboardSummary } from './api';
import { JobSummary } from '@/types/jobs';
import { IssueSummary } from '@/types/issues';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassChip } from '@/components/ui/GlassChip';
import { Badge } from '@/components/ui/Badge';

const SupervisorDashboardPage: React.FC = () => {
    const [summary, setSummary] = useState<SupervisorDashboardSummary | null>(null);
    const [jobsAtRisk, setJobsAtRisk] = useState<JobSummary[]>([]);

    const [recentIssues, setRecentIssues] = useState<IssueSummary[]>([]);
    const [chartsData, setChartsData] = useState<{ issues_by_line: any[], issues_per_hour: any[] }>({ issues_by_line: [], issues_per_hour: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [summaryData, jobsData, issuesData, chartsRes] = await Promise.all([
                getSupervisorDashboardSummary(),
                getSupervisorJobs({ has_issues: true }),
                getSupervisorIssues({ limit: 10, status: 'OPEN' }),
                getSupervisorDashboardCharts()
            ]);

            setSummary(summaryData);
            setJobsAtRisk(jobsData);
            setRecentIssues(issuesData);
            setChartsData(chartsRes);
        } catch (error) {
            console.error("Failed to load dashboard data", error);
        } finally {
            setLoading(false);
        }
    };



    const COLORS = ['#B3C99C', '#A4BC92', '#C7E9B0', '#DDFFBB'];

    if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sage-deep"></div></div>;

    return (
        <div className="space-y-6 pb-20">
            <div className="flex justify-between items-end mb-2">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-dark">Mission Control</h1>
                    <p className="text-neutral-mid">Production quality & status overview</p>
                </div>
                <div className="text-sm text-sage-dark font-medium bg-white/40 px-3 py-1 rounded-full backdrop-blur-md border border-white/20">
                    {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
            </div>

            {/* Top Grid: 2x2 Panels */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Panel 1: Open Issues Today */}
                <GlassCard className="p-6 flex flex-col justify-between min-h-[280px]">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-lg font-semibold text-neutral-dark">Open Issues</h3>
                            <p className="text-sm text-neutral-mid">Requires attention</p>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-amber-100/50 flex items-center justify-center text-amber-600">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        </div>
                    </div>

                    <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-5xl font-bold text-neutral-dark">{summary?.open_issues_count || 0}</span>
                        <span className="text-sm text-neutral-mid">total</span>
                    </div>

                    <div className="flex gap-2 mt-4 mb-4">
                        <div className="flex-1 bg-red-100/40 rounded-xl p-3 border border-red-200/30">
                            <div className="text-xs text-red-800 font-medium uppercase">Critical</div>
                            <div className="text-xl font-bold text-red-900">{summary?.major_issues_count || 0}</div>
                        </div>
                        <div className="flex-1 bg-amber-100/40 rounded-xl p-3 border border-amber-200/30">
                            <div className="text-xs text-amber-800 font-medium uppercase">Moderate</div>
                            <div className="text-xl font-bold text-amber-900">{(summary?.open_issues_count || 0) - (summary?.major_issues_count || 0)}</div>
                        </div>
                    </div>

                    <div className="h-24 w-full mt-auto">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartsData.issues_per_hour}>
                                <Bar dataKey="count" fill="#A4BC92" radius={[4, 4, 0, 0]} barSize={20} />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </GlassCard>

                {/* Panel 2: Issues by Work Line */}
                <GlassCard className="p-6 min-h-[280px]">
                    <h3 className="text-lg font-semibold text-neutral-dark mb-6">Issues by Line</h3>
                    <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart layout="vertical" data={chartsData.issues_by_line} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={60} tick={{ fill: '#64748B', fontSize: 12 }} />
                                <Tooltip
                                    cursor={{ fill: 'rgba(164, 188, 146, 0.1)' }}
                                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
                                    {chartsData.issues_by_line.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </GlassCard>

                {/* Panel 3: Critical Issues Needing Review */}
                <GlassCard className="p-6 md:col-span-1 min-h-[300px]">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-neutral-dark">Critical Issues</h3>
                        <Link to="/supervisor/issues" className="text-sm text-sage-deep font-medium hover:underline">View All</Link>
                    </div>

                    <div className="space-y-3">
                        {recentIssues.length === 0 ? (
                            <div className="text-center py-8 text-neutral-mid">No critical issues found.</div>
                        ) : (
                            recentIssues.slice(0, 4).map(issue => (
                                <Link key={issue.id} to={`/supervisor/issues/${issue.id}`} className="block">
                                    <div className="p-3 rounded-xl bg-white/40 border border-white/40 hover:bg-white/60 transition-colors group">
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="font-medium text-neutral-dark group-hover:text-sage-dark transition-colors">{issue.job_number}</span>
                                            <span className="text-xs text-neutral-mid">2h ago</span>
                                        </div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${issue.issue_level === 'MAJOR' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                                                }`}>
                                                {issue.issue_level}
                                            </span>
                                            <span className="text-xs text-neutral-mid truncate max-w-[150px]">{issue.stage_name}</span>
                                        </div>
                                        <p className="text-xs text-neutral-mid/80 truncate">{issue.description}</p>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </GlassCard>

                {/* Panel 4: Operators with Pending Jobs */}
                <GlassCard className="p-6 md:col-span-1 min-h-[300px]">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-neutral-dark">Pending Jobs</h3>
                        <Link to="/supervisor/jobs" className="text-sm text-sage-deep font-medium hover:underline">View All</Link>
                    </div>

                    <div className="space-y-4">
                        {jobsAtRisk.length === 0 ? (
                            <div className="text-center py-8 text-neutral-mid">No pending jobs with issues.</div>
                        ) : (
                            jobsAtRisk.slice(0, 5).map(job => (
                                <div key={job.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/30 transition-colors">
                                    <div className="w-10 h-10 rounded-full bg-sage-warm/30 flex items-center justify-center text-sage-dark font-bold text-sm">
                                        {job.job_number.slice(-2)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between mb-1">
                                            <span className="text-sm font-medium text-neutral-dark truncate">{job.job_number}</span>
                                            <span className="text-xs text-neutral-mid">{job.current_stage_name}</span>
                                        </div>
                                        <div className="w-full bg-white/30 rounded-full h-1.5">
                                            <div className="bg-sage-deep h-1.5 rounded-full" style={{ width: '60%' }}></div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default SupervisorDashboardPage;
