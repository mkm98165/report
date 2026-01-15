import React, { useState, useRef } from 'react';
import { uploadJobStagePhoto } from '@/features/operator/api';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { Upload, Camera } from 'lucide-react';
import { JobStagePhoto } from '@/types/media';

interface PhotoUploadProps {
    jobStageId: number;
    onUploadSuccess: (photo: JobStagePhoto) => void;
}

export const PhotoUpload: React.FC<PhotoUploadProps & { compact?: boolean }> = ({ jobStageId, onUploadSuccess, compact = false }) => {
    const [uploading, setUploading] = useState(false);
    const [caption, setCaption] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const photo = await uploadJobStagePhoto(jobStageId, file, caption);
            setCaption('');
            if (fileInputRef.current) fileInputRef.current.value = '';
            onUploadSuccess(photo);
        } catch (error) {
            console.error("Upload failed", error);
            alert("Failed to upload photo.");
        } finally {
            setUploading(false);
        }
    };

    if (compact) {
        return (
            <div>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                    id="photo-upload-compact"
                    disabled={uploading}
                    capture="environment"
                />
                <label htmlFor="photo-upload-compact" className="block w-full h-full">
                    <div className={`w-20 h-20 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 text-slate-400 hover:text-emerald-600 transition-colors ${uploading ? 'opacity-50' : ''}`}>
                        {uploading ? <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Camera size={24} />}
                        <span className="text-[10px] font-bold uppercase mt-1">Add</span>
                    </div>
                </label>
            </div>
        );
    }

    return (
        <GlassCard className="border-dashed border-2 border-sage-warm/50 bg-white/30 p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-sage-warm/20 flex items-center justify-center text-sage-dark">
                    <Camera size={16} />
                </div>
                <h4 className="font-bold text-sage-dark">Upload New Photo</h4>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-1 w-full">
                    <label className="block text-xs font-bold text-neutral-mid mb-1.5 uppercase tracking-wide">Caption (Optional)</label>
                    <input
                        type="text"
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        placeholder="e.g. Weld joint #3"
                        className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-2.5 text-sm text-neutral-dark focus:ring-2 focus:ring-sage-warm/50 outline-none transition-all placeholder-neutral-mid/50"
                        disabled={uploading}
                    />
                </div>
                <div className="w-full md:w-auto">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden"
                        id="photo-upload-input"
                        disabled={uploading}
                        capture="environment"
                    />
                    <label htmlFor="photo-upload-input" className="block w-full">
                        <span className="w-full block">
                            <GlassButton
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploading}
                                className={`w-full justify-center ${uploading ? 'opacity-70 cursor-not-allowed' : 'bg-sage-deep text-white hover:bg-sage-dark'}`}
                            >
                                <Upload size={18} className="mr-2" />
                                {uploading ? 'Uploading...' : 'Select & Upload'}
                            </GlassButton>
                        </span>
                    </label>
                </div>
            </div>
        </GlassCard>
    );
};
