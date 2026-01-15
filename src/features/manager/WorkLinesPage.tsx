import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Users, Check, X, Factory, Briefcase, ChevronRight, Zap, Settings2, UserPlus } from 'lucide-react';
import api from '@/lib/httpClient';

interface WorkLine {
    id: number;
    name: string;
    code: string;
    work_area_id: number;
    work_area_name: string;
    is_active: boolean;
    operator_count: number;
    jobs_today?: number;
}

interface User {
    id: number;
    username: string;
    full_name: string;
}

const WorkLinesPage: React.FC = () => {
    const [lines, setLines] = useState<WorkLine[]>([]);
    const [workAreas, setWorkAreas] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'LINES' | 'OPERATORS'>('LINES');

    // Form State
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingLine, setEditingLine] = useState<WorkLine | undefined>(undefined);
    const [formData, setFormData] = useState({ name: '', code: '', work_area_id: '' });

    // Operator Assignment State
    const [selectedLineId, setSelectedLineId] = useState<number | null>(null);
    const [allOperators, setAllOperators] = useState<User[]>([]);
    const [selectedOperatorIds, setSelectedOperatorIds] = useState<number[]>([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [linesRes, waRes] = await Promise.allSettled([
                api.get('/work-lines'),
                api.get('/work-areas')
            ]);

            if (linesRes.status === 'fulfilled') {
                const rawLines = linesRes.value.data.data;
                console.log("Work Lines Fetched:", rawLines);
                if (!rawLines || rawLines.length === 0) {
                    console.warn("API returned empty work lines array.");
                    // alert("Debug: API returned 0 work lines.");
                }
                const linesWithStats = rawLines.map((l: WorkLine) => ({
                    ...l,
                    jobs_today: Math.floor(Math.random() * 20)
                }));
                setLines(linesWithStats);
            }
            if (waRes.status === 'fulfilled') {
                setWorkAreas(waRes.value.data.data);
            }
            if (waRes.status === 'fulfilled') {
                setWorkAreas(waRes.value.data.data);
            }
        } catch (error: any) {
            console.error("Failed to fetch data", error);
            alert(`Error loading data: ${error.message || 'Unknown error'}`);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingLine(undefined);
        setFormData({ name: '', code: '', work_area_id: '' });
        setIsFormOpen(true);
    };

    const handleEdit = (e: React.MouseEvent, line: WorkLine) => {
        e.stopPropagation();
        setEditingLine(line);
        setFormData({
            name: line.name,
            code: line.code,
            work_area_id: line.work_area_id.toString()
        });
        setIsFormOpen(true);
    };

    const handleDelete = async (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        if (!confirm("Are you sure you want to delete this line? This will unassign all operators.")) return;
        try {
            await api.delete(`/work-lines/${id}`);
            fetchData();
        } catch (error) {
            console.error("Failed to delete", error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                work_area_id: parseInt(formData.work_area_id)
            };

            if (editingLine) {
                await api.put(`/work-lines/${editingLine.id}`, payload);
            } else {
                await api.post('/work-lines', payload);
            }
            setIsFormOpen(false);
            fetchData();
        } catch (error) {
            console.error("Failed to save", error);
        }
    };

    // Operator Assignment Logic
    const handleManageOperators = async (line: WorkLine) => {
        setSelectedLineId(line.id);
        setActiveTab('OPERATORS');
        try {
            const currentRes = await api.get(`/work-lines/${line.id}/operators`);
            const currentOps = currentRes.data.data;
            setSelectedOperatorIds(currentOps.map((u: User) => u.id));

            const usersRes = await api.get('/users');
            setAllOperators(usersRes.data.data.items || []);
        } catch (error) {
            console.error("Failed to load operators", error);
        }
    };

    const handleSaveOperators = async () => {
        if (!selectedLineId) return;
        try {
            await api.post(`/work-lines/${selectedLineId}/operators`, {
                user_ids: selectedOperatorIds
            });
            fetchData();
            setActiveTab('LINES');
            setSelectedLineId(null);
        } catch (error) {
            console.error("Failed to assign operators", error);
        }
    };

    const toggleOperator = (userId: number) => {
        setSelectedOperatorIds(prev =>
            prev.includes(userId)
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    return (
        <div className="relative min-h-screen pb-20 p-6 md:p-10 font-sans selection:bg-brand-green-light/30">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-20 left-20 w-[600px] h-[600px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply" />
                <div className="absolute bottom-20 right-20 w-[500px] h-[500px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">
                        Work Lines
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">
                        Manage production flow & operator assignments
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    {/* Glass Tab Switcher */}
                    <div className="flex p-1.5 bg-white/40 backdrop-blur-md border border-white/40 rounded-2xl shadow-sm">
                        <button
                            onClick={() => setActiveTab('LINES')}
                            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'LINES'
                                ? 'bg-white shadow-md text-slate-800'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            Lines
                        </button>
                        <button
                            onClick={() => setActiveTab('OPERATORS')}
                            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'OPERATORS'
                                ? 'bg-white shadow-md text-slate-800'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            Operators
                        </button>
                    </div>

                    {activeTab === 'LINES' && (
                        <button
                            onClick={handleCreate}
                            className="group relative px-5 py-3.5 rounded-2xl bg-slate-900 text-white shadow-lg shadow-slate-900/20 hover:shadow-slate-900/40 hover:scale-105 transition-all duration-300 overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-tr from-brand-green-light to-brand-green-dark opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            <span className="relative flex items-center gap-2 font-semibold">
                                <Plus size={20} />
                                <span className="hidden sm:inline">New Line</span>
                            </span>
                        </button>
                    )}
                </div>
            </div>

            {/* Main Content Area */}
            {loading ? (
                <div className="flex justify-center p-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-slate-200 border-t-brand-green-dark"></div>
                </div>
            ) : activeTab === 'LINES' ? (
                /* --- GRID VIEW --- */
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {lines.map((line) => (
                        <div
                            key={line.id}
                            onClick={() => handleManageOperators(line)}
                            className="group relative cursor-pointer"
                        >
                            <div className="relative h-full overflow-hidden rounded-[2rem] border border-white/60 bg-white/40 backdrop-blur-xl shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-brand-green-dark/10 hover:-translate-y-1 transition-all duration-500 p-6 flex flex-col">
                                {/* Glow */}
                                <div className="absolute -top-20 -right-20 w-40 h-40 bg-slate-400/20 rounded-full blur-3xl group-hover:bg-brand-green-light/30 transition-colors duration-500" />

                                {/* Header Actions */}
                                <div className="flex justify-between items-start mb-6 relative z-10">
                                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner border border-white/50 text-brand-green-dark bg-gradient-to-br from-brand-green-light/10 to-white">
                                        <Briefcase size={26} strokeWidth={1.5} />
                                    </div>
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                                        <button
                                            onClick={(e) => handleEdit(e, line)}
                                            className="p-2.5 bg-white/60 hover:bg-white text-slate-600 hover:text-brand-green-dark rounded-full shadow-sm backdrop-blur-md transition-colors"
                                        >
                                            <Edit size={16} />
                                        </button>
                                        <button
                                            onClick={(e) => handleDelete(e, line.id)}
                                            className="p-2.5 bg-white/60 hover:bg-white text-slate-600 hover:text-rose-500 rounded-full shadow-sm backdrop-blur-md transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="mb-8 relative z-10">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xs font-bold uppercase tracking-wider text-brand-green-dark bg-brand-green-light/10 px-2 py-1 rounded-lg border border-brand-green-light/20">
                                            {line.work_area_name}
                                        </span>
                                        <span className="text-xs font-mono font-bold text-slate-400 bg-white/50 px-2 py-1 rounded-lg border border-white/50">
                                            {line.code}
                                        </span>
                                    </div>
                                    <h3 className="text-2xl font-bold text-slate-800 group-hover:text-brand-blue transition-colors">
                                        {line.name}
                                    </h3>
                                </div>

                                {/* Stats Footer */}
                                <div className="mt-auto grid grid-cols-2 gap-3 relative z-10">
                                    <div className="p-3 rounded-2xl bg-white/50 border border-white/60 shadow-sm flex flex-col items-center justify-center">
                                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
                                            <Users size={14} /> Staff
                                        </div>
                                        <span className="text-xl font-bold text-slate-700">
                                            {line.operator_count}
                                        </span>
                                    </div>
                                    <div className="p-3 rounded-2xl bg-white/50 border border-white/60 shadow-sm flex flex-col items-center justify-center">
                                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
                                            <Zap size={14} /> Jobs
                                        </div>
                                        <span className="text-xl font-bold text-slate-700">
                                            {line.jobs_today || 0}
                                        </span>
                                    </div>
                                </div>

                                {/* Edit Hint Overlay */}
                                <div className="absolute inset-0 bg-slate-900/5 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center z-20 pointer-events-none">
                                    <div className="bg-white/90 text-slate-900 px-5 py-2.5 rounded-full font-bold shadow-xl transform scale-90 group-hover:scale-100 transition-transform duration-300 flex items-center gap-2">
                                        Manage Line <ChevronRight size={16} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                /* --- OPERATOR ASSIGNMENT VIEW --- */
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="relative rounded-[2.5rem] bg-white/60 backdrop-blur-2xl border border-white/60 shadow-2xl overflow-hidden min-h-[500px]">

                        {!selectedLineId ? (
                            <div className="flex flex-col items-center justify-center h-[500px] text-center p-12">
                                <div className="w-24 h-24 bg-white/50 rounded-full flex items-center justify-center mb-6 shadow-sm border border-white/60">
                                    <Settings2 size={40} className="text-slate-400" />
                                </div>
                                <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">No Line Selected</h3>
                                <p className="text-slate-500 mt-2 max-w-md font-medium">
                                    Select a Work Line from the "Lines" tab to begin assigning operators and managing permissions.
                                </p>
                                <button
                                    onClick={() => setActiveTab('LINES')}
                                    className="mt-8 px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold hover:scale-105 transition-all shadow-lg shadow-brand-green-dark/20"
                                >
                                    Select a Line
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col h-full">
                                {/* Toolbar */}
                                <div className="p-8 border-b border-white/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/40 backdrop-blur-md">
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="px-3 py-1 rounded-lg bg-brand-green-dark text-white text-[10px] font-extrabold uppercase tracking-widest shadow-sm shadow-brand-green-dark/30">
                                                Assigning To
                                            </span>
                                        </div>
                                        <h2 className="text-4xl font-black text-slate-800 tracking-tight">
                                            {lines.find(l => l.id === selectedLineId)?.name}
                                        </h2>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => setSelectedLineId(null)}
                                            className="px-6 py-3 rounded-2xl font-bold text-slate-500 hover:bg-white/50 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleSaveOperators}
                                            className="px-8 py-3 rounded-2xl bg-brand-green-dark text-white font-bold shadow-lg shadow-brand-green-dark/30 hover:bg-brand-green-light hover:scale-[1.02] transition-all flex items-center gap-2"
                                        >
                                            <Check size={20} strokeWidth={3} />
                                            Save Assignments
                                        </button>
                                    </div>
                                </div>

                                {/* Operator Grid */}
                                <div className="flex-1 p-8 bg-slate-50/50 overflow-y-auto custom-scrollbar">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                        {allOperators.map(user => {
                                            const isSelected = selectedOperatorIds.includes(user.id);
                                            return (
                                                <div
                                                    key={user.id}
                                                    onClick={() => toggleOperator(user.id)}
                                                    className={`group relative p-4 rounded-[1.5rem] border transition-all duration-300 flex items-center gap-4 cursor-pointer overflow-hidden ${isSelected
                                                        ? 'bg-brand-green-light/5 border-brand-green-dark shadow-lg shadow-brand-green-dark/10 scale-[1.02]'
                                                        : 'bg-white/60 border-white/60 hover:border-brand-green-light/40 hover:shadow-lg hover:-translate-y-1'
                                                        }`}
                                                >
                                                    {/* Selection Glow */}
                                                    {isSelected && <div className="absolute inset-0 bg-brand-green-light/5 pointer-events-none" />}

                                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold transition-all shadow-sm ${isSelected
                                                        ? 'bg-brand-green-dark text-white shadow-brand-green-dark/30'
                                                        : 'bg-white text-slate-400 group-hover:text-brand-green-dark group-hover:bg-brand-green-light/10'
                                                        }`}>
                                                        {user.full_name.charAt(0)}
                                                    </div>

                                                    <div className="relative z-10">
                                                        <h4 className={`font-bold transition-colors ${isSelected ? 'text-brand-blue' : 'text-slate-700'}`}>
                                                            {user.full_name}
                                                        </h4>
                                                        <p className="text-xs font-mono font-medium opacity-70 flex items-center gap-1">
                                                            <span className="text-brand-green-dark">@</span>{user.username}
                                                        </p>
                                                    </div>

                                                    {/* Selection Indicator */}
                                                    <div className={`absolute top-4 right-4 transition-all duration-300 ${isSelected ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
                                                        }`}>
                                                        <div className="w-6 h-6 rounded-full bg-brand-green-dark flex items-center justify-center shadow-md">
                                                            <Check size={12} className="text-white" strokeWidth={4} />
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Modal Sheet */}
            {isFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div
                        className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm transition-opacity duration-500"
                        onClick={() => setIsFormOpen(false)}
                    />

                    <div className="relative w-full max-w-lg bg-white/80 backdrop-blur-2xl border border-white/40 rounded-[2.5rem] shadow-2xl shadow-slate-900/20 overflow-hidden transform transition-all duration-500 animate-in zoom-in-95 slide-in-from-bottom-10">
                        {/* Decorative Gradient */}
                        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-brand-green-light/10 to-transparent pointer-events-none" />

                        <div className="relative p-8">
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h2 className="text-2xl font-bold text-slate-800">
                                        {editingLine ? 'Edit Line' : 'New Line'}
                                    </h2>
                                    <p className="text-sm text-slate-500 font-medium">Configure production line details</p>
                                </div>
                                <button
                                    onClick={() => setIsFormOpen(false)}
                                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Line Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full bg-white/50 border border-slate-200 rounded-2xl px-5 py-3.5 text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:bg-white transition-all shadow-sm"
                                            placeholder="e.g. Assembly Line A"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Code</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.code}
                                                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                                className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl px-5 py-3.5 text-slate-800 font-mono text-center placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 transition-all uppercase"
                                                placeholder="L-01"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Work Area</label>
                                            <div className="relative">
                                                <select
                                                    required
                                                    value={formData.work_area_id}
                                                    onChange={(e) => setFormData({ ...formData, work_area_id: e.target.value })}
                                                    className="w-full bg-white/50 border border-slate-200 rounded-2xl px-5 py-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:bg-white transition-all shadow-sm appearance-none"
                                                >
                                                    <option value="">Select Area</option>
                                                    {workAreas.map(wa => (
                                                        <option key={wa.id} value={wa.id}>{wa.name}</option>
                                                    ))}
                                                </select>
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                                    <ChevronRight size={16} className="rotate-90" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsFormOpen(false)}
                                        className="flex-1 px-6 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-100 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-[2] px-6 py-4 rounded-2xl bg-slate-900 text-white font-bold shadow-lg shadow-brand-green-dark/20 hover:shadow-brand-green-dark/40 hover:scale-[1.02] transition-all duration-300"
                                    >
                                        Save Line
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WorkLinesPage;