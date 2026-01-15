import React from 'react';
import { RefreshCw, Download, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TopBarProps {
    onRefresh?: () => void;
    onExport?: () => void;
    onToggleInsights?: () => void;
    onShuffle?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onRefresh, onExport, onToggleInsights, onShuffle }) => {
    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 className="text-3xl font-bold text-slate-800 tracking-tight">CheckDash</h1>
                <p className="text-slate-500 font-medium">Checksheet Intelligence Dashboard</p>
            </div>

            <div className="flex items-center gap-3">
                <Button variant="outline" size="sm" className="gap-2 bg-white/40 border-white/60 text-purple-700" onClick={onShuffle}>
                    <RefreshCw size={16} />
                    Shuffle
                </Button>

                <Button variant="outline" size="sm" className="gap-2 bg-white/40 border-white/60" onClick={onToggleInsights}>
                    <Lightbulb size={16} className="text-amber-500" />
                    Insights
                </Button>

                <Button variant="outline" size="sm" className="gap-2 bg-white/40 border-white/60" onClick={onExport}>
                    <Download size={16} />
                    Export
                </Button>

                <Button variant="glass" size="sm" className="gap-2 text-slate-700 hover:text-slate-900" onClick={onRefresh}>
                    <RefreshCw size={16} />
                    Refresh
                </Button>
            </div>
        </div>
    );
};
