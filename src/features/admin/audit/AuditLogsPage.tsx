import React, { useState, useEffect } from 'react';
import { Search, Filter, Calendar, User, Activity, Download, ChevronLeft, ChevronRight, Shield } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassChip } from '@/components/ui/GlassChip';

// Mock Data Types
interface AuditLog {
    id: number;
    timestamp: string;
    user_name: string;
    user_role: string;
    action: string;
    resource_type: string;
    resource_id: string;
    details: string;
    ip_address: string;
    status: 'SUCCESS' | 'FAILURE';
}

const AuditLogsPage: React.FC = () => {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterAction, setFilterAction] = useState('ALL');

    useEffect(() => {
        // Mock API call
        setTimeout(() => {
            const mockLogs: AuditLog[] = Array.from({ length: 20 }).map((_, i) => ({
                id: i + 1,
                timestamp: new Date(Date.now() - i * 3600000).toISOString(),
                user_name: i % 3 === 0 ? 'Admin User' : i % 3 === 1 ? 'Manager John' : 'Supervisor Jane',
                user_role: i % 3 === 0 ? 'ADMIN' : i % 3 === 1 ? 'MANAGER' : 'SUPERVISOR',
                action: i % 4 === 0 ? 'CREATE' : i % 4 === 1 ? 'UPDATE' : i % 4 === 2 ? 'DELETE' : 'LOGIN',
                resource_type: i % 4 === 3 ? 'AUTH' : i % 2 === 0 ? 'JOB' : 'USER',
                resource_id: `RES-${1000 + i}`,
                details: i % 4 === 3 ? 'User logged in successfully' : `Modified resource RES-${1000 + i}`,
                ip_address: '192.168.1.10' + (i % 5),
                status: i % 10 === 0 ? 'FAILURE' : 'SUCCESS'
            }));
            setLogs(mockLogs);
            setLoading(false);
        }, 800);
    }, []);

    const filteredLogs = logs.filter(log =>
        (filterAction === 'ALL' || log.action === filterAction) &&
        (log.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.resource_id.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="flex flex-col gap-6 pb-8 h-[calc(100vh-6rem)]">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-dark">Audit Logs</h1>
                    <p className="text-neutral-mid">Track system activity and security events</p>
                </div>
                <GlassButton variant="secondary" className="flex items-center gap-2">
                    <Download size={18} /> Export CSV
                </GlassButton>
            </div>

            {/* Filter Bar */}
            <GlassCard className="p-4 flex flex-wrap gap-4 items-center border-white/50">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-mid" size={18} />
                    <input
                        type="text"
                        placeholder="Search logs..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white/50 border border-sage-warm/30 rounded-xl pl-10 pr-4 py-2 text-neutral-dark focus:outline-none focus:ring-2 focus:ring-sage-deep/50 placeholder:text-neutral-mid/70"
                    />
                </div>

                <div className="flex items-center gap-2 bg-white/40 rounded-xl px-3 py-1.5 border border-white/50">
                    <Filter size={16} className="text-neutral-mid" />
                    <select
                        value={filterAction}
                        onChange={(e) => setFilterAction(e.target.value)}
                        className="bg-transparent border-none text-sm font-medium text-neutral-dark focus:ring-0 cursor-pointer min-w-[120px]"
                    >
                        <option value="ALL">All Actions</option>
                        <option value="CREATE">Create</option>
                        <option value="UPDATE">Update</option>
                        <option value="DELETE">Delete</option>
                        <option value="LOGIN">Login</option>
                    </select>
                </div>

                <div className="flex items-center gap-2 bg-white/40 rounded-xl px-3 py-1.5 border border-white/50">
                    <Calendar size={16} className="text-neutral-mid" />
                    <span className="text-sm font-medium text-neutral-dark cursor-pointer">Last 24 Hours</span>
                </div>
            </GlassCard>

            {/* Logs Table */}
            <div className="flex-1 overflow-hidden rounded-2xl border border-white/50 shadow-sm bg-white/30 backdrop-blur-md flex flex-col">
                <div className="overflow-auto custom-scrollbar flex-1">
                    <table className="w-full text-left text-sm min-w-[800px]">
                        <thead className="bg-white/50 text-neutral-dark font-semibold border-b border-sage-deep/10 sticky top-0 z-10 backdrop-blur-md">
                            <tr>
                                <th className="px-6 py-4">Timestamp</th>
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4">Action</th>
                                <th className="px-6 py-4">Resource</th>
                                <th className="px-6 py-4">Details</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sage-deep/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center">
                                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-sage-deep"></div>
                                    </td>
                                </tr>
                            ) : filteredLogs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-neutral-mid">
                                        No logs found matching your criteria.
                                    </td>
                                </tr>
                            ) : (
                                filteredLogs.map(log => (
                                    <tr key={log.id} className="hover:bg-white/40 transition-colors group">
                                        <td className="px-6 py-4 text-neutral-mid font-mono text-xs">
                                            {new Date(log.timestamp).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-sage-warm/30 flex items-center justify-center text-xs font-bold text-sage-dark">
                                                    {log.user_name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-medium text-neutral-dark">{log.user_name}</div>
                                                    <div className="text-[10px] text-neutral-mid uppercase">{log.user_role}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <GlassChip size="sm" className={`font-mono text-xs ${log.action === 'DELETE' ? 'bg-red-50 text-red-600 border-red-100' :
                                                log.action === 'CREATE' ? 'bg-green-50 text-green-600 border-green-100' :
                                                    log.action === 'UPDATE' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                                        'bg-neutral-100 text-neutral-600 border-neutral-200'
                                                }`}>
                                                {log.action}
                                            </GlassChip>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-neutral-dark font-medium">{log.resource_type}</div>
                                            <div className="text-xs text-neutral-mid font-mono">{log.resource_id}</div>
                                        </td>
                                        <td className="px-6 py-4 text-neutral-dark max-w-xs truncate" title={log.details}>
                                            {log.details}
                                        </td>
                                        <td className="px-6 py-4">
                                            {log.status === 'SUCCESS' ? (
                                                <span className="text-green-600 font-medium text-xs flex items-center gap-1">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div> Success
                                                </span>
                                            ) : (
                                                <span className="text-red-600 font-medium text-xs flex items-center gap-1">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div> Failure
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="p-4 border-t border-sage-deep/10 bg-white/40 flex justify-between items-center">
                    <span className="text-sm text-neutral-mid">Showing {filteredLogs.length} of {logs.length} logs</span>
                    <div className="flex gap-2">
                        <GlassButton size="sm" variant="ghost" disabled><ChevronLeft size={16} /></GlassButton>
                        <GlassButton size="sm" variant="secondary" className="bg-white/80">1</GlassButton>
                        <GlassButton size="sm" variant="ghost">2</GlassButton>
                        <GlassButton size="sm" variant="ghost">3</GlassButton>
                        <GlassButton size="sm" variant="ghost"><ChevronRight size={16} /></GlassButton>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuditLogsPage;
