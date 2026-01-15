import React from 'react';
import { cn } from '@/utils/cn';
import { GlassCard } from './GlassCard';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface GlassStatCardProps {
    title: string;
    value: string | number;
    label?: string;
    trend?: {
        value: number; // percentage
        isPositive: boolean;
        label?: string;
    };
    icon?: LucideIcon;
    color?: 'default' | 'primary' | 'success' | 'warning' | 'destructive';
    onClick?: () => void;
}

export const GlassStatCard: React.FC<GlassStatCardProps> = ({
    title,
    value,
    label,
    trend,
    icon: Icon,
    color = 'default',
    onClick
}) => {
    return (
        <GlassCard
            onClick={onClick}
            className={cn(
                "flex flex-col justify-between py-5 px-6 min-h-[140px] group relative overflow-hidden",
                onClick && "cursor-pointer active:scale-95",
                color === 'primary' && "bg-primary/5 border-primary/20",
                color === 'success' && "bg-green-500/5 border-green-500/20"
            )}
        >
            {/* Decorative Background Blob */}
            <div className={cn(
                "absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl opacity-20 pointer-events-none transition-opacity group-hover:opacity-40",
                color === 'default' && "bg-brand-blue",
                color === 'primary' && "bg-teal-500",
                color === 'success' && "bg-green-500",
                color === 'destructive' && "bg-red-500",
            )} />

            <div className="flex justify-between items-start z-10">
                <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
                    <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{value}</h3>
                </div>
                {Icon && (
                    <div className={cn(
                        "p-2.5 rounded-xl backdrop-blur-md bg-white/40 border border-white/50 shadow-sm text-slate-600",
                        color === 'primary' && "text-primary bg-primary/10",
                        color === 'success' && "text-green-600 bg-green-500/10"
                    )}>
                        <Icon size={20} />
                    </div>
                )}
            </div>

            <div className="flex items-end justify-between mt-4 z-10">
                {label && (
                    <span className="text-xs font-semibold text-slate-400">{label}</span>
                )}

                {trend && (
                    <Badge
                        variant="glass"
                        className={cn(
                            "flex items-center gap-1.5 px-2 py-1 backdrop-blur-md shadow-sm border",
                            trend.isPositive ? "bg-green-500/10 text-green-700 border-green-500/20" : "bg-red-500/10 text-red-700 border-red-500/20"
                        )}
                    >
                        {trend.isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        <span className="font-bold">{Math.abs(trend.value)}%</span>
                    </Badge>
                )}
            </div>
        </GlassCard>
    );
};
