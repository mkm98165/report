import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getJobImportBatchDetail } from './api';
import { JobImportBatchDetail } from '@/types/adminJobs';
import { ArrowLeft, Calendar, User, CheckCircle, AlertTriangle, FileText, Activity } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassChip } from '@/components/ui/GlassChip';

const AdminJobImportBatchDetailPage: React.FC = () => {
    const { batchId } = useParams<{ batchId: string }>();
    const [batch, setBatch] = useState<JobImportBatchDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (batchId) {
            loadBatch(Number(batchId));
        }
    }, [batchId]);

    const loadBatch = async (id: number) => {
        setLoading(true);
        try {
            const data = await getJobImportBatchDetail(id);
            setBatch(data);
        } catch (error) {
            console.error("Failed to load batch detail", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-green-dark"></div>
        </div>
    );

    if (!batch) return (
        <div className="p-8 text-center bg-red-50 rounded-2xl border border-red-100 text-red-600">
            Batch not found.
        </div>
    );

    return (
        <div className="space-y-6 pb-8">
            <div className="flex items-center gap-4">
                <Link
                    to="/manager/job-import" // Assuming this is the route, or /admin/jobs/import
                    className="p-2 rounded-full hover:bg-white/50 text-neutral-mid hover:text-neutral-dark transition-colors"
                >
                    <ArrowLeft size={24} />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-neutral-dark">Import Batch #{batch.id}</h1>
                    <p className="text-neutral-mid">Details and error report</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <GlassCard className="flex items-center gap-4 p-4 border-white/50">
                    <div className="w-12 h-12 rounded-2xl bg-brand-blue/10 flex items-center justify-center text-brand-blue shadow-sm">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <div className="text-xs text-neutral-mid uppercase font-bold tracking-wider">Date</div>
                        <div className="text-neutral-dark font-medium">{new Date(batch.created_at).toLocaleString()}</div>
                    </div>
                </GlassCard>

                <GlassCard className="flex items-center gap-4 p-4 border-white/50">
                    <div className="w-12 h-12 rounded-2xl bg-brand-green-light/10 flex items-center justify-center text-brand-green-dark shadow-sm">
                        <User size={24} />
                    </div>
                    <div>
                        <div className="text-xs text-neutral-mid uppercase font-bold tracking-wider">User</div>
                        <div className="text-neutral-dark font-medium">{batch.created_by_name}</div>
                    </div>
                </GlassCard>

                <GlassCard className="flex items-center gap-4 p-4 border-white/50">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${batch.status === 'PROCESSED' ? 'bg-brand-green-light/10 text-brand-green-dark' :
                        batch.status === 'FAILED' ? 'bg-red-50 text-red-600' :
                            'bg-brand-blue/10 text-brand-blue'
                        }`}>
                        <Activity size={24} />
                    </div>
                    <div>
                        <div className="text-xs text-neutral-mid uppercase font-bold tracking-wider">Status</div>
                        <GlassChip size="sm" className={`mt-1 ${batch.status === 'PROCESSED' ? 'bg-brand-green-light/20 text-brand-green-dark border-brand-green-light/30' :
                            batch.status === 'FAILED' ? 'bg-red-100 text-red-700 border-red-200' :
                                'bg-brand-blue/20 text-brand-blue border-brand-blue/30'
                            }`}>
                            {batch.status}
                        </GlassChip>
                    </div>
                </GlassCard>

                <GlassCard className="flex items-center gap-4 p-4 border-white/50">
                    <div className="w-12 h-12 rounded-2xl bg-brand-blue/5 flex items-center justify-center text-brand-blue shadow-sm">
                        <FileText size={24} />
                    </div>
                    <div>
                        <div className="text-xs text-neutral-mid uppercase font-bold tracking-wider">Summary</div>
                        <div className="text-neutral-dark text-sm">
                            Total: <span className="font-bold">{batch.total_records}</span>
                        </div>
                        <div className="flex gap-2 text-xs mt-1">
                            <span className="text-brand-green-dark font-medium">{batch.success_count} OK</span>
                            <span className="text-red-500 font-medium">{batch.error_count} Err</span>
                        </div>
                    </div>
                </GlassCard>
            </div>

            {batch.errors && batch.errors.length > 0 ? (
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-neutral-dark flex items-center gap-2">
                        <AlertTriangle size={20} className="text-red-500" />
                        Error Report
                    </h2>
                    <div className="overflow-hidden rounded-2xl border border-white/50 shadow-sm bg-white/30 backdrop-blur-md overflow-x-auto">
                        <table className="w-full text-left text-sm min-w-[600px]">
                            <thead className="bg-white/50 text-neutral-dark font-semibold border-b border-brand-blue/10">
                                <tr>
                                    <th className="px-6 py-4">Row</th>
                                    <th className="px-6 py-4">Job Number</th>
                                    <th className="px-6 py-4">Error Message</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {batch.errors.map((err, idx) => (
                                    <tr key={idx} className="hover:bg-white/40 transition-colors">
                                        <td className="px-6 py-4 font-mono text-neutral-mid">{err.row_index}</td>
                                        <td className="px-6 py-4 font-medium text-neutral-dark">{err.job_number || '-'}</td>
                                        <td className="px-6 py-4 text-red-600 font-medium flex items-center gap-2">
                                            <AlertTriangle size={14} />
                                            {err.error_message}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="p-12 text-center bg-brand-green-light/5 rounded-2xl border border-brand-green-light/10 text-brand-green-dark flex flex-col items-center gap-3">
                    <div className="w-16 h-16 bg-brand-green-light/20 rounded-full flex items-center justify-center text-brand-green-dark mb-2">
                        <CheckCircle size={32} />
                    </div>
                    <p className="text-lg font-bold">Success!</p>
                    <p>No errors found in this batch.</p>
                </div>
            )}
        </div>
    );
};

export default AdminJobImportBatchDetailPage;
