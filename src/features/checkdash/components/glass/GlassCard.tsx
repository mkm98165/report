import React from 'react';
import { cn } from '@/utils/cn';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    variant?: 'default' | 'elevated' | 'flat';
    noPadding?: boolean;
}

/**
 * A container component implementing the Glassmorphism effect.
 * Uses backdrop-blur, semi-transparent white background, and subtle borders.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
    children,
    className,
    variant = 'default',
    noPadding = false,
    ...props
}) => {
    return (
        <div
            className={cn(
                // Base Glass Styles
                "rounded-2xl border border-slate-200 bg-white/60 backdrop-blur-xl shadow-sm transition-all duration-300",

                // Variant Styles
                variant === 'default' && "hover:shadow-md hover:bg-white/70",
                variant === 'elevated' && "shadow-lg bg-white/70 hover:shadow-xl hover:-translate-y-1",
                variant === 'flat' && "bg-white/30 border-white/20 shadow-none hover:bg-white/40",

                // Padding
                !noPadding && "p-6",

                className
            )}
            {...props}
        >
            {children}
        </div>
    );
};
