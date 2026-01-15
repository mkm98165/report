import React from 'react';
import { Badge } from '@/components/ui/Badge';

interface JobStatusBadgeProps {
    status: string;
    className?: string;
}

const JobStatusBadge: React.FC<JobStatusBadgeProps> = ({ status, className }) => {
    const getVariant = (status: string) => {
        switch (status?.toUpperCase()) {
            case 'IN_PROGRESS':
                return 'info';
            case 'COMPLETED':
            case 'OK':
                return 'success';
            case 'NOK':
            case 'ISSUES':
                return 'error';
            case 'PENDING':
                return 'neutral';
            default:
                return 'neutral';
        }
    };

    return (
        <Badge variant={getVariant(status)} className={className}>
            {status?.replace('_', ' ')}
        </Badge>
    );
};

export default JobStatusBadge;
