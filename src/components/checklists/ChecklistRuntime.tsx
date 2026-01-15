import React, { useEffect, useState } from 'react';
import { getJobStageChecklist, saveJobStageChecklist, submitJobStageChecklist } from '@/features/operator/api';
import { ChecklistRuntime as ChecklistRuntimeType, ChecklistItemValue } from '@/types/checklist';
import { ChecklistItem } from './ChecklistItem';
import { GlassButton } from '@/components/ui/GlassButton';
import { Save, Send, CheckCircle, Clock } from 'lucide-react';

interface ChecklistRuntimeProps {
    jobStageId: number;
    onStatusChange?: () => void;
    readOnly?: boolean;
}

export const ChecklistRuntime: React.FC<ChecklistRuntimeProps> = ({ jobStageId, onStatusChange, readOnly = false }) => {
    const [checklist, setChecklist] = useState<ChecklistRuntimeType | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [localValues, setLocalValues] = useState<Record<number, ChecklistItemValue>>({});
    const [headerRemarks, setHeaderRemarks] = useState('');

    useEffect(() => {
        loadChecklist();
    }, [jobStageId]);

    const loadChecklist = async () => {
        setLoading(true);
        try {
            const data = await getJobStageChecklist(jobStageId);
            setChecklist(data);

            // Initialize local state
            if (data && data.details && data.details.remarks) {
                setHeaderRemarks(data.details.remarks);
            }
            const initialValues: Record<number, ChecklistItemValue> = {};
            if (data && data.items) {
                data.items.forEach((item: any) => {
                    if (item.definition) {
                        initialValues[item.definition.id] = {
                            id: item.id,
                            item_definition_id: item.definition.id,
                            value_boolean: item.value_boolean,
                            value_numeric: item.value_number,
                            value_text: item.value_text,
                            value_json: item.value_json,
                            remarks: item.comments,
                            photos: item.photos || []  // Include photos from backend
                        };
                    }
                });
            }
            setLocalValues(initialValues);
        } catch (error: any) {
            if (error.response && error.response.status === 404) {
                // No checklist found, which is valid.
                setChecklist(null);
            } else {
                console.error("Failed to load checklist", error);
                // alert("Failed to load checklist"); // Optional: don't alert on load fail to avoid spam
            }
        } finally {
            setLoading(false);
        }
    };

    const handleItemChange = (newValue: Partial<ChecklistItemValue>) => {
        if (readOnly) return;
        if (!newValue.item_definition_id) return;
        setLocalValues(prev => ({
            ...prev,
            [newValue.item_definition_id!]: {
                ...prev[newValue.item_definition_id!],
                ...newValue
            } as ChecklistItemValue
        }));
    };

    const handleSave = async () => {
        if (!checklist || readOnly) return;
        setSaving(true);
        try {
            const itemsToSave = Object.values(localValues);
            await saveJobStageChecklist(jobStageId, itemsToSave, { remarks: headerRemarks });
            // Reload to confirm sync
            await loadChecklist();
            if (onStatusChange) onStatusChange();
            // Optional: Show toast instead of alert
        } catch (error) {
            console.error("Failed to save checklist", error);
            alert("Failed to save checklist.");
        } finally {
            setSaving(false);
        }
    };

    const handleSubmit = async () => {
        if (!checklist || readOnly) return;
        if (!window.confirm("Are you sure you want to submit? You cannot edit after submission.")) return;

        setSaving(true);
        try {
            // Save first just in case
            const itemsToSave = Object.values(localValues);
            await saveJobStageChecklist(jobStageId, itemsToSave, { remarks: headerRemarks });

            await submitJobStageChecklist(jobStageId, { remarks: headerRemarks });
            await loadChecklist();
            if (onStatusChange) onStatusChange();
            alert("Checklist submitted successfully.");
        } catch (error: any) {
            console.error("Failed to submit checklist", error);
            const msg = error.response?.data?.message || "Failed to submit checklist.";
            alert(msg);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center py-12">
            <div className="w-8 h-8 rounded-full border-2 border-white/30 border-t-sage-dark animate-spin"></div>
        </div>
    );

    if (!checklist) return <div className="p-8 text-center text-neutral-mid italic">No checklist available for this stage.</div>;

    const isSubmitted = checklist.status === 'SUBMITTED';
    const isDisabled = isSubmitted || saving || readOnly;

    return (
        <div className="min-h-full relative font-sans">
            {/* 1. Background Gradient Blobs (Fixed to viewport or container) */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-200/40 rounded-full blur-[100px]" />
                <div className="absolute top-[20%] right-[-5%] w-[30%] h-[30%] bg-blue-200/40 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] left-[20%] w-[30%] h-[30%] bg-pink-200/30 rounded-full blur-[100px]" />
            </div>

            <div className="max-w-5xl mx-auto pb-24">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div className="flex flex-col">
                        <h3 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
                            <CheckCircle size={28} className="text-purple-600" />
                            Inspection Checklist
                        </h3>
                        <p className="text-slate-500 font-medium mt-1 ml-10">
                            Complete all mandatory items to proceed.
                        </p>
                    </div>

                    <span className={`px-4 py-2 rounded-2xl text-sm font-bold border backdrop-blur-md flex items-center gap-2 shadow-sm ${isSubmitted
                        ? 'bg-emerald-100/50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-100/50 text-amber-700 border-amber-200'
                        }`}>
                        {isSubmitted ? <CheckCircle size={16} /> : <Clock size={16} />}
                        {checklist.status ? checklist.status.replace('_', ' ') : 'UNKNOWN'}
                    </span>
                </div>

                <div className="space-y-10">
                    {/* Group items by section */}
                    {(() => {
                        const groupedItems: Record<string, typeof checklist.items> = {};

                        checklist.items.forEach(item => {
                            if (!item.definition) return;
                            const section = item.definition.section || 'General Inspection';
                            if (!groupedItems[section]) groupedItems[section] = [];
                            groupedItems[section].push(item);
                        });

                        return Object.entries(groupedItems).map(([sectionName, items]) => (
                            <div key={sectionName} className="space-y-6">
                                {/* Section Header */}
                                <div className="flex items-center gap-4">
                                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-200 to-transparent" />
                                    <h4 className="text-lg font-bold text-slate-400 uppercase tracking-widest">{sectionName}</h4>
                                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-200 to-transparent" />
                                </div>

                                {/* Section Items */}
                                <div className="grid gap-6">
                                    {items.map((item) => (
                                        <ChecklistItem
                                            key={item.definition.id}
                                            definition={item.definition}
                                            value={localValues[item.definition.id] || null}
                                            onChange={handleItemChange}
                                            disabled={isDisabled}
                                            jobStageId={jobStageId}
                                        />
                                    ))}
                                </div>
                            </div>
                        ));
                    })()}
                </div>

                {/* General Remarks Section */}
                <div className="mt-12 bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-white/60 shadow-lg shadow-purple-900/5">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-1 h-6 bg-purple-500 rounded-full" />
                        <h4 className="text-xl font-bold text-slate-800 tracking-tight">Final Remarks</h4>
                    </div>
                    <textarea
                        className="w-full h-32 p-4 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-purple-100 focus:border-purple-300 text-slate-700 font-medium resize-none transition-all placeholder:text-slate-400"
                        placeholder="Enter any additional observations, notes, or final comments here..."
                        value={headerRemarks}
                        onChange={(e) => setHeaderRemarks(e.target.value)}
                        disabled={isDisabled}
                    />
                </div>

                {!isSubmitted && !readOnly && (
                    <div className="fixed bottom-8 right-8 z-50 flex gap-4">
                        <GlassButton
                            onClick={handleSave}
                            disabled={saving}
                            variant="ghost"
                            className="bg-white/90 hover:bg-white text-slate-700 border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.12)] backdrop-blur-xl px-6 py-4 h-auto rounded-2xl"
                        >
                            <Save size={20} className="mr-2 text-purple-500" />
                            <span className="font-bold">{saving ? 'Saving...' : 'Save Draft'}</span>
                        </GlassButton>
                        <GlassButton
                            onClick={handleSubmit}
                            disabled={saving}
                            className="bg-slate-900 hover:bg-slate-800 text-white border-transparent shadow-[0_8px_30px_rgb(0,0,0,0.3)] backdrop-blur-xl px-8 py-4 h-auto rounded-2xl"
                        >
                            <Send size={20} className="mr-2" />
                            <span className="font-bold">Submit Checklist</span>
                        </GlassButton>
                    </div>
                )}
            </div>
        </div>
    );
};
