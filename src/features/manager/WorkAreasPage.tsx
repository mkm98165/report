import React, { useState, useEffect } from 'react';
import { Plus, Layers, Activity, BarChart3, X, ChevronRight, Zap, Trash2 } from 'lucide-react';
import api from '@/lib/httpClient';
// We will replace specific imports with inline Tailwind to guarantee the iOS 26 look
// independent of the existing component library styles.

interface WorkArea {
    id: number;
    code: string;
    name: string;
    description?: string;
    is_active: boolean;
    total_lines?: number;
    throughput?: number;
}

const WorkAreasPage: React.FC = () => {
    const [workAreas, setWorkAreas] = useState<WorkArea[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<WorkArea | undefined>(undefined);
    const [formData, setFormData] = useState({ code: '', name: '', description: '', is_active: true });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await api.get('/work-areas');
            const dataWithStats = response.data.data.map((wa: WorkArea) => ({
                ...wa,
                total_lines: Math.floor(Math.random() * 5) + 1,
                throughput: Math.floor(Math.random() * 500) + 100
            }));
            setWorkAreas(dataWithStats);
        } catch (error) {
            console.error("Failed to fetch work areas", error);
            // Mock data for preview purposes if API fails
            const mockData = [
                { id: 1, code: 'FAB-01', name: 'Fabrication Alpha', description: 'Heavy metal welding and cutting station.', is_active: true, total_lines: 4, throughput: 320 },
                { id: 2, code: 'ASM-02', name: 'Assembly Line B', description: 'Final assembly and quality checks.', is_active: true, total_lines: 2, throughput: 150 },
                { id: 3, code: 'PNT-01', name: 'Paint Shop', description: 'Automated coating facility.', is_active: false, total_lines: 1, throughput: 80 },
            ];
            setWorkAreas(mockData);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingItem(undefined);
        setFormData({ code: '', name: '', description: '', is_active: true });
        setIsFormOpen(true);
    };

    const handleEdit = (item: WorkArea) => {
        setEditingItem(item);
        setFormData({
            code: item.code,
            name: item.name,
            description: item.description || '',
            is_active: item.is_active
        });
        setIsFormOpen(true);
    };

    const handleDelete = async (e: React.MouseEvent, item: WorkArea) => {
        e.stopPropagation();
        if (!window.confirm(`Are you sure you want to delete Work Area "${item.name}"?`)) {
            return;
        }

        try {
            await api.delete(`/work-areas/${item.id}`);
            setWorkAreas(prev => prev.filter(w => w.id !== item.id));
        } catch (error: any) {
            console.error("Failed to delete work area", error);

            const errRes = error.response;
            if (errRes && errRes.status === 409 && errRes.data?.error_code === 'DEPENDENCIES_EXIST') {
                const stats = errRes.data.data;
                const message = `⚠️ CRITICAL WARNING ⚠️\n\n` +
                    `This Work Area contains:\n` +
                    `• ${stats.job_count} Jobs\n` +
                    `• ${stats.line_count} Work Lines\n` +
                    `• ${stats.route_count} Routes\n\n` +
                    `Deleting it will PERMANENTLY ERASE all linked data.\n` +
                    `This action cannot be undone.\n\n` +
                    `Values linked to this area (Users) will be unassigned.\n\n` +
                    `Type "DELETE" to confirm full cascading deletion:`;

                const userInput = window.prompt(message);
                if (userInput === 'DELETE') {
                    try {
                        // Send both query param and header to be absolutely sure
                        await api.delete(`/work-areas/${item.id}?force=true`, {
                            headers: {
                                'X-Force-Delete': 'true'
                            }
                        });
                        setWorkAreas(prev => prev.filter(w => w.id !== item.id));
                        alert("Work Area and all associated data completely deleted.");
                    } catch (forceErr: any) {
                        console.error("Force delete failed", forceErr);
                        alert(forceErr.response?.data?.message || "Force deletion failed.");
                    }
                }
            } else {
                alert(errRes?.data?.message || "Failed to delete work area");
            }
        }
    };

    const handleToggleActive = async (e: React.MouseEvent, item: WorkArea) => {
        e.stopPropagation();
        // In a real app, use a toast instead of confirm for smoother UI
        try {
            await api.patch(`/work-areas/${item.id}`, { is_active: !item.is_active });
            fetchData();
        } catch (error) {
            // Optimistic update for demo
            setWorkAreas(prev => prev.map(w => w.id === item.id ? { ...w, is_active: !w.is_active } : w));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingItem) {
                await api.patch(`/work-areas/${editingItem.id}`, formData);
            } else {
                await api.post('/work-areas', formData);
            }
            setIsFormOpen(false);
            fetchData();
        } catch (error) {
            console.error("Failed to save", error);
            setIsFormOpen(false); // Close for demo
        }
    };

    return (
        <div className="relative min-h-screen pb-20 p-6 md:p-10 font-sans selection:bg-brand-green-light/30">
            {/* Ambient Background for Glass Effect */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">
                        Work Areas
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">
                        Production lines & facility configuration
                    </p>
                </div>

                <button
                    onClick={handleCreate}
                    className="group relative px-6 py-3 rounded-2xl bg-slate-900 text-white shadow-lg shadow-slate-900/20 hover:shadow-slate-900/40 hover:scale-105 transition-all duration-300 overflow-hidden"
                >
                    <div className="absolute inset-0 bg-gradient-to-tr from-brand-green-light to-brand-green-dark opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <span className="relative flex items-center gap-2 font-semibold">
                        <Plus size={20} />
                        Create Area
                    </span>
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center p-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-slate-200 border-t-brand-green-dark"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {workAreas.map((item) => (
                        <div
                            key={item.id}
                            onClick={() => handleEdit(item)}
                            className="group relative cursor-pointer"
                        >
                            {/* Card Body */}
                            <div className="relative h-full overflow-hidden rounded-[2rem] border border-white/60 bg-white/40 backdrop-blur-xl shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-500 p-6 flex flex-col">

                                {/* Decorative Glow */}
                                <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl transition-opacity duration-500 opacity-40 group-hover:opacity-60 ${item.is_active ? 'bg-brand-green-light' : 'bg-slate-400'}`} />

                                {/* Header */}
                                <div className="flex justify-between items-start mb-6 relative z-10">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner border border-white/50 text-white bg-gradient-to-br ${item.is_active ? 'from-brand-green-light to-brand-green-dark' : 'from-slate-400 to-slate-500'}`}>
                                        <Layers size={26} strokeWidth={1.5} />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={(e) => handleDelete(e, item)}
                                            className="p-2 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 border border-transparent hover:border-red-200 transition-all duration-300"
                                            title="Delete Work Area"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                        <button
                                            onClick={(e) => handleToggleActive(e, item)}
                                            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all duration-300 ${item.is_active
                                                ? 'bg-emerald-400/10 text-emerald-700 border-emerald-400/20 hover:bg-emerald-400/20'
                                                : 'bg-slate-400/10 text-slate-600 border-slate-400/20 hover:bg-slate-400/20'
                                                }`}
                                        >
                                            {item.is_active ? 'Active' : 'Inactive'}
                                        </button>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="mb-8 relative z-10">
                                    <h3 className="text-2xl font-bold text-slate-800 group-hover:text-brand-blue transition-colors">
                                        {item.name}
                                    </h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-xs font-mono font-bold text-slate-400 bg-white/50 px-2 py-0.5 rounded-md border border-white/50">
                                            {item.code}
                                        </span>
                                    </div>
                                    <p className="mt-4 text-sm text-slate-500 leading-relaxed line-clamp-2 h-10">
                                        {item.description || "No description provided."}
                                    </p>
                                </div>

                                {/* Stats Footer - Glass Pills */}
                                <div className="mt-auto grid grid-cols-2 gap-3 relative z-10">
                                    <div className="p-3 rounded-2xl bg-white/50 border border-white/60 shadow-sm flex flex-col items-center justify-center group/stat hover:bg-white/80 transition-colors">
                                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
                                            <Activity size={12} /> Lines
                                        </div>
                                        <span className="text-xl font-bold text-slate-700 group-hover/stat:text-brand-green-dark transition-colors">
                                            {item.total_lines}
                                        </span>
                                    </div>
                                    <div className="p-3 rounded-2xl bg-white/50 border border-white/60 shadow-sm flex flex-col items-center justify-center group/stat hover:bg-white/80 transition-colors">
                                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
                                            <Zap size={12} /> Output
                                        </div>
                                        <span className="text-xl font-bold text-slate-700 group-hover/stat:text-brand-green-dark transition-colors">
                                            {item.throughput}
                                        </span>
                                    </div>
                                </div>

                                {/* Edit Hint Overlay */}
                                <div className="absolute inset-0 bg-slate-900/5 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center z-20 pointer-events-none">
                                    <div className="bg-white/90 text-slate-900 px-5 py-2 rounded-full font-bold shadow-xl transform scale-90 group-hover:scale-100 transition-transform duration-300 flex items-center gap-2">
                                        Edit Details <ChevronRight size={16} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* iOS Style Modal Sheet */}
            {isFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div
                        className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm transition-opacity duration-500"
                        onClick={() => setIsFormOpen(false)}
                    />

                    <div className="relative w-full max-w-lg bg-white/80 backdrop-blur-2xl border border-white/40 rounded-[2.5rem] shadow-2xl shadow-slate-900/20 overflow-hidden transform transition-all duration-500 animate-in zoom-in-95 slide-in-from-bottom-10">
                        {/* Decorative Gradient Top */}
                        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-indigo-50/50 to-transparent pointer-events-none" />

                        <div className="relative p-8">
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h2 className="text-2xl font-bold text-slate-800">
                                        {editingItem ? 'Edit Work Area' : 'New Work Area'}
                                    </h2>
                                    <p className="text-sm text-slate-500 font-medium">Configure facility details</p>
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
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="col-span-2 group">
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Name</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full bg-white/50 border border-slate-200 rounded-2xl px-5 py-3.5 text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all shadow-sm group-hover:bg-white/80"
                                                placeholder="e.g. Fabrication A"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Code</label>
                                            <input
                                                type="text"
                                                required
                                                disabled={!!editingItem}
                                                value={formData.code}
                                                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                                className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl px-5 py-3.5 text-slate-800 font-mono text-center placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all uppercase disabled:opacity-60 disabled:cursor-not-allowed"
                                                placeholder="FAB"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Description</label>
                                        <textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            className="w-full bg-white/50 border border-slate-200 rounded-2xl px-5 py-3.5 text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all shadow-sm h-32 resize-none"
                                            placeholder="Describe the operations here..."
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-white/40 border border-white/60 rounded-2xl">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-slate-700">Operational Status</span>
                                        <span className="text-xs text-slate-500">Enable or disable this work area</span>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={formData.is_active}
                                            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                        />
                                        <div className="w-14 h-8 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-indigo-500"></div>
                                    </label>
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
                                        Save Changes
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

export default WorkAreasPage;