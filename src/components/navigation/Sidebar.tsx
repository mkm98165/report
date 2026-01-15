import React from 'react';

const Sidebar: React.FC = () => {
    return (
        <div className="w-64 bg-slate-900 h-full p-4 border-r border-slate-800">
            <div className="text-xl font-bold mb-8 text-blue-400">FabTrack</div>
            <nav className="space-y-2">
                <div className="p-2 bg-slate-800 rounded text-slate-300">Dashboard (TODO)</div>
                <div className="p-2 hover:bg-slate-800 rounded text-slate-400 cursor-pointer">Jobs (TODO)</div>
                <div className="p-2 hover:bg-slate-800 rounded text-slate-400 cursor-pointer">Issues (TODO)</div>
            </nav>
        </div>
    );
};

export default Sidebar;
