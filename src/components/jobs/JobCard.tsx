import React from 'react';
import { useNavigate } from 'react-router-dom';
import { JobSummary } from '@/types/jobs';
import JobStatusBadge from './JobStatusBadge';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';

interface JobCardProps {
    job: JobSummary;
    onClick?: () => void;
}

const JobCard: React.FC<JobCardProps> = ({ job, onClick }) => {
    const navigate = useNavigate();

    const handleClick = () => {
        if (onClick) {
            onClick();
        } else {
            navigate(`/operator/jobs/${job.id}`);
        }
    };

    return (
        <GlassCard onClick={handleClick} className="h-full p-5 hover:border-mint-soft/50">
            <div className="flex justify-between items-start mb-3">
                <div>
                    <h3 className="text-xl font-bold text-neutral-dark">{job.job_number}</h3>
                    <p className="text-sm text-neutral-mid mt-1">
                        {job.job_model_name || job.work_area_name}
                    </p>
                </div>
                <JobStatusBadge status={job.status} />
            </div>

            <div className="flex items-center gap-2 text-xs text-neutral-mid/80 mb-4">
                <span className="bg-white/30 px-2 py-1 rounded-md border border-white/20">
                    {job.work_line_name || 'No Line'}
                </span>
                <span className="bg-white/30 px-2 py-1 rounded-md border border-white/20">
                    Qty: 1
                </span>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-sage-warm/10">
                <div className="text-sm text-neutral-dark">
                    <span className="text-neutral-mid mr-2">Stage:</span>
                    <span className="font-medium bg-sage-deep/10 px-2 py-0.5 rounded text-sage-dark">
                        {job.current_stage_name || 'Not Started'}
                    </span>
                </div>

                {job.has_issues && (
                    <Badge variant="error" className="shadow-sm">Issues</Badge>
                )}
            </div>
        </GlassCard>
    );
};

export default JobCard;
