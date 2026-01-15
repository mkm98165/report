import React from 'react';

const Topbar: React.FC = () => {
    return (
        <div className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4">
            <div className="text-slate-400">Page Title Placeholder</div>
            <div className="flex items-center gap-4">
                <div className="text-sm text-slate-400">User Profile (TODO)</div>
            </div>
        </div>
    );
};

export default Topbar;
