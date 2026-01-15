import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { getUser, clearTokens } from '@/lib/storage';
import { AUTH_LOGIN, OPERATOR_HOME } from '@/config/routePaths';
import { LogOut, User, Home, Briefcase } from 'lucide-react';
import { GlassButton } from '@/components/ui/GlassButton';
import hdLogo from '@/assets/HD-Logo.png';

const OperatorLayout: React.FC = () => {
    const user = getUser();
    const navigate = useNavigate();

    const handleLogout = () => {
        clearTokens();
        navigate(AUTH_LOGIN);
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col relative overflow-hidden">
            {/* Background Blobs - Green/Emerald Theme */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-100/40 rounded-full blur-[100px] animate-pulse-slow"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-slate-200/40 rounded-full blur-[100px] animate-pulse-slow delay-1000"></div>
            </div>

            {/* Header with Navigation */}
            <header className="fixed top-4 left-4 right-4 z-50">
                <div className="relative max-w-7xl mx-auto bg-white/80 backdrop-blur-xl border border-slate-200 rounded-2xl shadow-sm px-4 py-3 flex justify-between items-center">

                    {/* Left: Logo */}
                    <div className="flex items-center gap-4">
                        <img
                            src={hdLogo}
                            alt="HD System"
                            className="h-10 w-auto object-contain"
                        />
                    </div>

                    {/* Center: Navigation (Absolute Centered) */}
                    <nav className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2">
                        <NavLink
                            to={OPERATOR_HOME}
                            className={({ isActive }) =>
                                `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${isActive
                                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                                }`
                            }
                        >
                            <Home size={18} />
                            <span className="hidden md:inline">Home</span>
                        </NavLink>
                        <NavLink
                            to="/operator/jobs"
                            className={({ isActive }) =>
                                `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${isActive
                                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                                }`
                            }
                        >
                            <Briefcase size={18} />
                            <span className="hidden md:inline">Jobs</span>
                        </NavLink>
                    </nav>

                    {/* Right: User Profile & Logout */}
                    <div className="flex items-center gap-3">
                        <div className="hidden sm:flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                            <User size={16} className="text-slate-600" />
                            <span className="text-sm font-medium text-slate-800">{user?.username}</span>
                        </div>
                        <GlassButton
                            size="sm"
                            variant="ghost"
                            onClick={handleLogout}
                            className="text-slate-400 hover:text-red-500 hover:bg-red-50"
                        >
                            <LogOut size={18} />
                        </GlassButton>
                    </div>
                </div>
            </header>

            {/* Content (Removed bottom padding since nav is gone) */}
            <main className="flex-1 pt-24 pb-8 px-4 overflow-y-auto z-10 custom-scrollbar">
                <div className="max-w-7xl mx-auto h-full">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default OperatorLayout;
