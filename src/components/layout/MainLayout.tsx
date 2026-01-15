import React, { useState } from 'react';
import { useLocation, Link, Outlet, useNavigate } from 'react-router-dom';
import { getUser, clearTokens } from '@/lib/storage';
import { UserRole } from '@/config/roles';
import { AUTH_LOGIN } from '@/config/routePaths';
import {
    LogOut,
    LayoutDashboard,
    Briefcase,
    AlertCircle,
    Calendar,
    MapPin,
    GitCommit,
    GitBranch,
    Package,
    CheckSquare,
    Bell,
    Users,
    Shield,
    FileInput,
    Activity,
    Menu,
    ChevronLeft,
    Factory,
    FileText,
    HardHat
} from 'lucide-react';
import hdLogo from '@/assets/HD-Logo.png';

interface MainLayoutProps {
    children?: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    const user = getUser();
    const location = useLocation();
    const navigate = useNavigate();
    const isSupervisor = user?.role === UserRole.SUPERVISOR;
    const isManager = user?.role === UserRole.MANAGER || user?.role === UserRole.ADMIN;
    const isAdmin = user?.role === UserRole.ADMIN;
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const handleLogout = () => {
        clearTokens();
        navigate(AUTH_LOGIN);
    };

    return (
        <div className="relative flex h-screen overflow-hidden font-sans selection:bg-indigo-500/30">
            {/* --- Global Ambient Background --- */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[10%] right-[-5%] w-[600px] h-[600px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            {/* --- Sidebar --- */}
            <aside
                className={`
                    fixed md:relative z-30 h-full transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)]
                    ${isSidebarOpen ? 'w-72 translate-x-0' : 'w-0 md:w-24 -translate-x-full md:translate-x-0'}
                    bg-white/10 backdrop-blur-3xl border-r border-white/30 shadow-2xl shadow-brand-green-dark/10
                    flex flex-col ring-1 ring-white/20
                `}
            >
                {/* Logo Section */}
                <div className="h-24 flex items-center justify-center px-4 border-b border-white/20 bg-gradient-to-b from-white/10 to-transparent overflow-hidden">
                    <img
                        src={hdLogo}
                        alt="HD Logo"
                        className={`transition-all duration-500 object-contain ${isSidebarOpen ? 'h-20 w-auto' : 'h-10 w-10'}`}
                    />
                </div>

                {/* Navigation Scroll Area */}
                <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto custom-scrollbar">
                    {isSupervisor && (
                        <>
                            <NavSection title="Supervisor" collapsed={!isSidebarOpen} />
                            <NavLink to="/supervisor/dashboard" active={location.pathname.includes('/supervisor/dashboard')} label="Dashboard" collapsed={!isSidebarOpen} icon={LayoutDashboard} />
                            <NavLink to="/supervisor/jobs" active={location.pathname.includes('/supervisor/jobs')} label="Jobs" collapsed={!isSidebarOpen} icon={Briefcase} />
                            <NavLink to="/supervisor/issues" active={location.pathname.includes('/supervisor/issues')} label="Issues" collapsed={!isSidebarOpen} icon={AlertCircle} />
                        </>
                    )}

                    {isManager && (
                        <>
                            <NavSection title="Management" collapsed={!isSidebarOpen} />
                            <NavLink to="/manager/dashboard" active={location.pathname.includes('/manager/dashboard')} label="Analytics" collapsed={!isSidebarOpen} icon={LayoutDashboard} />
                            <NavLink to="/manager/checkdash" active={location.pathname.includes('/manager/checkdash')} label="CheckDash" collapsed={!isSidebarOpen} icon={Activity} />
                            <NavLink to="/manager/jobs" active={location.pathname.includes('/manager/jobs')} label="Jobs Overview" collapsed={!isSidebarOpen} icon={Activity} />
                            <NavLink to="/manager/production-assignment" active={location.pathname.includes('/manager/production-assignment')} label="Assignments" collapsed={!isSidebarOpen} icon={Calendar} />
                            <NavLink to="/manager/reports" active={location.pathname.includes('/manager/reports')} label="Reports" collapsed={!isSidebarOpen} icon={FileText} />

                            <NavSection title="Configuration" collapsed={!isSidebarOpen} className="mt-8" />
                            <NavLink to="/manager/work-areas" active={location.pathname.includes('/manager/work-areas')} label="Work Areas" collapsed={!isSidebarOpen} icon={MapPin} />
                            <NavLink to="/manager/work-lines" active={location.pathname.includes('/manager/work-lines')} label="Work Lines" collapsed={!isSidebarOpen} icon={GitCommit} />
                            <NavLink to="/manager/routes" active={location.pathname.includes('/manager/routes')} label="Routes & Stages" collapsed={!isSidebarOpen} icon={GitBranch} />
                            <NavLink to="/manager/job-models" active={location.pathname.includes('/manager/job-models')} label="Job Models" collapsed={!isSidebarOpen} icon={Package} />
                            <NavLink to="/manager/checklist-templates" active={location.pathname.includes('/manager/checklist-templates')} label="Checklists" collapsed={!isSidebarOpen} icon={CheckSquare} />
                            <NavLink to="/manager/notifications" active={location.pathname.includes('/manager/notifications')} label="Notifications" collapsed={!isSidebarOpen} icon={Bell} />
                            <NavLink to="/manager/users" active={location.pathname.includes('/manager/users')} label="Team" collapsed={!isSidebarOpen} icon={Users} />
                            <NavLink to="/manager/workers" active={location.pathname.includes('/manager/workers')} label="Workers" collapsed={!isSidebarOpen} icon={HardHat} />
                        </>
                    )}

                    {isAdmin && (
                        <>
                            <NavSection title="System" collapsed={!isSidebarOpen} className="mt-8" />
                            <NavLink to="/admin/dashboard" active={location.pathname.includes('/admin/dashboard')} label="Control Center" collapsed={!isSidebarOpen} icon={Shield} />
                            <NavLink to="/admin/jobs" active={location.pathname.includes('/admin/jobs')} label="Job Import" collapsed={!isSidebarOpen} icon={FileInput} />
                            <NavLink to="/admin/audit-logs" active={location.pathname.includes('/admin/audit-logs')} label="Audit Logs" collapsed={!isSidebarOpen} icon={Shield} />
                        </>
                    )}

                    {!isSupervisor && !isManager && (
                        <>
                            <NavSection title="Operator" collapsed={!isSidebarOpen} />
                            <NavLink to="/operator/dashboard" active={location.pathname === '/operator/dashboard' || location.pathname === '/'} label="My Workspace" collapsed={!isSidebarOpen} icon={Factory} />
                        </>
                    )}
                </nav>

                {/* Profile Section */}
                <div className="p-4 border-t border-white/20 bg-gradient-to-t from-white/10 to-transparent backdrop-blur-md">
                    <div className={`flex items-center gap-3 p-3 rounded-2xl transition-all duration-300 ${!isSidebarOpen ? 'justify-center bg-transparent' : 'bg-white/40 border border-white/40 shadow-sm'}`}>
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-green-light to-brand-green-dark flex items-center justify-center text-white font-bold border border-white/20 shadow-lg shadow-brand-green-dark/20 shrink-0">
                            {user?.username?.charAt(0).toUpperCase()}
                        </div>
                        <div className={`transition-all duration-300 overflow-hidden ${!isSidebarOpen ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
                            <p className="text-sm font-bold text-slate-800 truncate">{user?.username}</p>
                            <p className="text-[10px] font-bold text-brand-blue uppercase tracking-wider">{user?.role}</p>
                        </div>
                        {isSidebarOpen && (
                            <button
                                onClick={handleLogout}
                                className="ml-auto p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                                title="Logout"
                            >
                                <LogOut size={18} />
                            </button>
                        )}
                    </div>
                </div>
            </aside>

            {/* --- Main Content Wrapper --- */}
            <div className="flex flex-col flex-1 overflow-hidden relative">
                {/* Top Glass Bar */}
                <header className="h-20 px-8 flex items-center justify-between sticky top-0 z-20 transition-all duration-300">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2.5 bg-white/40 hover:bg-white/80 rounded-xl text-slate-600 shadow-sm border border-white/50 backdrop-blur-md transition-all hover:scale-105 active:scale-95"
                        >
                            {isSidebarOpen ? <ChevronLeft size={20} /> : <Menu size={20} />}
                        </button>
                        <h2 className="text-xl font-bold text-slate-800 tracking-tight hidden md:block opacity-80">
                            {user?.role === 'MANAGER' ? 'Manager Portal' : 'Workspace'}
                        </h2>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white/30 border border-white/40 rounded-full backdrop-blur-md shadow-sm">
                            <div className="w-2 h-2 rounded-full bg-brand-green-light animate-pulse shadow-[0_0_8px_rgba(79,197,69,0.8)]" />
                            <span className="text-xs font-bold text-slate-600">System Online</span>
                        </div>

                        {/* Mobile Logout (visible only when sidebar closed on mobile) */}
                        <button
                            onClick={handleLogout}
                            className="md:hidden p-2.5 bg-white/60 hover:bg-rose-50 text-slate-600 hover:text-rose-500 rounded-xl shadow-sm border border-white/60 backdrop-blur-md"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto scroll-smooth">
                    {/* The Outlet renders the page content (e.g. Dashboard, Jobs, etc.) */}
                    {children || <Outlet />}
                </main>
            </div>
        </div>
    );
};

export default MainLayout;

// --- Subcomponents ---

const NavSection = ({ title, collapsed, className = '' }: { title: string; collapsed: boolean; className?: string }) => (
    <div className={`px-4 mb-3 mt-4 ${collapsed ? 'hidden' : 'block'} ${className}`}>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest opacity-80 ml-2">{title}</span>
    </div>
);

const NavLink = ({ to, active, label, collapsed, icon: Icon }: { to: string; active: boolean; label: string; collapsed: boolean; icon: React.ElementType }) => (
    <Link
        to={to}
        className={`
            group flex items-center gap-4 px-4 py-3.5 mx-2 rounded-2xl text-sm font-bold transition-all duration-300 relative overflow-hidden
            ${active
                ? 'bg-gradient-to-r from-brand-green-light/90 to-brand-green-dark/90 text-white shadow-lg shadow-brand-green-dark/30 translate-x-1 backdrop-blur-md border border-white/20'
                : 'text-slate-500 hover:bg-white/40 hover:text-brand-blue hover:shadow-sm hover:backdrop-blur-sm'
            }
        `}
        title={collapsed ? label : undefined}
    >
        {/* Active Indicator Glow */}
        {active && <div className="absolute inset-0 bg-white/10 mix-blend-overlay pointer-events-none" />}

        <Icon size={20} className={`transition-transform duration-300 ${active ? 'scale-110 drop-shadow-md' : 'group-hover:scale-110'}`} strokeWidth={active ? 2.5 : 2} />

        {!collapsed && (
            <span className="truncate tracking-wide">{label}</span>
        )}

        {/* Hover Glow */}
        {!active && <div className="absolute inset-0 bg-brand-green-light/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />}
    </Link>
);