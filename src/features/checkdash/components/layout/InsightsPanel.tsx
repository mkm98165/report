import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useCheckdashInsights } from '../../hooks/useCheckdash';
import { Loader2, Lightbulb, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { GlassCard } from '../glass/GlassCard';

interface InsightsPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export const InsightsPanel: React.FC<InsightsPanelProps> = ({ isOpen, onClose }) => {
    const { data: insights, isLoading } = useCheckdashInsights();

    const getIcon = (type: string) => {
        switch (type) {
            case 'warning': return <AlertTriangle className="text-amber-500" />;
            case 'success': return <CheckCircle className="text-emerald-500" />;
            default: return <Info className="text-blue-500" />;
        }
    };

    return (
        <Sheet open={isOpen} onOpenChange={onClose}>
            <SheetContent className="w-[400px] bg-white/95 backdrop-blur-xl">
                <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                        <Lightbulb className="text-amber-500" /> AI Insights
                    </SheetTitle>
                </SheetHeader>

                <div className="mt-8 space-y-4">
                    {isLoading ? (
                        <div className="flex justify-center p-8"><Loader2 className="animate-spin text-blue-500" /></div>
                    ) : (
                        (insights || []).length === 0 ? (
                            <p className="text-center text-slate-500">No insights available currently.</p>
                        ) : (
                            insights.map((item: any, i: number) => (
                                <GlassCard key={i} variant="flat" className="p-4 border-l-4 border-l-blue-500 bg-blue-50/20">
                                    <div className="flex gap-3">
                                        <div className="mt-1 flex-shrink-0">
                                            {getIcon(item.type)}
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-slate-800">{item.title}</h4>
                                            <p className="text-sm text-slate-600 mt-1">{item.message}</p>
                                        </div>
                                    </div>
                                </GlassCard>
                            ))
                        )
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
};
