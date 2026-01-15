import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';

const AdminJobsLayout: React.FC = () => {
    const location = useLocation();
    const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

    return (
        <div className="space-y-6">
            <div className="flex space-x-4 border-b border-slate-700 pb-1">
                <NavLink to="/admin/jobs" active={isActive('/admin/jobs') && !isActive('/admin/jobs/import')}>Jobs List</NavLink>
                <NavLink to="/admin/jobs/create" active={isActive('/admin/jobs/create')}>Create Job</NavLink>
                <NavLink to="/admin/jobs/import" active={isActive('/admin/jobs/import')}>Import Jobs</NavLink>
            </div>
            <Outlet />
        </div>
    );
};

const NavLink = ({ to, children, active }: { to: string; children: React.ReactNode; active: boolean }) => (
    <Link
        to={to}
        className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${active
                ? 'bg-slate-800 text-blue-400 border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
    >
        {children}
    </Link>
);

export default AdminJobsLayout;
