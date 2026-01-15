import React, { useEffect, useState } from 'react';
import { getSupervisorJobs } from './api';
import { JobSummary } from '@/types/jobs';
import JobStatusBadge from '@/components/jobs/JobStatusBadge';
import { Link } from 'react-router-dom';

const SupervisorJobListPage: React.FC = () => {
    const [jobs, setJobs] = useState<JobSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [searchQuery, setSearchQuery] = useState('');

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (statusFilter !== 'ALL') params.status = statusFilter;
            if (searchQuery) params.search = searchQuery;

            const data = await getSupervisorJobs(params);
            setJobs(data);
        } catch (error) {
            console.error("Error loading jobs", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, [statusFilter]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchJobs();
    };

    return (
        <div className="space-y-6 pb-20">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-neutral-dark">Jobs List</h2>
                    <p className="text-neutral-mid">Manage production jobs in your area</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-white/40 border border-white/40 text-neutral-dark text-sm rounded-xl focus:ring-sage-deep focus:border-sage-deep block p-2.5 backdrop-blur-md"
                    >
                        <option value="ALL">All Status</option>
                        <option value="PENDING">Pending</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                    </select>

                    <form onSubmit={handleSearch} className="flex gap-2">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search job number..."
                            className="bg-white/40 border border-white/40 text-neutral-dark text-sm rounded-xl focus:ring-sage-deep focus:border-sage-deep block w-full p-2.5 backdrop-blur-md placeholder-neutral-mid/70"
                        />
                        <button
                            type="submit"
                            className="text-white bg-sage-deep hover:bg-sage-dark focus:ring-4 focus:ring-sage-light/50 font-medium rounded-xl text-sm px-4 py-2 transition-colors shadow-lg shadow-sage-deep/20"
                        >
                            Search
                        </button>
                    </form>
                </div>
            </div>

            <div className="bg-white/30 backdrop-blur-xl rounded-3xl shadow-xl shadow-sage-deep/5 border border-white/40 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-neutral-dark">
                        <thead className="text-xs text-neutral-mid uppercase bg-white/50 border-b border-white/40">
                            <tr>
                                <th className="px-6 py-4 font-semibold">Job #</th>
                                <th className="px-6 py-4 font-semibold">Customer</th>
                                <th className="px-6 py-4 font-semibold">Work Area</th>
                                <th className="px-6 py-4 font-semibold">Route</th>
                                <th className="px-6 py-4 font-semibold">Priority</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold">Issues</th>
                                <th className="px-6 py-4 font-semibold text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/40">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-8 text-center">
                                        <div className="flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sage-deep"></div></div>
                                    </td>
                                </tr>
                            ) : jobs.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-12 text-center text-neutral-mid">
                                        <div className="text-4xl mb-2">🔍</div>
                                        No jobs found matching filters.
                                    </td>
                                </tr>
                            ) : (
                                jobs.map(job => (
                                    <tr key={job.id} className="hover:bg-white/40 transition-colors">
                                        <td className="px-6 py-4 font-medium text-sage-dark">{job.job_number}</td>
                                        <td className="px-6 py-4">{job.customer || '-'}</td>
                                        <td className="px-6 py-4">{job.work_area_name}</td>
                                        <td className="px-6 py-4">{job.route_code || '-'}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${job.priority === 'HIGH' ? 'bg-red-100/50 text-red-700 border-red-200' :
                                                job.priority === 'LOW' ? 'bg-green-100/50 text-green-700 border-green-200' :
                                                    'bg-blue-100/50 text-blue-700 border-blue-200'
                                                }`}>
                                                {job.priority || 'NORMAL'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <JobStatusBadge status={job.status} />
                                        </td>
                                        <td className="px-6 py-4">
                                            {job.has_issues ? (
                                                <span className="bg-amber-100/50 text-amber-700 border border-amber-200 text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 w-fit">
                                                    ⚠️ Issues
                                                </span>
                                            ) : (
                                                <span className="text-neutral-mid/50">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link to={`/supervisor/jobs/${job.id}`} className="text-sage-deep hover:text-sage-dark font-medium hover:underline">
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SupervisorJobListPage;
