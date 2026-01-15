import React from 'react';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

interface BreadcrumbHeaderProps {
    initialLabel: string;
    level2Label?: string;
    onBack: () => void;
}

export const BreadcrumbHeader: React.FC<BreadcrumbHeaderProps> = ({
    initialLabel,
    level2Label,
    onBack
}) => {
    return (
        <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
            {level2Label ? (
                // Level 2 View: Show Back button and breadcrumb
                <>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onBack}
                        className="h-8 w-8 -ml-2 mr-1 hover:bg-slate-100"
                    >
                        <ArrowLeft size={16} />
                    </Button>
                    <span
                        className="cursor-pointer hover:text-primary transition-colors hover:underline underline-offset-4"
                        onClick={onBack}
                    >
                        {initialLabel}
                    </span>
                    <ChevronRight size={14} className="text-slate-400" />
                    <span className="text-slate-900 font-bold bg-slate-100 px-2 py-0.5 rounded-md">
                        {level2Label}
                    </span>
                </>
            ) : (
                // Level 1 View: Just the label
                <span className="text-xl font-bold text-slate-800">
                    {initialLabel}
                </span>
            )}
        </div>
    );
};
