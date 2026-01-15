import React, { useEffect, useState } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { Users, Layers, Map, Package, Activity, AlertTriangle, Plus, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/httpClient';

const AdminDashboardPage: React.FC = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        users: 0,
        workAreas: 0,
        lines: 0,
        routes: 0,
        models: 0,
        activeJobs: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/admin/summary');
                if (response.data.success) {
                    setStats(response.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch admin stats", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="space-y-6 pb-20">
            <div>
                <h1 className="text-3xl font-bold text-neutral-dark">Control Center</h1>
                <p className="text-neutral-mid">System overview and configuration</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Panel 1: System Summary */}
                <GlassCard className="p-6 lg:col-span-2">
                    <h2 className="text-lg font-semibold text-neutral-dark mb-4 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-brand-green-dark" /> System Summary
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <StatTile icon={<Users />} label="Total Users" value={stats.users} color="bg-brand-blue/10 text-brand-blue" />
                        <StatTile icon={<Layers />} label="Work Areas" value={stats.workAreas} color="bg-brand-green-light/10 text-brand-green-dark" />
                        <StatTile icon={<Map />} label="Routes" value={stats.routes} color="bg-brand-green-dark/10 text-brand-green-dark" />
                        <StatTile icon={<Package />} label="Job Models" value={stats.models} color="bg-teal-50 text-teal-600" />
                        <StatTile icon={<Activity />} label="Active Jobs" value={stats.activeJobs} color="bg-brand-green-light/20 text-brand-green-dark" />
                        <StatTile icon={<Layers />} label="Lines" value={stats.lines} color="bg-brand-blue/20 text-brand-blue" />
                    </div>
                </GlassCard>

                {/* Panel 3: Alerts & Warnings */}
                <div className="relative overflow-hidden rounded-2xl p-6 border border-rose-200/50 shadow-lg backdrop-blur-xl bg-rose-50/40">
                    <h2 className="text-lg font-semibold text-rose-900 mb-4 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-rose-600" /> System Alerts
                    </h2>
                    <div className="space-y-3">
                        <AlertItem message="3 Users pending approval" />
                        <AlertItem message="Line 'L-02' reported downtime" />
                        <AlertItem message="Backup completed successfully" type="success" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Panel 2: Activity Snapshot */}
                <GlassCard className="p-6">
                    <h2 className="text-lg font-semibold text-neutral-dark mb-4">Recent Activity</h2>
                    <div className="space-y-4">
                        <ActivityItem action="User Created" detail="John Doe (Operator)" time="2 mins ago" />
                        <ActivityItem action="Job Imported" detail="Batch #2024-001 (50 jobs)" time="1 hour ago" />
                        <ActivityItem action="Route Updated" detail="Boom Fabrication V2" time="3 hours ago" />
                        <ActivityItem action="System Update" detail="Patch v1.2 applied" time="Yesterday" />
                    </div>
                </GlassCard>

                {/* Panel 4: Quick Actions */}
                <GlassCard className="p-6">
                    <h2 className="text-lg font-semibold text-neutral-dark mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <QuickActionButton
                            icon={<Plus />}
                            label="Add User"
                            onClick={() => navigate('/manager/users')}
                        />
                        <QuickActionButton
                            icon={<Plus />}
                            label="Create Model"
                            onClick={() => navigate('/manager/job-models')}
                        />
                        <QuickActionButton
                            icon={<Plus />}
                            label="Create Route"
                            onClick={() => navigate('/manager/routes')}
                        />
                        <QuickActionButton
                            icon={<Upload />}
                            label="Import Jobs"
                            onClick={() => navigate('/admin/jobs')}
                        />
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

const StatTile = ({ icon, label, value, color }: any) => (
    <div className="p-4 rounded-xl bg-white/40 border border-white/50 flex flex-col items-center text-center hover:scale-[1.02] transition-transform">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${color}`}>
            {React.cloneElement(icon, { size: 20 })}
        </div>
        <div className="text-2xl font-bold text-neutral-dark">{value}</div>
        <div className="text-xs text-neutral-mid">{label}</div>
    </div>
);

const AlertItem = ({ message, type = 'warning' }: { message: string, type?: 'warning' | 'success' }) => (
    <div className={`p-3 rounded-xl flex items-center gap-3 text-sm ${type === 'warning' ? 'bg-rose-100/50 text-rose-900' : 'bg-brand-green-light/10 text-brand-green-dark'}`}>
        <div className={`w-2 h-2 rounded-full ${type === 'warning' ? 'bg-rose-500' : 'bg-brand-green-dark'}`}></div>
        {message}
    </div>
);

const ActivityItem = ({ action, detail, time }: any) => (
    <div className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0 last:pb-0">
        <div className="w-2 h-2 mt-1.5 rounded-full bg-brand-blue/40"></div>
        <div>
            <div className="text-sm font-medium text-neutral-dark">{action}</div>
            <div className="text-xs text-neutral-mid">{detail}</div>
        </div>
        <div className="ml-auto text-xs text-neutral-mid/70">{time}</div>
    </div>
);

const QuickActionButton = ({ icon, label, onClick }: any) => (
    <button
        onClick={onClick}
        className="flex items-center justify-center gap-2 p-4 rounded-xl bg-brand-blue/5 hover:bg-brand-blue/10 text-brand-blue font-medium transition-all hover:shadow-md border border-brand-blue/10"
    >
        {icon}
        <span>{label}</span>
    </button>
);

export default AdminDashboardPage;
