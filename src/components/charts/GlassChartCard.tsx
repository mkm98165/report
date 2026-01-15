import React from 'react';

interface GlassChartCardProps {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    className?: string;
    action?: React.ReactNode;
}

export const GlassChartCard: React.FC<GlassChartCardProps> = ({
    title,
    subtitle,
    children,
    className = "",
    action
}) => {
    return (
        <div className={`bg-white/30 backdrop-blur-xl rounded-3xl shadow-xl shadow-sage-deep/5 border border-white/40 overflow-hidden transition-all duration-300 hover:shadow-sage-deep/10 hover:-translate-y-1 ${className}`}>
            <div className="p-6 border-b border-white/40 flex justify-between items-start">
                <div>
                    <h3 className="text-lg font-bold text-neutral-dark">{title}</h3>
                    {subtitle && <p className="text-sm text-neutral-mid mt-1">{subtitle}</p>}
                </div>
                {action && <div>{action}</div>}
            </div>
            <div className="p-6">
                {children}
            </div>
        </div>
    );
};
