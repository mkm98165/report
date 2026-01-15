import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Job } from '@/types/jobs';
import { Filter } from 'lucide-react';

const ProductionJobsListPage: React.FC = () => {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        production_date: new Date().toISOString().split('T')[0],
        work_area_id: '',
        line_number: '',
        status: ''
    });
    const [workAreas, setWorkAreas] = useState<any[]>([]);

    useEffect(() => {
        fetchWorkAreas();
    }, []);

    useEffect(() => {
        fetchJobs();
    }, [filters]);

    const fetchWorkAreas = async () => {
        try {
            const res = await api.get('/work-areas');
            setWorkAreas(res.data.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.production_date) params.append('production_date', filters.production_date);
            if (filters.work_area_id) params.append('work_area_id', filters.work_area_id);
            if (filters.line_number) params.append('line_number', filters.line_number);
            if (filters.status) params.append('status', filters.status);

            const response = await api.get(`/jobs?${params.toString()}`);
            setJobs(response.data.data.items);
        } catch (error) {
            console.error("Failed to fetch jobs", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Production Jobs</h1>
                    <p className="text-slate-400">Daily production schedule and status</p>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-2 bg-slate-800 p-2 rounded-lg border border-slate-700">
                    <div className="flex items-center px-2 text-slate-400">
                        <Filter size={16} />
                    </div>
                    <input
                        type="date"
                        value={filters.production_date}
                        onChange={(e) => setFilters({ ...filters, production_date: e.target.value })}
                        className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm text-white focus:outline-none"
                    />
                    <select
                        value={filters.work_area_id}
                        onChange={(e) => setFilters({ ...filters, work_area_id: e.target.value })}
                        className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm text-white focus:outline-none"
                    >
                        <option value="">All Areas</option>
                        {workAreas.map(wa => (
                            <option key={wa.id} value={wa.id}>{wa.name}</option>
                        ))}
                    </select>
                    <input
                        type="number"
                        placeholder="Line #"
                        value={filters.line_number}
                        onChange={(e) => setFilters({ ...filters, line_number: e.target.value })}
                        className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm text-white focus:outline-none w-20"
                    />
                    <select
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                        className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm text-white focus:outline-none"
                    >
                        <option value="">All Status</option>
                        <option value="PENDING">Pending</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-8 text-slate-400">Loading jobs...</div>
            ) : (
                <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
                    <table className="w-full text-left text-sm text-slate-400">
                        <thead className="bg-slate-900/50 text-slate-200 uppercase font-medium">
                            <tr>
                                <th className="px-6 py-4">Job Number</th>
                                <th className="px-6 py-4">Model</th>
                                <th className="px-6 py-4">Line</th>
                                <th className="px-6 py-4">Work Area</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Progress</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {jobs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                                        No jobs found for the selected filters.
                                    </td>
                                </tr>
                            ) : (
                                jobs.map((job) => (
                                    <tr key={job.id} className="hover:bg-slate-700/30 transition-colors">
                                        <td className="px-6 py-4 font-mono text-white flex items-center gap-2">
                                            {job.job_number}
                                            {job.is_dummy && (
                                                <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">
                                                    Dummy
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">{job.job_model_name || '-'}</td>
                                        <td className="px-6 py-4">Line {job.line_number || '-'}</td>
                                        <td className="px-6 py-4">{job.work_area_name}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${job.status === 'COMPLETED' ? 'bg-green-500/10 text-green-500' :
                                                job.status === 'IN_PROGRESS' ? 'bg-blue-500/10 text-blue-500' :
                                                    'bg-slate-700 text-slate-300'
                                                }`}>
                                                {job.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {job.current_stage_name || 'Completed'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ProductionJobsListPage;
