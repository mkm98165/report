import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ArrowRight, AlertTriangle } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';

interface JobCardProps {
    job: {
        id: number;
        job_number: string;
        job_model_name?: string;
        status: string;
        current_stage_name?: string;
        has_issues?: boolean;
        production_date?: string;
    };
}

const JobCard: React.FC<JobCardProps> = ({ job }) => {
    const navigate = useNavigate();

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'COMPLETED': return 'bg-green-100/50 text-green-700 border-green-200';
            case 'IN_PROGRESS': return 'bg-sky-100/50 text-sky-700 border-sky-200';
            case 'PENDING': return 'bg-mint-100/50 text-mint-700 border-mint-200';
            default: return 'bg-neutral-100/50 text-neutral-600 border-neutral-200';
        }
    };

    return (
        <GlassCard
            className="p-5 flex flex-col gap-4 hover:scale-[1.02] transition-transform duration-300 cursor-pointer group border-white/60 shadow-sm hover:shadow-md"
            onClick={() => navigate(`/operator/jobs/${job.id}`)}
        >
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-lg font-bold text-neutral-dark group-hover:text-sage-dark transition-colors">
                        {job.job_number}
                    </h3>
                    <p className="text-sm text-neutral-mid font-medium mt-0.5">
                        {job.job_model_name || 'Unknown Model'}
                    </p>
                </div>
                <div className={`px-2.5 py-1 rounded-full text-xs font-bold border backdrop-blur-md ${getStatusColor(job.status)}`}>
                    {job.status.replace('_', ' ')}
                </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-1">
                {job.current_stage_name && (
                    <div className="flex items-center gap-1.5 bg-white/40 px-2 py-1 rounded-lg border border-white/50 text-xs font-medium text-neutral-dark">
                        <div className="w-1.5 h-1.5 rounded-full bg-sage-warm animate-pulse"></div>
                        {job.current_stage_name}
                    </div>
                )}
                {job.production_date && (
                    <div className="flex items-center gap-1.5 bg-white/40 px-2 py-1 rounded-lg border border-white/50 text-xs font-medium text-neutral-mid">
                        <Calendar size={12} />
                        {new Date(job.production_date).toLocaleDateString()}
                    </div>
                )}
            </div>

            {job.has_issues && (
                <div className="flex items-center gap-2 text-amber-600 bg-amber-50/50 px-3 py-2 rounded-xl border border-amber-100/50 text-xs font-bold">
                    <AlertTriangle size={14} />
                    <span>Issues Reported</span>
                </div>
            )}

            <div className="mt-auto pt-2 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-8 h-8 rounded-full bg-sage-warm/20 flex items-center justify-center text-sage-dark">
                    <ArrowRight size={16} />
                </div>
            </div>
        </GlassCard>
    );
};

export default JobCard;
