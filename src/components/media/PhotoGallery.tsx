import React from 'react';
import { JobStagePhoto } from '@/types/media';
import { GlassCard } from '@/components/ui/GlassCard';
import { Camera } from 'lucide-react';

interface PhotoGalleryProps {
    photos: JobStagePhoto[];
}

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({ photos }) => {
    if (photos.length === 0) {
        return (
            <div className="text-center py-12 text-neutral-mid/70 border-2 border-dashed border-white/40 rounded-2xl bg-white/20">
                <div className="w-12 h-12 rounded-full bg-white/40 flex items-center justify-center mx-auto mb-3 text-neutral-mid">
                    <Camera size={24} />
                </div>
                <p className="font-medium">No photos uploaded yet.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {photos.map((photo) => (
                <GlassCard key={photo.id} className="p-0 overflow-hidden group border-white/60 hover:shadow-xl hover:shadow-sage-deep/10 transition-all duration-300">
                    <div className="aspect-square bg-neutral-100 relative overflow-hidden">
                        <img
                            src={photo.file_url || photo.file_path}
                            alt={photo.caption || 'Stage Photo'}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>
                    <div className="p-3 bg-white/40 backdrop-blur-md">
                        <p className="font-bold text-sage-dark truncate text-sm mb-1">{photo.caption || photo.file_name}</p>
                        <div className="flex justify-between items-end text-[10px] font-medium text-neutral-mid uppercase tracking-wide">
                            <span>{new Date(photo.created_at).toLocaleDateString()}</span>
                            <span className="bg-white/50 px-1.5 py-0.5 rounded text-sage-dark border border-white/50">
                                {photo.uploaded_by_name}
                            </span>
                        </div>
                    </div>
                </GlassCard>
            ))}
        </div>
    );
};
