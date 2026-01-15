import React from 'react';

interface GlassChipProps {
    children: React.ReactNode;
    active?: boolean;
    onClick?: () => void;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
}

export const GlassChip: React.FC<GlassChipProps> = ({ children, active = false, onClick, className = '', size = 'md' }) => {
    const sizeClasses = {
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-4 py-1.5 text-sm',
        lg: 'px-5 py-2 text-base'
    };

    return (
        <div
            onClick={onClick}
            className={`
                inline-flex items-center justify-center rounded-full font-medium
                backdrop-blur-md transition-all duration-200 border
                ${sizeClasses[size]}
                ${active
                    ? 'bg-sage-deep/80 text-white border-sage-deep shadow-md shadow-sage-deep/20'
                    : 'bg-white/20 text-neutral-mid border-white/20 hover:bg-white/30'
                }
                ${onClick ? 'cursor-pointer active:scale-95' : ''}
                ${className}
            `}
        >
            {children}
        </div>
    );
};
