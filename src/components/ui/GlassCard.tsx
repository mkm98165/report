import React from 'react';

interface GlassCardProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', onClick }) => {
    return (
        <div
            onClick={onClick}
            className={`
                bg-white
                border border-slate-200 shadow-sm
                rounded-2xl overflow-hidden
                transition-all duration-300
                ${onClick ? 'cursor-pointer hover:shadow-md hover:border-indigo-200 active:scale-[0.99]' : ''}
                ${className}
            `}
        >
            {children}
        </div>
    );
};
