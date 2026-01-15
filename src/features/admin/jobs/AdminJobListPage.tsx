import React, { useEffect, useState } from 'react';
import { getAdminJobs } from './api';
import { AdminJobSummary } from '@/types/adminJobs';
import JobStatusBadge from '@/components/jobs/JobStatusBadge';
import { Link } from 'react-router-dom';

const AdminJobListPage: React.FC = () => {
    const [jobs, setJobs] = useState<AdminJobSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        status: 'ALL',
        priority: 'ALL',
        search: ''
    });

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const data = await getAdminJobs(filters);
            setJobs(data);
        } catch (error) {
            console.error("Failed to fetch jobs", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleApplyFilters = (e: React.FormEvent) => {
        e.preventDefault();
        fetchJobs();
    };

    return (
        <div className="space-y-6">
            {/* Filters */}
            <form onSubmit={handleApplyFilters} className="bg-slate-800 p-4 rounded-lg border border-slate-700 flex flex-wrap gap-4 items-end">
                <div>
                    <label className="block text-xs text-slate-400 mb-1">Status</label>
                    <select
                        name="status"
                        value={filters.status}
                        onChange={handleFilterChange}
                        className="bg-slate-700 text-white text-sm rounded p-2 border border-slate-600 focus:border-blue-500 outline-none"
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="PLANNED">Planned</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="HOLD">Hold</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs text-slate-400 mb-1">Priority</label>
                    <select
                        name="priority"
                        value={filters.priority}
                        onChange={handleFilterChange}
                        className="bg-slate-700 text-white text-sm rounded p-2 border border-slate-600 focus:border-blue-500 outline-none"
                    >
                        <option value="ALL">All Priorities</option>
                        <option value="HIGH">High</option>
                        <option value="NORMAL">Normal</option>
                        <option value="LOW">Low</option>
                    </select>
                </div>
                <div className="flex-1 min-w-[200px]">
                    <label className="block text-xs text-slate-400 mb-1">Search</label>
                    <input
                        type="text"
                        name="search"
                        value={filters.search}
                        onChange={handleFilterChange}
                        placeholder="Job # or Customer..."
                        className="w-full bg-slate-700 text-white text-sm rounded p-2 border border-slate-600 focus:border-blue-500 outline-none"
                    />
                </div>
                <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors"
                >
                    Apply Filters
                </button>
            </form>

            {/* Table */}
            <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-900/50 text-slate-400 uppercase text-xs font-semibold">
                        <tr>
                            <th className="px-4 py-3">Job Number</th>
                            <th className="px-4 py-3">Customer</th>
                            <th className="px-4 py-3">Work Area</th>
                            <th className="px-4 py-3">Route</th>
                            <th className="px-4 py-3">Priority</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                        {loading ? (
                            <tr>
                                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">Loading jobs...</td>
                            </tr>
                        ) : jobs.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">No jobs found matching filters.</td>
                            </tr>
                        ) : (
                            jobs.map(job => (
                                <tr key={job.id} className="hover:bg-slate-700/30 transition-colors">
                                    <td className="px-4 py-3 font-medium text-white">{job.job_number}</td>
                                    <td className="px-4 py-3">{job.customer || '-'}</td>
                                    <td className="px-4 py-3">{job.work_area_name}</td>
                                    <td className="px-4 py-3">{job.route_code || '-'}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${job.priority === 'HIGH' ? 'bg-red-500/20 text-red-300' :
                                                job.priority === 'LOW' ? 'bg-green-500/20 text-green-300' :
                                                    'bg-blue-500/20 text-blue-300'
                                            }`}>
                                            {job.priority || 'NORMAL'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <JobStatusBadge status={job.status} />
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        {/* Link to detail if we had one, for now maybe just a placeholder or link to supervisor view if applicable */}
                                        <span className="text-slate-500 cursor-not-allowed">View</span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminJobListPage;
