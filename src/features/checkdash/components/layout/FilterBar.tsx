
import React, { useEffect } from 'react';
import { Calendar as CalendarIcon, Filter, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { GlassCard } from '../glass/GlassCard';
import { cn } from '@/utils/cn';
import { format, subDays } from 'date-fns';

interface FilterBarProps {
    filters: any;
    onFilterChange: (filters: any) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({ filters, onFilterChange }) => {
    const [dateFrom, setDateFrom] = React.useState<Date | undefined>(filters.date_from ? new Date(filters.date_from) : undefined);
    const [dateTo, setDateTo] = React.useState<Date | undefined>(filters.date_to ? new Date(filters.date_to) : undefined);

    useEffect(() => {
        // Sync local state if props change (optional, but good for presets)
        if (filters.date_from) setDateFrom(new Date(filters.date_from));
        if (filters.date_to) setDateTo(new Date(filters.date_to));
    }, [filters.date_from, filters.date_to]);

    const handleDateRange = (preset: 'today' | '7days' | '30days') => {
        const today = new Date();
        let start: Date;

        switch (preset) {
            case 'today': start = today; break;
            case '7days': start = subDays(today, 7); break;
            case '30days': start = subDays(today, 30); break;
            default: start = today;
        }

        onFilterChange({
            ...filters,
            date_from: format(start, 'yyyy-MM-dd'),
            date_to: format(today, 'yyyy-MM-dd')
        });
    };

    const handleSelect = (key: string, value: string) => {
        onFilterChange({
            ...filters,
            [key]: value === 'all' ? undefined : value
        });
    };

    return (
        <div className="sticky top-24 z-30 transition-all duration-300">
            <GlassCard variant="flat" className="py-3 px-4 flex flex-col md:flex-row gap-4 items-center justify-between backdrop-blur-xl bg-white/80 border-white/60 shadow-sm">

                {/* Left: Filters */}
                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                    <div className="flex items-center gap-2 text-slate-500 mr-2">
                        <Filter size={18} />
                        <span className="text-sm font-semibold">Filters:</span>
                    </div>

                    {/* Presets */}
                    <div className="flex gap-1 border-r pr-3 mr-1 border-slate-200">
                        <Button variant="ghost" size="sm" onClick={() => handleDateRange('today')}>Today</Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDateRange('7days')}>7 Days</Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDateRange('30days')}>30 Days</Button>
                    </div>

                    {/* Date Picker (Single/Range - Simplification for now just generic) */}
                    {/* ... keeping simple date picker for custom ... */}

                    {/* Work Area Select */}
                    <Select value={filters.work_area_name || 'all'} onValueChange={(v) => handleSelect('work_area_name', v)}>
                        <SelectTrigger className="w-[180px] bg-white/50 border-white/60">
                            <SelectValue placeholder="Work Area" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Work Areas</SelectItem>
                            <SelectItem value="Boom Shop">Boom Shop</SelectItem>
                            <SelectItem value="Arm Shop">Arm Shop</SelectItem>
                            <SelectItem value="Upper Structure">Upper Structure</SelectItem>
                            <SelectItem value="Lower Structure">Lower Structure</SelectItem>
                        </SelectContent>
                    </Select>

                    {/* Work Line Select */}
                    <Select value={filters.work_line_name || 'all'} onValueChange={(v) => handleSelect('work_line_name', v)}>
                        <SelectTrigger className="w-[160px] bg-white/50 border-white/60">
                            <SelectValue placeholder="Line" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Lines</SelectItem>
                            <SelectItem value="Line 1">Line 1</SelectItem>
                            <SelectItem value="Line 2">Line 2</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Right: Search */}
                <div className="w-full md:w-64 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                    <Input
                        placeholder="Search welders, jobs..."
                        className="pl-9 bg-white/50 border-white/60 focus:bg-white/90 transition-colors"
                        value={filters.welder_name || ''}
                        onChange={(e) => handleSelect('welder_name', e.target.value || 'all')} // 'all' clears it essentially or handle better
                    />
                </div>

            </GlassCard>

            {/* Active Chips Row */}
            {Object.keys(filters).length > 0 && (
                <div className="flex gap-2 mt-2 px-2">
                    {Object.entries(filters).map(([k, v]) => v && (
                        <div key={k} className="flex items-center gap-1 bg-white/80 px-2 py-1 rounded-full text-xs text-slate-600 shadow-sm border border-white">
                            <span className="font-semibold capitalize">{k.replace(/_/g, ' ')}:</span> {String(v)}
                            <button onClick={() => handleSelect(k, 'all')} className="ml-1 hover:text-red-500"><X size={12} /></button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

