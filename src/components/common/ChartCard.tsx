import React from 'react';

interface ChartCardProps {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    className?: string;
}

const ChartCard: React.FC<ChartCardProps> = ({ title, subtitle, children, className = '' }) => {
    return (
        <div className={`bg-slate-800 p-6 rounded-lg shadow-md border border-slate-700 flex flex-col ${className}`}>
            <div className="mb-4">
                <h3 className="text-lg font-bold text-white">{title}</h3>
                {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
            </div>
            <div className="flex-1 min-h-[300px] w-full">
                {children}
            </div>
        </div>
    );
};

export default ChartCard;
