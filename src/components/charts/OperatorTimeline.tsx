import React from 'react';

interface TimelineJob {
    job_number: string;
    status: string;
    start_time: string;
    end_time: string | null;
}

interface OperatorTimelineData {
    operator_name: string;
    jobs: TimelineJob[];
}

interface OperatorTimelineProps {
    data: OperatorTimelineData[];
    height?: number;
}

export const OperatorTimeline: React.FC<OperatorTimelineProps> = ({ data, height = 300 }) => {
    // Helper to get color based on status
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'COMPLETED': return 'bg-green-500';
            case 'IN_PROGRESS': return 'bg-blue-500';
            case 'PENDING': return 'bg-yellow-500';
            case 'ISSUE': return 'bg-red-500';
            default: return 'bg-gray-400';
        }
    };

    return (
        <div className="overflow-auto" style={{ height }}>
            <div className="min-w-[800px] space-y-4 p-2">
                {data.map((op, index) => (
                    <div key={index} className="flex items-center gap-4">
                        {/* Operator Name */}
                        <div className="w-32 flex-shrink-0">
                            <div className="font-bold text-neutral-dark text-sm truncate" title={op.operator_name}>
                                {op.operator_name}
                            </div>
                        </div>

                        {/* Timeline Track */}
                        <div className="flex-1 bg-white/30 rounded-full h-10 relative overflow-hidden flex items-center px-2 gap-1 border border-white/40 shadow-inner">
                            {op.jobs.length === 0 ? (
                                <span className="text-xs text-neutral-mid italic ml-2">No active jobs</span>
                            ) : (
                                op.jobs.map((job, jIndex) => (
                                    <div
                                        key={jIndex}
                                        className={`h-6 rounded px-3 flex items-center justify-center text-xs font-bold text-white shadow-sm transition-all hover:scale-105 cursor-pointer ${getStatusColor(job.status)}`}
                                        title={`Job: ${job.job_number} (${job.status})`}
                                        style={{ minWidth: '80px' }}
                                    >
                                        {job.job_number}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
