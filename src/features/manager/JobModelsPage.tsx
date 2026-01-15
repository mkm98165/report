import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Box, GitBranch, Factory, Cpu, Search, X, ChevronRight } from 'lucide-react';
import { JobModel } from '@/types/jobs';
import JobModelForm from './JobModelForm';
import api from '@/lib/httpClient';

const JobModelsPage: React.FC = () => {
    const [models, setModels] = useState<JobModel[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Form State
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingModel, setEditingModel] = useState<JobModel | undefined>(undefined);

    useEffect(() => {
        fetchModels();
    }, []);

    const fetchModels = async () => {
        setLoading(true);
        try {
            const response = await api.get('/job-models');
            console.log("JobModels Response:", response.data);
            if (response.data && Array.isArray(response.data.data)) {
                setModels(response.data.data);
                // alert(`Debug: Loaded ${response.data.data.length} models`);
            } else {
                console.error("Invalid job-models format", response.data);
                alert("Debug: Invalid job-models data format received");
            }
        } catch (error) {
            console.error("Failed to fetch job models", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingModel(undefined);
        setIsFormOpen(true);
    };

    const handleEdit = (model: JobModel) => {
        setEditingModel(model);
        setIsFormOpen(true);
    };

    const handleDelete = async (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        if (!confirm("Are you sure you want to delete this model?")) return;
        try {
            await api.delete(`/job-models/${id}`);
            fetchModels();
        } catch (error) {
            console.error("Failed to delete model", error);
            alert("Failed to delete model. It might be in use.");
        }
    };

    const handleFormClose = () => {
        setIsFormOpen(false);
        setEditingModel(undefined);
    };

    const handleFormSuccess = () => {
        handleFormClose();
        fetchModels();
    };

    // Filter models based on search
    const filteredModels = models.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.model_code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="relative min-h-screen pb-20 p-6 md:p-10 font-sans selection:bg-brand-green-light/30">
            {/* Ambient Background with Purple/Blue Blobs */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-10%] left-[-10%] w-[700px] h-[700px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[10%] right-[-5%] w-[600px] h-[600px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Job Models</h1>
                    <p className="text-slate-500 mt-2 font-medium">Manage production templates & configurations</p>
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto">
                    {/* Glass Search Bar */}
                    <div className="relative group flex-1 md:w-72">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Search size={18} className="text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search models..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white/60 backdrop-blur-md border border-white/60 text-slate-700 text-sm rounded-2xl pl-11 pr-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:bg-white/80 transition-all shadow-sm placeholder:text-slate-400"
                        />
                    </div>

                    <button
                        onClick={handleCreate}
                        className="group relative px-6 py-3.5 rounded-2xl bg-slate-900 text-white font-bold shadow-lg shadow-slate-900/20 hover:shadow-slate-900/40 hover:scale-105 transition-all duration-300 overflow-hidden whitespace-nowrap"
                    >
                        <div className="absolute inset-0 bg-gradient-to-tr from-brand-green-light to-brand-green-dark opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <span className="relative flex items-center gap-2">
                            <Plus size={20} />
                            <span className="hidden sm:inline">New Model</span>
                        </span>
                    </button>
                </div>
            </div>

            {/* Content Grid */}
            {loading ? (
                <div className="flex justify-center p-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-slate-200 border-t-brand-green-dark"></div>
                </div>
            ) : filteredModels.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-20 bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2.5rem] text-slate-400">
                    <div className="w-24 h-24 bg-gradient-to-br from-slate-50 to-white rounded-full flex items-center justify-center mb-6 shadow-inner border border-white">
                        <Box size={40} className="text-slate-300" />
                    </div>
                    <p className="text-xl font-bold text-slate-600">No job models found</p>
                    <p className="text-sm opacity-70 mt-1">Try adjusting your search or create a new one.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {filteredModels.map((model) => (
                        <div
                            key={model.id}
                            onClick={() => handleEdit(model)}
                            className="group relative cursor-pointer"
                        >
                            {/* Glass Card */}
                            <div className="relative h-full overflow-hidden rounded-[2.5rem] border border-white/60 bg-white/40 backdrop-blur-xl shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-500 p-8 flex flex-col">

                                {/* Purple Glow Effect */}
                                <div className="absolute -top-20 -right-20 w-40 h-40 bg-brand-green-light/20 rounded-full blur-3xl group-hover:bg-brand-green-dark/30 transition-colors duration-500" />

                                {/* Header with Icon & Actions */}
                                <div className="flex justify-between items-start mb-8 relative z-10">
                                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner border border-white/50 text-white bg-gradient-to-br from-brand-green-light to-brand-green-dark">
                                        <Box size={30} strokeWidth={1.5} />
                                    </div>

                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleEdit(model); }}
                                            className="p-2.5 bg-white/60 hover:bg-white text-slate-500 hover:text-brand-green-dark rounded-full shadow-sm backdrop-blur-md transition-colors"
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            onClick={(e) => handleDelete(e, model.id)}
                                            className="p-2.5 bg-white/60 hover:bg-white text-slate-500 hover:text-rose-500 rounded-full shadow-sm backdrop-blur-md transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>

                                {/* Main Info */}
                                <div className="mb-8 relative z-10">
                                    <h3 className="text-2xl font-bold text-slate-800 group-hover:text-brand-blue transition-colors line-clamp-1">
                                        {model.name}
                                    </h3>
                                    <div className="flex items-center gap-3 mt-3">
                                        <span className="text-xs font-mono font-bold text-slate-500 bg-white/60 px-2.5 py-1 rounded-lg border border-white/60">
                                            {model.model_code}
                                        </span>
                                        <span className="flex items-center gap-1.5 text-xs font-bold text-brand-green-dark bg-brand-green-light/10 px-2.5 py-1 rounded-lg border border-brand-green-light/20">
                                            <Cpu size={14} /> {model.component_type}
                                        </span>
                                    </div>
                                </div>

                                {/* Metadata Grid */}
                                <div className="mt-auto pt-6 border-t border-white/50 grid grid-cols-2 gap-4 relative z-10">
                                    <div className="flex flex-col gap-1.5">
                                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                                            <GitBranch size={12} /> Route
                                        </span>
                                        <span className="text-sm font-bold text-slate-700 truncate">
                                            {model.route_name || <span className="text-slate-400 font-normal italic">Unassigned</span>}
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-1.5 pl-4 border-l border-white/50">
                                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                                            <Factory size={12} /> Default Area
                                        </span>
                                        <span className="text-sm font-bold text-slate-700 truncate">
                                            {model.default_work_area_name || <span className="text-slate-400 font-normal italic">None</span>}
                                        </span>
                                    </div>
                                </div>

                                {/* Edit Hint Overlay */}
                                <div className="absolute inset-0 bg-slate-900/5 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center z-20 pointer-events-none">
                                    <div className="bg-white/90 text-slate-900 px-6 py-3 rounded-full font-bold shadow-xl transform scale-90 group-hover:scale-100 transition-transform duration-300 flex items-center gap-2">
                                        View Details <ChevronRight size={16} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal Overlay with Form */}
            {isFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div
                        className="absolute inset-0 bg-slate-900/20 backdrop-blur-md transition-opacity duration-500"
                        onClick={handleFormClose}
                    />

                    <div className="relative w-full max-w-2xl bg-white/85 backdrop-blur-2xl border border-white/40 rounded-[2.5rem] shadow-2xl shadow-slate-900/30 overflow-hidden transform transition-all duration-500 animate-in zoom-in-95 slide-in-from-bottom-10 max-h-[90vh] overflow-y-auto custom-scrollbar">

                        {/* Decorative Top Gradient */}
                        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-brand-green-light/10 to-transparent pointer-events-none" />

                        {/* Modal Header */}
                        <div className="sticky top-0 z-20 flex justify-between items-center p-8 border-b border-white/50 bg-white/50 backdrop-blur-xl">
                            <div>
                                <h2 className="text-3xl font-extrabold text-slate-800">
                                    {editingModel ? 'Edit Job Model' : 'Create Job Model'}
                                </h2>
                                <p className="text-slate-500 mt-1 font-medium">Configure model details and routing</p>
                            </div>
                            <button
                                onClick={handleFormClose}
                                className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Injected Form Component */}
                        <div className="p-8 relative z-10">
                            <JobModelForm
                                model={editingModel}
                                onClose={handleFormClose}
                                onSuccess={handleFormSuccess}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default JobModelsPage;