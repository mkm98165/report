import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Edit2, Trash2, Shield, User, MapPin, GitCommit } from 'lucide-react';
import api from '@/lib/httpClient';
import { Worker, WorkerCreateRequest } from '@/types/worker';
// Local interfaces for work area and line as used in other manager features
// Checking previous view_file of jobs.ts shows WorkLine there. WorkArea is likely implicitly known or in another file.
// I will just define them locally to be safe if imports fail, or use 'any' for now then refine.

interface WorkAreaOption {
    id: number;
    name: string;
    code: string;
}

interface WorkLineOption {
    id: number;
    name: string;
    code: string;
    work_area_id: number;
}

export const WorkerManagementPage: React.FC = () => {
    const [workers, setWorkers] = useState<Worker[]>([]);
    const [workAreas, setWorkAreas] = useState<WorkAreaOption[]>([]);
    const [workLines, setWorkLines] = useState<WorkLineOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedArea, setSelectedArea] = useState<number | 'ALL'>('ALL');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWorker, setEditingWorker] = useState<Worker | null>(null);
    const [formData, setFormData] = useState<WorkerCreateRequest>({
        name: '',
        work_area_id: 0,
        work_line_id: 0
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const results = await Promise.allSettled([
                api.get('/workers'),
                api.get('/work-areas'),
                api.get('/work-lines')
            ]);

            const [workersRes, areasRes, linesRes] = results;

            if (workersRes.status === 'fulfilled') {
                const res = workersRes.value;
                setWorkers(res.data.data || res.data || []);
            } else {
                console.error("Failed to load workers", workersRes.reason);
            }

            if (areasRes.status === 'fulfilled') {
                const res = areasRes.value;
                setWorkAreas(res.data.data || res.data || []);
            } else {
                console.error("Failed to load work areas", areasRes.reason);
            }

            if (linesRes.status === 'fulfilled') {
                const res = linesRes.value;
                setWorkLines(res.data.data || res.data || []);
            } else {
                console.error("Failed to load work lines", linesRes.reason);
            }
        } catch (error) {
            console.error("Failed to load data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (worker?: Worker) => {
        if (worker) {
            setEditingWorker(worker);
            setFormData({
                name: worker.name,
                work_area_id: worker.work_area_id,
                work_line_id: worker.work_line_id
            });
        } else {
            setEditingWorker(null);
            setFormData({
                name: '',
                work_area_id: 0,
                work_line_id: 0
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingWorker) {
                await api.put(`/workers/${editingWorker.id}`, formData);
            } else {
                await api.post('/workers', formData);
            }
            setIsModalOpen(false);
            loadData();
        } catch (error) {
            console.error("Failed to save worker", error);
            alert("Failed to save worker");
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this worker?')) {
            try {
                await api.delete(`/workers/${id}`);
                loadData();
            } catch (error) {
                console.error("Failed to delete worker", error);
            }
        }
    };

    const filteredWorkers = workers.filter(w => {
        const matchesSearch = w.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesArea = selectedArea === 'ALL' || w.work_area_id === selectedArea;
        return matchesSearch && matchesArea;
    });

    // Determine available lines based on selected area in modal
    const availableLines = formData.work_area_id
        ? workLines.filter(l => l.work_area_id === Number(formData.work_area_id))
        : [];

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Worker Management</h1>
                    <p className="text-slate-500 mt-2">Manage shop floor workers and assignments</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-brand-blue hover:bg-brand-blue-dark text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-brand-blue/20 flex items-center gap-2 transition-all hover:scale-105"
                >
                    <Plus size={20} />
                    Add Worker
                </button>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
                {/* Toolbar */}
                <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row gap-4 bg-slate-50/50">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search workers..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue outline-none transition-all"
                        />
                    </div>
                    <div className="flex gap-4">
                        <div className="relative min-w-[200px]">
                            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <select
                                value={selectedArea}
                                onChange={e => setSelectedArea(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
                                className="w-full pl-12 pr-10 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue outline-none appearance-none cursor-pointer"
                            >
                                <option value="ALL">All Work Areas</option>
                                {workAreas.map(area => (
                                    <option key={area.id} value={area.id}>{area.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                                <th className="p-6 border-b border-slate-100">Name</th>
                                <th className="p-6 border-b border-slate-100">Work Area</th>
                                <th className="p-6 border-b border-slate-100">Work Line</th>
                                <th className="p-6 border-b border-slate-100">Status</th>
                                <th className="p-6 border-b border-slate-100 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan={5} className="p-12 text-center text-slate-400">Loading...</td></tr>
                            ) : filteredWorkers.length === 0 ? (
                                <tr><td colSpan={5} className="p-12 text-center text-slate-400">No workers found</td></tr>
                            ) : (
                                filteredWorkers.map(worker => (
                                    <tr key={worker.id} className="hover:bg-slate-50/80 transition-colors group">
                                        <td className="p-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                                                    {worker.name.charAt(0)}
                                                </div>
                                                <span className="font-bold text-slate-700">{worker.name}</span>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex items-center gap-2 text-slate-600 bg-slate-100 px-3 py-1 rounded-lg w-fit text-sm">
                                                <MapPin size={14} />
                                                {worker.work_area_name}
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex items-center gap-2 text-slate-600 bg-slate-100 px-3 py-1 rounded-lg w-fit text-sm">
                                                <GitCommit size={14} />
                                                {worker.work_line_name}
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${worker.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'
                                                }`}>
                                                {worker.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="p-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleOpenModal(worker)}
                                                    className="p-2 text-slate-400 hover:text-brand-blue hover:bg-blue-50 rounded-lg transition-colors"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(worker.id)}
                                                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
                    <div className="relative bg-white rounded-[2rem] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6">{editingWorker ? 'Edit Worker' : 'Add Worker'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue outline-none transition-all font-bold text-slate-700"
                                        placeholder="e.g. John Doe"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Work Area</label>
                                <div className="relative">
                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <select
                                        value={formData.work_area_id}
                                        onChange={e => setFormData({
                                            ...formData,
                                            work_area_id: Number(e.target.value),
                                            work_line_id: 0 // Reset line when area changes
                                        })}
                                        className="w-full pl-12 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue outline-none transition-all font-bold text-slate-700 appearance-none"
                                        required
                                    >
                                        <option value={0}>Select Area</option>
                                        {workAreas.map(area => (
                                            <option key={area.id} value={area.id}>{area.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Work Line</label>
                                <div className="relative">
                                    <GitCommit className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <select
                                        value={formData.work_line_id}
                                        onChange={e => setFormData({ ...formData, work_line_id: Number(e.target.value) })}
                                        className="w-full pl-12 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue outline-none transition-all font-bold text-slate-700 appearance-none"
                                        required
                                        disabled={!formData.work_area_id}
                                    >
                                        <option value={0}>Select Line</option>
                                        {availableLines.map(line => (
                                            <option key={line.id} value={line.id}>{line.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-colors">Cancel</button>
                                <button type="submit" className="flex-1 py-3.5 bg-brand-blue hover:bg-brand-blue-dark text-white font-bold rounded-xl shadow-lg shadow-brand-blue/20 transition-all">Save Worker</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
