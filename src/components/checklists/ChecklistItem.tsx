import React, { useState, useRef } from 'react';
import { Check, X, Upload, Image as ImageIcon, Trash2, ChevronDown, AlertCircle, Maximize2 } from 'lucide-react';
// Assuming these types exist in your project
import { ChecklistItemDefinition, ChecklistItemValue, ChecklistItemPhoto } from '@/types/checklist';

interface ChecklistItemProps {
    definition: ChecklistItemDefinition;
    value: ChecklistItemValue | null;
    onChange: (newValue: Partial<ChecklistItemValue>) => void;
    disabled?: boolean;
    jobStageId?: number;
    onPhotoUploaded?: (photo: ChecklistItemPhoto) => void;
    onPhotoDeleted?: (photoId: number) => void;
}

export const ChecklistItem: React.FC<ChecklistItemProps> = ({
    definition,
    value,
    onChange,
    disabled,
    jobStageId,
    onPhotoUploaded,
    onPhotoDeleted
}) => {
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleChange = (updates: Partial<ChecklistItemValue>) => {
        onChange({
            item_definition_id: definition.id,
            ...value,
            ...updates
        });
    };

    const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !jobStageId || !value?.id) return;

        setUploadingPhoto(true);
        try {
            // Mock import - replace with your real API import
            const { uploadChecklistItemPhoto } = await import('@/features/operator/api');
            const photoResponse = await uploadChecklistItemPhoto(jobStageId, value.id, file);

            const photo: ChecklistItemPhoto = {
                id: photoResponse.id,
                file_url: photoResponse.file_url || '',
                caption: photoResponse.caption,
                uploaded_by: photoResponse.uploaded_by_name,
                uploaded_at: photoResponse.created_at
            };

            if (onPhotoUploaded) onPhotoUploaded(photo);
            const updatedPhotos = [...(value.photos || []), photo];
            handleChange({ photos: updatedPhotos });
        } catch (error) {
            console.error('Failed to upload photo:', error);
        } finally {
            setUploadingPhoto(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleDeletePhoto = async (photoId: number) => {
        if (!window.confirm('Delete this photo?')) return;
        try {
            const updatedPhotos = (value?.photos || []).filter(p => p.id !== photoId);
            handleChange({ photos: updatedPhotos });
            if (onPhotoDeleted) onPhotoDeleted(photoId);
        } catch (error) {
            console.error('Failed to delete photo:', error);
        }
    };

    // --- Modern Light Theme Classes ---

    // The main card container: Frosted white glass
    const containerClasses = `
        relative p-6 rounded-3xl transition-all duration-300 border
        ${isFocused
            ? 'bg-white/80 border-purple-400 shadow-[0_8px_30px_rgb(168,85,247,0.15)] ring-1 ring-purple-100'
            : 'bg-white/60 border-white/60 hover:bg-white/80 shadow-lg shadow-purple-900/5 hover:shadow-purple-900/10'
        } backdrop-blur-xl group
    `;

    // Input fields: Clean white with soft purple focus
    const inputBaseClasses = `
        w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3
        text-slate-700 placeholder-slate-400 outline-none transition-all duration-200
        focus:bg-white focus:border-purple-400 focus:ring-4 focus:ring-purple-100
        hover:bg-white hover:border-purple-200
        disabled:bg-slate-50 disabled:text-slate-400
    `;

    return (
        <div
            className={containerClasses}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
        >
            {/* Header Section */}
            <div className="flex justify-between items-start mb-5">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <label className="text-lg font-bold text-slate-800 tracking-tight">
                            {definition.label}
                        </label>
                        {definition.is_mandatory && (
                            <span className="flex h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]" title="Mandatory" />
                        )}
                    </div>
                    {definition.description && (
                        <p className="text-sm text-slate-500 font-medium leading-relaxed">{definition.description}</p>
                    )}
                </div>

                {definition.section && (
                    <span className="text-[10px] font-extrabold text-purple-600 bg-purple-50 px-3 py-1.5 rounded-lg border border-purple-100 uppercase tracking-widest shadow-sm">
                        {definition.section}
                    </span>
                )}
            </div>

            {/* Input Area */}
            <div className="space-y-5">

                {/* BOOLEAN INPUT (Pass/Fail Cards) */}
                {definition.field_type === 'BOOLEAN' && (
                    <div className="flex gap-4">
                        {/* PASS Button */}
                        <label className={`
                            flex-1 relative cursor-pointer group/btn overflow-hidden rounded-2xl border-2 transition-all duration-200 ease-out
                            ${value?.value_boolean === true
                                ? 'border-emerald-400 bg-emerald-50 shadow-md shadow-emerald-100'
                                : 'border-slate-100 bg-white/40 hover:border-emerald-200 hover:bg-emerald-50/50'}
                        `}>
                            <input
                                type="radio"
                                name={`item-${definition.id}`}
                                checked={value?.value_boolean === true}
                                onChange={() => handleChange({ value_boolean: true })}
                                disabled={disabled}
                                className="hidden"
                            />
                            <div className="p-4 flex flex-col items-center justify-center gap-2">
                                <div className={`
                                    w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300
                                    ${value?.value_boolean === true ? 'bg-emerald-500 text-white scale-110 shadow-lg shadow-emerald-300' : 'bg-slate-100 text-slate-300'}
                                `}>
                                    <Check size={16} strokeWidth={4} />
                                </div>
                                <span className={`text-xs font-black tracking-widest ${value?.value_boolean === true ? 'text-emerald-600' : 'text-slate-400'}`}>OK</span>
                            </div>
                        </label>

                        {/* FAIL Button */}
                        <label className={`
                            flex-1 relative cursor-pointer group/btn overflow-hidden rounded-2xl border-2 transition-all duration-200 ease-out
                            ${value?.value_boolean === false
                                ? 'border-rose-400 bg-rose-50 shadow-md shadow-rose-100'
                                : 'border-slate-100 bg-white/40 hover:border-rose-200 hover:bg-rose-50/50'}
                        `}>
                            <input
                                type="radio"
                                name={`item-${definition.id}`}
                                checked={value?.value_boolean === false}
                                onChange={() => handleChange({ value_boolean: false })}
                                disabled={disabled}
                                className="hidden"
                            />
                            <div className="p-4 flex flex-col items-center justify-center gap-2">
                                <div className={`
                                    w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300
                                    ${value?.value_boolean === false ? 'bg-rose-500 text-white scale-110 shadow-lg shadow-rose-300' : 'bg-slate-100 text-slate-300'}
                                `}>
                                    <X size={16} strokeWidth={4} />
                                </div>
                                <span className={`text-xs font-black tracking-widest ${value?.value_boolean === false ? 'text-rose-600' : 'text-slate-400'}`}>NOT OK</span>
                            </div>
                        </label>
                    </div>
                )}

                {/* NUMERIC INPUT */}
                {definition.field_type === 'NUMERIC' && (
                    <div className="flex items-center gap-4">
                        <div className="relative group/input w-full max-w-[180px]">
                            <input
                                type="number"
                                value={value?.value_numeric ?? ''}
                                onChange={(e) => handleChange({ value_numeric: parseFloat(e.target.value) })}
                                disabled={disabled}
                                min={definition.min_value}
                                max={definition.max_value}
                                className={`${inputBaseClasses} text-xl font-bold text-slate-800 tracking-tight pl-4 pr-12`}
                                placeholder="0"
                            />
                            {definition.unit && (
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm pointer-events-none">
                                    {definition.unit}
                                </span>
                            )}
                        </div>

                        {(definition.min_value !== undefined || definition.max_value !== undefined) && (
                            <div className="text-xs font-medium text-slate-400 bg-slate-100/50 px-3 py-2 rounded-lg border border-slate-100">
                                Range: <span className="text-slate-600">{definition.min_value ?? '∞'}</span> to <span className="text-slate-600">{definition.max_value ?? '∞'}</span>
                            </div>
                        )}
                    </div>
                )}

                {/* TEXT INPUT */}
                {definition.field_type === 'TEXT' && (
                    <input
                        type="text"
                        value={value?.value_text ?? ''}
                        onChange={(e) => handleChange({ value_text: e.target.value })}
                        disabled={disabled}
                        className={inputBaseClasses}
                        placeholder="Enter details here..."
                    />
                )}

                {/* CHOICE (SELECT) INPUT */}
                {definition.field_type === 'CHOICE' && (
                    <div className="relative">
                        <select
                            value={value?.value_text ?? ''}
                            onChange={(e) => handleChange({ value_text: e.target.value })}
                            disabled={disabled}
                            className={`${inputBaseClasses} appearance-none cursor-pointer font-medium text-slate-700`}
                        >
                            <option value="" disabled>Select an option...</option>
                            {definition.allowed_values?.split(',').map(opt => (
                                <option key={opt} value={opt.trim()}>{opt.trim()}</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-purple-400 pointer-events-none" size={18} />
                    </div>
                )}

                {/* GRID INPUT */}
                {definition.field_type === 'GRID' && definition.grid_schema_json && (
                    <div className="rounded-2xl border border-slate-200 bg-white/50 overflow-hidden shadow-sm">
                        <div className="overflow-x-auto">
                            {(() => {
                                let schema: { rows: string[]; cols: string[] } = { rows: [], cols: [] };
                                try { schema = JSON.parse(definition.grid_schema_json); } catch (e) { return <div className="p-4 text-rose-500 text-sm flex items-center gap-2"><AlertCircle size={14} /> Invalid Grid Schema</div>; }
                                const currentData = value?.value_json ? JSON.parse(value.value_json) : {};

                                return (
                                    <table className="w-full text-sm border-collapse">
                                        <thead>
                                            <tr className="bg-purple-50/50 border-b border-purple-100">
                                                <th className="p-3 text-left"></th>
                                                {schema.cols.map((col) => (
                                                    <th key={col} className="p-3 min-w-[100px] text-purple-700 font-bold text-center text-xs uppercase tracking-wider">
                                                        {col}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {schema.rows.map((row) => (
                                                <tr key={row} className="hover:bg-purple-50/30 transition-colors">
                                                    <td className="p-3 font-semibold text-slate-600 bg-slate-50/50 border-r border-slate-100">
                                                        {row}
                                                    </td>
                                                    {schema.cols.map((col) => {
                                                        const cellValue = currentData[row]?.[col] || '';
                                                        return (
                                                            <td key={`${row}-${col}`} className="p-1">
                                                                <input
                                                                    type="text"
                                                                    value={cellValue}
                                                                    disabled={disabled}
                                                                    onChange={(e) => {
                                                                        const newData = { ...currentData };
                                                                        if (!newData[row]) newData[row] = {};
                                                                        newData[row][col] = e.target.value;
                                                                        handleChange({ value_json: JSON.stringify(newData) });
                                                                    }}
                                                                    className="w-full p-2 bg-transparent rounded text-center text-slate-700 font-medium focus:bg-white focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                                                                />
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                );
                            })()}
                        </div>
                    </div>
                )}

                {/* REMARKS FIELD (Floating Line Style) */}
                <div className="relative mt-2">
                    <input
                        type="text"
                        placeholder="Add remarks (optional)"
                        value={value?.remarks ?? ''}
                        onChange={(e) => handleChange({ remarks: e.target.value })}
                        disabled={disabled}
                        className="w-full bg-transparent border-b border-slate-200 py-2 text-sm text-slate-600 placeholder-slate-400 focus:border-purple-500 outline-none transition-colors"
                    />
                </div>

                {/* MEDIA SECTION */}
                {!disabled && jobStageId && value?.id && (
                    <div className="pt-2">
                        {/* Photo Gallery */}
                        {value.photos && value.photos.length > 0 && (
                            <div className="flex flex-wrap gap-3 mb-3">
                                {value.photos.map((photo) => (
                                    <div key={photo.id} className="relative group/photo w-20 h-20 rounded-xl overflow-hidden ring-4 ring-white shadow-md">
                                        <img
                                            src={photo.file_url}
                                            alt={photo.caption || 'Evidence'}
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover/photo:opacity-100 transition-opacity flex items-center justify-center">
                                            <button
                                                onClick={() => handleDeletePhoto(photo.id)}
                                                className="bg-white text-rose-500 p-1.5 rounded-full shadow-lg hover:bg-rose-50 hover:text-rose-600 transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Upload Trigger */}
                        <div className="flex items-center gap-2">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileSelect}
                                disabled={uploadingPhoto}
                                className="hidden"
                                id={`photo-upload-${definition.id}`}
                            />
                            <label
                                htmlFor={`photo-upload-${definition.id}`}
                                className={`
                                    inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-dashed transition-all cursor-pointer select-none
                                    ${uploadingPhoto
                                        ? 'bg-slate-50 text-slate-400 border-slate-300 cursor-wait'
                                        : 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100 hover:border-purple-300 hover:shadow-sm'}
                                `}
                            >
                                <Upload size={16} className={uploadingPhoto ? 'animate-bounce' : ''} />
                                {uploadingPhoto ? 'Uploading...' : 'Attach Photo'}
                            </label>

                            {/* Helper Text */}
                            {(!value.photos || value.photos.length === 0) && (
                                <span className="text-xs text-slate-400 font-medium">No images attached</span>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Decorative Glass Reflection (Top Right) */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/40 to-transparent rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
        </div>
    );
};