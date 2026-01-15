import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { BreadcrumbHeader } from './BreadcrumbHeader';
import { DrilldownContent } from './DrilldownContent';
import { ChecksheetSnapshotView } from './ChecksheetSnapshotView';

interface DrilldownDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    context: any;
}

export const DrilldownDrawer: React.FC<DrilldownDrawerProps> = ({
    isOpen,
    onClose,
    context
}) => {
    return (
        <Sheet open={isOpen} onOpenChange={onClose}>
            <SheetContent side="right" className="w-[90vw] sm:w-[500px] md:w-[700px] lg:w-[900px] p-0 overflow-hidden flex flex-col bg-white/95 backdrop-blur-xl border-l border-white/40 shadow-2xl">
                {/* Header is custom to handle breadcrumbs */}
                <div className="border-b border-slate-200 p-6 flex-none bg-white/60">
                    <BreadcrumbHeader
                        initialLabel={context?.clickedLabel || 'Details'}
                        onBack={() => { }} // TODO: Handle internal back
                    />
                </div>

                <div className="flex-1 overflow-y-auto p-6 relative">
                    {context?.level === 2 ? (
                        <ChecksheetSnapshotView data={context.payload} />
                    ) : context ? (
                        <DrilldownContent context={context} />
                    ) : (
                        <div className="flex items-center justify-center h-full text-slate-500">
                            Select an item to view details
                        </div>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
};
