import React from 'react';
import { cn } from '@/utils/cn';

interface GlassPageProps {
    children: React.ReactNode;
    className?: string;
}

/**
 * A layout shell that provides a premium "Glass" aesthetic with ambient background.
 * It ensures the content is readable while maintaining the translucent feel.
 */
export const GlassPage: React.FC<GlassPageProps> = ({ children, className }) => {
    return (
        <div className="relative min-h-full w-full bg-slate-50/50">
            {/* Ambient Background Elements - positioned absolutely behind content */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-brand-green-light/10 rounded-full blur-[120px] mix-blend-multiply opacity-70 animate-pulse" />
                <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] bg-brand-blue/10 rounded-full blur-[100px] mix-blend-multiply opacity-60" />
                <div className="absolute bottom-[-10%] left-[20%] w-[700px] h-[700px] bg-teal-500/10 rounded-full blur-[120px] mix-blend-multiply opacity-50" />
            </div>

            {/* Content Container - z-index ensures it's above the background */}
            <div className={cn("relative z-10 p-6 md:p-8 max-w-[1600px] mx-auto space-y-8", className)}>
                {children}
            </div>
        </div>
    );
};
