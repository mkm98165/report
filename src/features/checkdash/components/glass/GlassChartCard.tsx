import React from 'react';
import { cn } from '@/utils/cn';
import { GlassCard } from './GlassCard';
import { ArrowUpRight, Download, RefreshCw, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GlassChartCardProps {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    className?: string;
    onDownload?: () => void;
    onExpand?: () => void;
    action?: React.ReactNode;
}

export const GlassChartCard: React.FC<GlassChartCardProps> = ({
    title,
    subtitle,
    children,
    className,
    onDownload,
    onExpand,
    action
}) => {
    return (
        <GlassCard
            className={cn("flex flex-col h-full", className)}
            noPadding
        >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/20">
                <div>
                    <h4 className="text-lg font-bold text-slate-800 tracking-tight">{title}</h4>
                    {subtitle && <p className="text-xs font-medium text-slate-500 mt-0.5">{subtitle}</p>}
                </div>

                <div className="flex items-center gap-2">
                    {action}
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/40 text-slate-400 hover:text-slate-600">
                        <Download size={16} />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/40 text-slate-400 hover:text-slate-600">
                        <ArrowUpRight size={16} />
                    </Button>
                </div>
            </div>

            {/* Chart Content Container */}
            <div className="flex-1 p-5 min-h-[300px] relative">
                {children}
            </div>
        </GlassCard>
    );
};
