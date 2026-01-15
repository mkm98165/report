import React, { useEffect, useState } from 'react';
import { getSupervisorIssues } from './api';
import { IssueSummary } from '@/types/issues';
import { Link } from 'react-router-dom';

const SupervisorIssueListPage: React.FC = () => {
    const [issues, setIssues] = useState<IssueSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<string>('OPEN');
    const [levelFilter, setLevelFilter] = useState<string>('ALL');
    const [searchQuery, setSearchQuery] = useState('');

    const fetchIssues = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (statusFilter !== 'ALL') params.status = statusFilter;
            if (levelFilter !== 'ALL') params.level = levelFilter;
            if (searchQuery) params.search = searchQuery;

            const data = await getSupervisorIssues(params);
            setIssues(data);
        } catch (error) {
            console.error("Error loading issues", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchIssues();
    }, [statusFilter, levelFilter]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchIssues();
    };

    return (
        <div className="space-y-6 pb-20">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-neutral-dark">Issues Queue</h2>
                    <p className="text-neutral-mid">Track and resolve production issues</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-white/40 border border-white/40 text-neutral-dark text-sm rounded-xl focus:ring-sage-deep focus:border-sage-deep block p-2.5 backdrop-blur-md"
                    >
                        <option value="ALL">All Status</option>
                        <option value="OPEN">Open</option>
                        <option value="RESOLVED">Resolved</option>
                    </select>

                    <select
                        value={levelFilter}
                        onChange={(e) => setLevelFilter(e.target.value)}
                        className="bg-white/40 border border-white/40 text-neutral-dark text-sm rounded-xl focus:ring-sage-deep focus:border-sage-deep block p-2.5 backdrop-blur-md"
                    >
                        <option value="ALL">All Levels</option>
                        <option value="MINOR">Minor</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="MAJOR">Major</option>
                    </select>

                    <form onSubmit={handleSearch} className="flex gap-2">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search..."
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
                                <th className="px-6 py-4 font-semibold">Level</th>
                                <th className="px-6 py-4 font-semibold">Job #</th>
                                <th className="px-6 py-4 font-semibold">Stage</th>
                                <th className="px-6 py-4 font-semibold">Description</th>
                                <th className="px-6 py-4 font-semibold">Created At</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/40">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center">
                                        <div className="flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sage-deep"></div></div>
                                    </td>
                                </tr>
                            ) : issues.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-neutral-mid">
                                        <div className="text-4xl mb-2">🔍</div>
                                        No issues found matching filters.
                                    </td>
                                </tr>
                            ) : (
                                issues.map(issue => (
                                    <tr key={issue.id} className="hover:bg-white/40 transition-colors">
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${issue.issue_level === 'MAJOR' ? 'bg-red-100/50 text-red-700 border-red-200' :
                                                issue.issue_level === 'MEDIUM' ? 'bg-orange-100/50 text-orange-700 border-orange-200' :
                                                    'bg-yellow-100/50 text-yellow-700 border-yellow-200'
                                                }`}>
                                                {issue.issue_level}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-sage-dark">{issue.job_number}</td>
                                        <td className="px-6 py-4">{issue.stage_name}</td>
                                        <td className="px-6 py-4 truncate max-w-xs" title={issue.description}>{issue.description}</td>
                                        <td className="px-6 py-4">{new Date(issue.created_at).toLocaleDateString()}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${issue.resolved ? 'bg-green-100/50 text-green-700 border-green-200' : 'bg-red-100/50 text-red-700 border-red-200'
                                                }`}>
                                                {issue.resolved ? 'RESOLVED' : 'OPEN'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link to={`/supervisor/issues/${issue.id}`} className="text-sage-deep hover:text-sage-dark font-medium hover:underline">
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

export default SupervisorIssueListPage;
