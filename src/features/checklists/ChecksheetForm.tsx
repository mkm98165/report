import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Save, Send, AlertCircle, Trash2, CheckCircle2, Maximize2 } from 'lucide-react';
import { getChecklistTemplate, getJobStageChecklist, saveJobStageChecklist, submitJobStageChecklist, uploadJobStagePhoto, Worker } from '@/features/operator/api';
import { ChecklistRuntime } from '@/types/checklist';
import ChecksheetGrid from './ChecksheetGrid';

interface ChecksheetFormProps {
    jobStageId: number;
    stageCode?: string;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    workers?: Worker[];
}

const ChecksheetForm: React.FC<ChecksheetFormProps> = ({ jobStageId, stageCode, isOpen, onClose, onSuccess, workers = [] }) => {
    console.log("ChecksheetForm Workers:", workers);
    const [loading, setLoading] = useState(true);
    const [template, setTemplate] = useState<any>(null);
    const [entry, setEntry] = useState<ChecklistRuntime | null>(null);
    const [formData, setFormData] = useState<Record<string, any>>({});
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [uploadingField, setUploadingField] = useState<string | null>(null);

    const handleImageUpload = async (fieldKey: string, file: File) => {
        if (!file) return;
        setUploadingField(fieldKey);
        try {
            const photo = await uploadJobStagePhoto(jobStageId, file, fieldKey, 'CHECKLIST');
            handleFieldChange(fieldKey, photo.file_url);
        } catch (e) {
            console.error("Upload failed", e);
            // alert("Upload failed");
        } finally {
            setUploadingField(null);
        }
    };

    useEffect(() => {
        if (isOpen && jobStageId) {
            loadData();
        }
    }, [isOpen, jobStageId]);

    const loadData = async () => {
        setLoading(true);
        setError(null);
        try {
            const entryData = await getJobStageChecklist(jobStageId);
            setEntry(entryData);

            if (entryData.template_key) {
                const templateData = await getChecklistTemplate(entryData.template_key);
                setTemplate(templateData);
            } else {
                setError("No template key found in checklist entry.");
            }

            if (entryData.snapshot_json) {
                const parsed = typeof entryData.snapshot_json === 'string'
                    ? JSON.parse(entryData.snapshot_json)
                    : entryData.snapshot_json;
                setFormData(parsed || {});
            }

        } catch (err: any) {
            console.error("Failed to load checksheet", err);
            setError(err.message || "Failed to load checksheet");
        } finally {
            setLoading(false);
        }
    };

    const handleFieldChange = (key: string, value: any) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    const handleSubmit = async (isDraft: boolean) => {
        setSaving(true);
        setError(null);
        try {
            if (isDraft) {
                await saveJobStageChecklist(jobStageId, formData);
            } else {
                await submitJobStageChecklist(jobStageId, formData);
            }
            onSuccess();
            onClose();
        } catch (err: any) {
            console.error("Failed to save/submit", err);
            if (err.response?.data?.errors) {
                setError("Validation Failed: " + err.response.data.errors.join(", "));
            } else {
                setError(err.message || "Failed to save operation");
            }
        } finally {
            setSaving(false);
        }
    };

    // --- Helpers ---
    const isFieldInScope = (fieldKey: string) => {
        if (!entry?.scope?.is_shared) return true;
        if (entry.scope.prefix && Array.isArray(entry.scope.prefix)) {
            return entry.scope.prefix.some(p => fieldKey.startsWith(p));
        }
        return true;
    };

    const isScopeSubmitted = () => {
        if (!entry?.scope?.is_shared) return false;
        if (formData?._scope_progress && stageCode) {
            return formData._scope_progress[stageCode] === 'SUBMITTED';
        }
        return false;
    };
    const scopeSubmitted = isScopeSubmitted();

    const canEdit = entry?.scope?.is_shared
        ? true
        : entry?.status !== 'VERIFIED';

    const outOfScope = React.useMemo(() => {
        if (!template || !formData) return false;
        let isOut = false;
        template.sections?.forEach((section: any) => {
            section.fields?.forEach((field: any) => {
                if (['DROPDOWN', 'RANGE_DROPDOWN'].includes(field.field_type)) {
                    const options = field.options_json ? JSON.parse(field.options_json) : [];
                    const val = formData[field.field_key];
                    if (val && !options.includes(val)) {
                        if (options.includes("Other") || options.includes("other")) {
                            isOut = true;
                        }
                    }
                    if (val === 'Other' || val === 'other') {
                        isOut = true;
                    }
                }
            });
        });
        return isOut;
    }, [template, formData]);

    if (!isOpen) return null;

    return createPortal(
        // 1. BACKDROP: Darker and blurred to focus attention
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-0 sm:p-2 animate-in fade-in duration-200">

            {/* MODAL CONTAINER: Tablet-like size (max-w-5xl / 90vh) */}
            <div className="w-full max-w-5xl h-[90vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden border border-white/20 ring-1 ring-emerald-500/20 relative bg-white">

                {/* --- HEADER (Fixed Top) --- */}
                <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-white z-20 shrink-0">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            <span className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
                                <Maximize2 size={20} />
                            </span>
                            {template?.name || "Checksheet"}
                        </h2>
                        <div className="flex items-center gap-3 mt-1 pl-1">
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                Status:
                                <span className={`font-bold px-2 py-0.5 rounded text-xs border ${entry?.status === 'SUBMITTED'
                                    ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                                    : 'bg-blue-100 text-blue-700 border-blue-200'
                                    }`}>
                                    {entry?.status || "LOADING"}
                                </span>
                            </div>

                            {scopeSubmitted && (
                                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-bold rounded border border-emerald-200 flex items-center gap-1">
                                    <CheckCircle2 size={12} /> COMPLETED
                                </span>
                            )}

                            {outOfScope && (
                                <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-bold rounded border border-amber-200 flex items-center gap-1 animate-in zoom-in-50">
                                    <AlertCircle size={12} /> (Out of Scope)
                                </span>
                            )}
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-red-500">
                        <X size={28} />
                    </button>
                </div>

                {/* --- CONTENT (Scrollable Middle) --- */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-slate-50/50">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-full opacity-60">
                            <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
                            <p className="text-slate-500 font-medium animate-pulse">Retrieving Checksheet...</p>
                        </div>
                    ) : (error && !template) ? (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-4">
                            <AlertCircle className="text-red-500 flex-shrink-0 mt-1" size={24} />
                            <div>
                                <h3 className="font-bold text-red-700">Unable to load checksheet</h3>
                                <p className="text-red-600 mt-1">{error}</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            {error && (
                                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 mb-6 animate-in fade-in slide-in-from-top-2">
                                    <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
                                    <div>
                                        <h3 className="font-bold text-red-700 text-sm">Action Failed</h3>
                                        <p className="text-red-600 text-sm mt-0.5">{error}</p>
                                    </div>
                                </div>
                            )}
                            {template?.sections?.map((section: any, sectionIndex: number) => (
                                <div key={sectionIndex} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                                    <div className="bg-slate-50 px-6 py-4 border-b border-slate-100">
                                        <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                                            <div className="w-1 h-6 bg-emerald-500 rounded-full"></div>
                                            {section.title}
                                        </h3>
                                    </div>

                                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
                                        {section.fields?.map((field: any) => {
                                            const isInScope = isFieldInScope(field.field_key);
                                            const disabled = !canEdit || !isInScope;
                                            const isGrid = field.field_type === 'GRID';
                                            const isMultiline = field.field_type === 'MULTILINE';

                                            // Layout Logic
                                            let colSpan = "lg:col-span-6"; // Default half width
                                            if (isGrid) colSpan = "lg:col-span-12"; // Grids full width
                                            if (isMultiline) colSpan = "lg:col-span-12"; // Textarea full width

                                            return (
                                                <div
                                                    key={field.field_key}
                                                    className={`${!isInScope ? 'opacity-50 grayscale' : ''} ${colSpan}`}
                                                >
                                                    <label className="block text-sm font-bold text-slate-700 mb-2">
                                                        {field.label}
                                                        {field.is_required && <span className="text-red-500 ml-1">*</span>}
                                                    </label>

                                                    {field.field_type === 'TEXT' && (() => {
                                                        const labelLower = field.label.toLowerCase().trim();
                                                        // Broad match for any worker-related field
                                                        const isWorkerField = labelLower === 'welder' ||
                                                            labelLower === 'worker' ||
                                                            labelLower === 'operator' ||
                                                            labelLower.includes('welder') ||
                                                            labelLower.includes('worker') ||
                                                            labelLower.includes('operator') ||
                                                            labelLower.includes('assignee');

                                                        if (isWorkerField) {
                                                            console.log(`Matched worker field: "${field.label}" (Workers count: ${workers.length})`);

                                                            const workerOptions = workers.map(w => w.name);
                                                            const currentValue = formData[field.field_key] || '';

                                                            // Logic to identify if we are in "Other" mode
                                                            // 1. Value is exactly "Other" (just selected)
                                                            // 2. Value is something not in the list (manual entry active)
                                                            const isManagedWorker = workers.some(w => w.name === currentValue);
                                                            const isOtherMode = currentValue === "Other" || (currentValue && !isManagedWorker);
                                                            const dropdownValue = isManagedWorker ? currentValue : (isOtherMode ? "Other" : "");

                                                            return (
                                                                <div className="space-y-2 group/worker">
                                                                    <div className="relative z-10">
                                                                        <select
                                                                            className="w-full px-4 py-3 rounded-lg border-2 border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all disabled:bg-slate-100 bg-white shadow-sm font-bold text-slate-800"
                                                                            value={dropdownValue}
                                                                            onChange={(e) => {
                                                                                const val = e.target.value;
                                                                                handleFieldChange(field.field_key, val);
                                                                            }}
                                                                            disabled={disabled}
                                                                        >
                                                                            <option value="">-- Select {field.label} --</option>
                                                                            {workerOptions.map((name: string) => (
                                                                                <option key={name} value={name}>{name}</option>
                                                                            ))}
                                                                            <option value="Other">Other (Enter Name Below)</option>
                                                                        </select>
                                                                        <div className="absolute right-4 top-4 pointer-events-none text-slate-400">
                                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                                                        </div>
                                                                    </div>

                                                                    {isOtherMode && (
                                                                        <div className="animate-in slide-in-from-top-2 duration-200">
                                                                            <div className="flex items-center gap-2 mb-1 pl-1">
                                                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                                                                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Manual Entry Mode</span>
                                                                            </div>
                                                                            <input
                                                                                type="text"
                                                                                placeholder="Type worker name here..."
                                                                                className="w-full px-4 py-3 rounded-lg border-2 border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all bg-emerald-50/50 font-bold text-slate-800 shadow-inner"
                                                                                value={currentValue === "Other" ? "" : currentValue}
                                                                                onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
                                                                                disabled={disabled}
                                                                                autoFocus={currentValue === "Other"}
                                                                            />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        }

                                                        return (
                                                            <input
                                                                type="text"
                                                                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all disabled:bg-slate-50 bg-white shadow-sm"
                                                                value={formData[field.field_key] || ''}
                                                                onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
                                                                disabled={disabled}
                                                            />
                                                        );
                                                    })()}

                                                    {field.field_type === 'NUMBER' && (
                                                        <input
                                                            type="number"
                                                            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all disabled:bg-slate-50 font-mono bg-white shadow-sm"
                                                            value={formData[field.field_key] || ''}
                                                            onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
                                                            disabled={disabled}
                                                        />
                                                    )}

                                                    {field.field_type === 'DATE' && (
                                                        <input
                                                            type="date"
                                                            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all disabled:bg-slate-50 font-mono bg-white shadow-sm"
                                                            value={formData[field.field_key] || ''}
                                                            onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
                                                            disabled={disabled}
                                                        />
                                                    )}

                                                    {field.field_type === 'BOOLEAN' && (
                                                        <div className="flex gap-4 pt-1">
                                                            {['Yes', 'No'].map((opt) => {
                                                                const isTrue = opt === 'Yes';
                                                                const isSelected = formData[field.field_key] === isTrue;
                                                                return (
                                                                    <label key={opt} className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border cursor-pointer transition-all ${isSelected
                                                                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm ring-1 ring-emerald-500'
                                                                        : 'border-slate-300 hover:border-emerald-300 bg-white'
                                                                        } ${disabled ? 'opacity-70 pointer-events-none' : ''}`}>
                                                                        <input
                                                                            type="radio"
                                                                            name={field.field_key}
                                                                            checked={isSelected}
                                                                            onChange={() => handleFieldChange(field.field_key, isTrue)}
                                                                            disabled={disabled}
                                                                            className="hidden"
                                                                        />
                                                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-emerald-500' : 'border-slate-300'}`}>
                                                                            {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>}
                                                                        </div>
                                                                        <span className="font-bold">{opt}</span>
                                                                    </label>
                                                                )
                                                            })}
                                                        </div>
                                                    )}

                                                    {field.field_type === 'GRID' && (
                                                        <div className="border border-slate-200 rounded-lg overflow-hidden shadow-sm bg-white">
                                                            <ChecksheetGrid
                                                                fieldKey={field.field_key}
                                                                schemaJson={field.options_json}
                                                                value={formData[field.field_key]}
                                                                onChange={(val) => handleFieldChange(field.field_key, val)}
                                                                disabled={disabled}
                                                            />
                                                        </div>
                                                    )}

                                                    {field.field_type === 'DROPDOWN' && (() => {
                                                        const options = field.options_json ? JSON.parse(field.options_json) : [];
                                                        const currentValue = formData[field.field_key] || '';
                                                        const isCustom = currentValue && !options.includes(currentValue);
                                                        const hasOther = options.includes("Other") || options.includes("other");
                                                        const dropdownValue = isCustom ? (options.includes("Other") ? "Other" : (options.includes("other") ? "other" : currentValue)) : currentValue;

                                                        return (
                                                            <div className="space-y-2">
                                                                <div className="relative">
                                                                    <select
                                                                        className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all disabled:bg-slate-50 appearance-none bg-white shadow-sm"
                                                                        value={dropdownValue}
                                                                        onChange={(e) => {
                                                                            const val = e.target.value;
                                                                            // If "Other" selected, prepare for text input (don't clear value yet unless logic requires)
                                                                            // If regular option, set it.
                                                                            if (val === 'Other' || val === 'other') {
                                                                                // Keep current value if it was already custom, or set to "Other" to show input
                                                                                if (!isCustom) handleFieldChange(field.field_key, "Other");
                                                                            } else {
                                                                                handleFieldChange(field.field_key, val);
                                                                            }
                                                                        }}
                                                                        disabled={disabled}
                                                                    >
                                                                        <option value="">Select an option</option>
                                                                        {options.map((opt: string) => (
                                                                            <option key={opt} value={opt}>{opt}</option>
                                                                        ))}
                                                                    </select>
                                                                    <div className="absolute right-4 top-4 pointer-events-none text-slate-400">
                                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                                                    </div>
                                                                </div>

                                                                {/* Custom Input for "Other" */}
                                                                {((dropdownValue === 'Other' || dropdownValue === 'other') || isCustom) && (
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Please specify..."
                                                                        className="w-full px-4 py-3 rounded-lg border border-emerald-300 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all bg-emerald-50/30 animate-in fade-in slide-in-from-top-1"
                                                                        value={currentValue === 'Other' || currentValue === 'other' ? '' : currentValue}
                                                                        onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
                                                                        disabled={disabled}
                                                                        autoFocus={!isCustom} // Autofocus when switching to Other
                                                                    />
                                                                )}
                                                            </div>
                                                        );
                                                    })()}

                                                    {field.field_type === 'MULTILINE' && (
                                                        <textarea
                                                            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all min-h-[120px] disabled:bg-slate-50 bg-white shadow-sm"
                                                            value={formData[field.field_key] || ''}
                                                            onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
                                                            disabled={disabled}
                                                        />
                                                    )}

                                                    {field.field_type === 'RANGE_DROPDOWN' && (() => {
                                                        const options = field.options_json ? JSON.parse(field.options_json) : [];
                                                        const currentValue = formData[field.field_key] || '';
                                                        const isCustom = currentValue && !options.includes(currentValue);
                                                        const hasOther = options.includes("Other") || options.includes("other");
                                                        const dropdownValue = isCustom ? (options.includes("Other") ? "Other" : (options.includes("other") ? "other" : currentValue)) : currentValue;

                                                        return (
                                                            <div className="space-y-2">
                                                                <div className="relative">
                                                                    <select
                                                                        className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all disabled:bg-slate-50 appearance-none bg-white shadow-sm font-mono"
                                                                        value={dropdownValue}
                                                                        onChange={(e) => {
                                                                            const val = e.target.value;
                                                                            if (val === 'Other' || val === 'other') {
                                                                                if (!isCustom) handleFieldChange(field.field_key, "Other");
                                                                            } else {
                                                                                handleFieldChange(field.field_key, val);
                                                                            }
                                                                        }}
                                                                        disabled={disabled}
                                                                    >
                                                                        <option value="">Select Value</option>
                                                                        {options.map((opt: string) => (
                                                                            <option key={opt} value={opt}>{opt}</option>
                                                                        ))}
                                                                    </select>
                                                                    <div className="absolute right-4 top-4 pointer-events-none text-slate-400">
                                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                                                    </div>
                                                                </div>

                                                                {((dropdownValue === 'Other' || dropdownValue === 'other') || isCustom) && (
                                                                    <div className="animate-in slide-in-from-top-2 duration-200">
                                                                        <div className="flex items-center gap-2 mb-1 pl-1">
                                                                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></div>
                                                                            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Manual Range Entry</span>
                                                                        </div>
                                                                        <input
                                                                            type="text"
                                                                            placeholder="Specify value..."
                                                                            className="w-full px-4 py-3 rounded-lg border border-amber-300 focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all bg-amber-50/30 font-mono shadow-inner"
                                                                            value={currentValue === 'Other' || currentValue === 'other' ? '' : currentValue}
                                                                            onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
                                                                            disabled={disabled}
                                                                            autoFocus={!isCustom}
                                                                        />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })()}

                                                    {field.field_type === 'IMAGE' && (
                                                        <div className="space-y-2">
                                                            {formData[field.field_key] ? (
                                                                <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-slate-200 bg-slate-50 group">
                                                                    <img
                                                                        src={formData[field.field_key]}
                                                                        alt="Evidence"
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                                                        <a
                                                                            href={formData[field.field_key]}
                                                                            target="_blank"
                                                                            rel="noreferrer"
                                                                            className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-sm"
                                                                        >
                                                                            <Maximize2 size={20} />
                                                                        </a>
                                                                        <button
                                                                            onClick={() => handleFieldChange(field.field_key, "")}
                                                                            className="p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-full backdrop-blur-sm"
                                                                            disabled={disabled}
                                                                        >
                                                                            <Trash2 size={20} />
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div className="relative">
                                                                    <input
                                                                        type="file"
                                                                        accept="image/*"
                                                                        className="hidden"
                                                                        id={`file-${field.field_key}`}
                                                                        onChange={(e) => {
                                                                            if (e.target.files?.[0]) {
                                                                                handleImageUpload(field.field_key, e.target.files[0]);
                                                                            }
                                                                        }}
                                                                        disabled={disabled || uploadingField === field.field_key}
                                                                    />
                                                                    <label
                                                                        htmlFor={`file-${field.field_key}`}
                                                                        className={`flex items-center justify-center gap-2 w-full p-4 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/50 transition-colors ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
                                                                    >
                                                                        {uploadingField === field.field_key ? (
                                                                            <span className="text-emerald-600 font-medium animate-pulse">Uploading...</span>
                                                                        ) : (
                                                                            <>
                                                                                <div className="p-2 bg-slate-100 rounded-full text-slate-500">
                                                                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                                                                </div>
                                                                                <span className="text-slate-600 font-medium">Click to upload photo</span>
                                                                            </>
                                                                        )}
                                                                    </label>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                            {/* Extra space at bottom */}
                            <div className="h-20"></div>
                        </>
                    )}
                </div>

                {/* --- FOOTER (Fixed Bottom) --- */}
                <div className="px-8 py-5 border-t border-slate-200 bg-white flex justify-between items-center z-50 shrink-0 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.1)] mb-safe">
                    <span className="text-sm text-slate-500 font-medium hidden sm:block bg-slate-100 px-3 py-1 rounded-lg">
                        {saving ? "Processing..." : "Changes save locally"}
                    </span>
                    <div className="flex gap-4 ml-auto w-full sm:w-auto">
                        <button
                            onClick={onClose}
                            className="flex-1 sm:flex-none px-6 py-4 rounded-xl font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-800 transition-colors border border-transparent hover:border-slate-200"
                            disabled={saving || uploadingField !== null}
                        >
                            Cancel
                        </button>
                        {canEdit && (
                            <>
                                <button
                                    onClick={() => handleSubmit(true)}
                                    className="flex-1 sm:flex-none px-6 py-4 rounded-xl font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all flex items-center justify-center gap-2"
                                    disabled={saving || uploadingField !== null}
                                >
                                    <Save size={20} />
                                    Save Draft
                                </button>
                                <button
                                    onClick={() => handleSubmit(false)}
                                    className="flex-[2] sm:flex-none px-10 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 shadow-lg shadow-emerald-500/20 transform active:scale-95 transition-all flex items-center justify-center gap-2 text-lg"
                                    disabled={saving || uploadingField !== null}
                                >
                                    <Send size={20} />
                                    {saving ? "Submitting..." : (scopeSubmitted || entry?.status === 'SUBMITTED' ? "Update Entry" : "Submit Entry")}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default ChecksheetForm;