import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, ChevronUp, ChevronDown, Save, ArrowRight, GitBranch, CheckCircle, AlertTriangle, Camera, ShieldCheck, GripVertical, ListFilter, Layers } from 'lucide-react';
import api from '@/lib/httpClient';

interface Route {
    id: number;
    code: string;
    name: string;
    work_area_id: number;
    work_area_name: string;
    description?: string;
    is_active: boolean;
}

interface RouteStage {
    route_stage_id: number;
    sequence_order: number;
    stage_id: number;
    stage_code: string;
    stage_name: string;
    is_mandatory: boolean;
    is_rework_allowed_here: boolean;
    requires_photo?: boolean;
    expected_role?: string;
}

interface Stage {
    id: number;
    code: string;
    name: string;
    work_area_id?: number;
}

const RoutesPage: React.FC = () => {
    const [routes, setRoutes] = useState<Route[]>([]);
    const [workAreas, setWorkAreas] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedWorkAreaId, setSelectedWorkAreaId] = useState<string>('');

    // Selection & Editing
    const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
    const [routeStages, setRouteStages] = useState<RouteStage[]>([]);
    const [isRouteFormOpen, setIsRouteFormOpen] = useState(false);
    const [routeFormData, setRouteFormData] = useState({ code: '', name: '', work_area_id: '', description: '', is_active: true });

    // Stage Management
    const [isAddStageOpen, setIsAddStageOpen] = useState(false);
    const [availableStages, setAvailableStages] = useState<Stage[]>([]);
    const [selectedStageId, setSelectedStageId] = useState<string>('');

    // --- Stage Creation ---
    const [isCreateStageOpen, setIsCreateStageOpen] = useState(false);
    const [isManageStagesOpen, setIsManageStagesOpen] = useState(false);
    const [stageFormData, setStageFormData] = useState({
        code: '',
        name: '',
        work_area_id: '',
        is_ndt_step: false,
        requires_inspector: false,
        is_rework_step: false,
        is_active: true
    });

    const handleCreateStage = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                ...stageFormData,
                work_area_id: parseInt(stageFormData.work_area_id)
            };
            const res = await api.post('/stages', payload);
            const newStage = res.data.data;

            await fetchAvailableStages();
            setSelectedStageId(newStage.id.toString());
            setIsCreateStageOpen(false);

            setStageFormData({
                code: '',
                name: '',
                work_area_id: '',
                is_ndt_step: false,
                requires_inspector: false,
                is_rework_step: false,
                is_active: true
            });
        } catch (error) {
            console.error("Failed to create stage", error);
        }
    };

    useEffect(() => { fetchInitialData(); }, []);
    useEffect(() => { fetchRoutes(); }, [selectedWorkAreaId]);
    useEffect(() => {
        if (selectedRoute) {
            fetchRouteStages(selectedRoute.id);
        } else {
            setRouteStages([]);
        }
    }, [selectedRoute]);

    const fetchInitialData = async () => {
        try {
            const waRes = await api.get('/work-areas');
            setWorkAreas(waRes.data.data);
        } catch (error) {
            console.error("Failed to fetch work areas", error);
        }
    };

    const fetchRoutes = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (selectedWorkAreaId) params.work_area_id = selectedWorkAreaId;
            const res = await api.get('/routes', { params });
            console.log("Routes Response:", res.data);
            if (res.data && Array.isArray(res.data.data)) {
                setRoutes(res.data.data);
                // alert(`Debug: Loaded ${res.data.data.length} routes`);
            } else {
                console.error("Invalid routes format", res.data);
                alert("Debug: Invalid routes data format received");
            }
        } catch (error) {
            console.error("Failed to fetch routes", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchRouteStages = async (routeId: number) => {
        try {
            const res = await api.get(`/routes/${routeId}/stages`);
            setRouteStages(res.data.data.stages);
        } catch (error) {
            console.error("Failed to fetch route stages", error);
        }
    };

    const fetchAvailableStages = async () => {
        try {
            const params: any = {};
            // Prioritize route context, fall back to global filter
            const waId = (selectedRoute?.work_area_id && selectedRoute.work_area_id.toString()) || selectedWorkAreaId;
            if (waId) params.work_area_id = waId;
            const res = await api.get('/stages', { params });
            setAvailableStages(res.data.data);
        } catch (error) {
            console.error("Failed to fetch stages", error);
        }
    };

    // --- Route CRUD ---
    const handleCreateRoute = () => {
        setRouteFormData({ code: '', name: '', work_area_id: selectedWorkAreaId || '', description: '', is_active: true });
        setIsRouteFormOpen(true);
    };

    const handleEditRoute = (e: React.MouseEvent, route: Route) => {
        e.stopPropagation();
        setRouteFormData({
            code: route.code,
            name: route.name,
            work_area_id: route.work_area_id.toString(),
            description: route.description || '',
            is_active: route.is_active
        });
        setIsRouteFormOpen(true);
    };

    const handleSaveRoute = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                ...routeFormData,
                work_area_id: parseInt(routeFormData.work_area_id)
            };

            if (selectedRoute && selectedRoute.code === routeFormData.code) {
                await api.patch(`/routes/${selectedRoute.id}`, payload);
            } else {
                await api.post('/routes', payload);
            }
            setIsRouteFormOpen(false);
            fetchRoutes();
        } catch (error) {
            console.error("Failed to save route", error);
        }
    };

    const handleDeleteRoute = async (e: React.MouseEvent, route: Route) => {
        e.stopPropagation();
        if (!window.confirm(`Delete route "${route.name}"? This will maintain the stages but remove the flow definition.`)) {
            return;
        }
        try {
            await api.delete(`/routes/${route.id}`);
            if (selectedRoute?.id === route.id) setSelectedRoute(null);
            fetchRoutes();
        } catch (error: any) {
            console.error("Failed to delete route", error);
            alert(error.response?.data?.message || "Failed to delete route");
        }
    };

    const handleDeleteStage = async (stage: Stage) => {
        if (!window.confirm(`Delete stage definition "${stage.name}"? This may fail if it is used in other routes.`)) return;
        try {
            await api.delete(`/stages/${stage.id}`);
            fetchAvailableStages();
        } catch (error: any) {
            alert(error.response?.data?.message || "Cannot delete stage. It may be in use.");
        }
    };

    // --- Stage Sequence Logic ---
    const handleAddStageOpen = () => {
        fetchAvailableStages();
        setSelectedStageId('');
        setIsAddStageOpen(true);
    };

    const handleAddStage = () => {
        if (!selectedStageId) return;
        const stage = availableStages.find(s => s.id.toString() === selectedStageId);
        if (!stage) return;

        // Check for duplicates
        if (routeStages.some(rs => rs.stage_id === stage.id)) {
            alert("This stage is already in the route.");
            return;
        }

        const newStage: RouteStage = {
            route_stage_id: 0,
            sequence_order: routeStages.length + 1,
            stage_id: stage.id,
            stage_code: stage.code,
            stage_name: stage.name,
            is_mandatory: true,
            is_rework_allowed_here: false
        };

        setRouteStages([...routeStages, newStage]);
        setIsAddStageOpen(false);
    };

    const handleRemoveStage = (index: number) => {
        const newStages = [...routeStages];
        newStages.splice(index, 1);
        newStages.forEach((s, i) => s.sequence_order = i + 1);
        setRouteStages(newStages);
    };

    const handleMoveStage = (index: number, direction: 'up' | 'down') => {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === routeStages.length - 1) return;

        const newStages = [...routeStages];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;

        [newStages[index], newStages[targetIndex]] = [newStages[targetIndex], newStages[index]];
        newStages.forEach((s, i) => s.sequence_order = i + 1);
        setRouteStages(newStages);
    };

    const handleSaveSequence = async () => {
        if (!selectedRoute) return;
        try {
            const payload = {
                stages: routeStages.map(s => ({
                    stage_id: s.stage_id,
                    sequence_order: s.sequence_order,
                    is_mandatory: s.is_mandatory,
                    is_rework_allowed_here: s.is_rework_allowed_here
                }))
            };
            await api.put(`/routes/${selectedRoute.id}/stages`, payload);
            fetchRouteStages(selectedRoute.id);
        } catch (error) {
            console.error("Failed to save sequence", error);
        }
    };

    return (
        <div className="relative h-[calc(100vh-2rem)] pb-4 px-6 md:px-8 font-sans selection:bg-brand-green-light/30 overflow-hidden flex flex-col gap-6">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-100px] left-[20%] w-[500px] h-[500px] bg-brand-green-light/20 rounded-full blur-[100px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[-100px] right-[20%] w-[500px] h-[500px] bg-brand-blue/20 rounded-full blur-[100px] mix-blend-multiply" />
            </div>

            {/* Header */}
            <div className="flex justify-between items-end shrink-0">
                <div>
                    <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Routes & Stages</h1>
                    <p className="text-slate-500 mt-1 font-medium">Define process workflows</p>
                </div>
                <div className="flex gap-3">
                    <div className="relative group">
                        <select
                            value={selectedWorkAreaId}
                            onChange={(e) => setSelectedWorkAreaId(e.target.value)}
                            className="appearance-none bg-white/60 border border-white/60 rounded-xl px-4 py-3 pr-10 text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 cursor-pointer shadow-sm hover:bg-white/80 transition-all min-w-[180px]"
                        >
                            <option value="">All Areas</option>
                            {workAreas.map(wa => (
                                <option key={wa.id} value={wa.id}>{wa.name}</option>
                            ))}
                        </select>
                        <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-hover:text-brand-green-dark transition-colors" />
                    </div>
                    <button
                        onClick={() => { fetchAvailableStages(); setIsManageStagesOpen(true); }}
                        className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-slate-700 font-bold shadow-sm border border-slate-200 hover:bg-slate-50 transition-all"
                    >
                        <Layers size={18} /> Stages
                    </button>
                    <button
                        onClick={handleCreateRoute}
                        className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white font-bold shadow-lg shadow-slate-900/20 hover:shadow-slate-900/40 hover:scale-105 transition-all"
                    >
                        <Plus size={18} /> New Route
                    </button>
                </div>
            </div>

            {/* Split View Container */}
            <div className="flex-1 flex gap-6 overflow-hidden">

                {/* Left Pane: Route List */}
                <div className="w-1/3 bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2rem] shadow-2xl shadow-slate-200/50 flex flex-col overflow-hidden">
                    <div className="p-5 border-b border-white/50 bg-white/30 backdrop-blur-md flex justify-between items-center">
                        <div className="flex items-center gap-2 text-slate-700 font-bold">
                            <ListFilter size={18} className="text-brand-green-dark" /> Available Routes
                        </div>
                        <span className="text-xs font-bold bg-white/50 px-2 py-1 rounded-lg text-slate-500 border border-white/50">{routes.length}</span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                        {loading ? (
                            <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-[3px] border-slate-200 border-t-brand-green-dark"></div></div>
                        ) : routes.length === 0 ? (
                            <div className="text-center p-8 text-slate-400">No routes found</div>
                        ) : (
                            routes.map(route => (
                                <div
                                    key={route.id}
                                    onClick={() => setSelectedRoute(route)}
                                    className={`group p-4 rounded-2xl cursor-pointer border transition-all duration-300 relative overflow-hidden ${selectedRoute?.id === route.id
                                        ? 'bg-white border-brand-green-light/30 shadow-lg shadow-brand-green-dark/10 scale-[1.02] z-10'
                                        : 'bg-white/40 border-transparent hover:bg-white/60 hover:border-white/60 hover:shadow-md'
                                        }`}
                                >
                                    {selectedRoute?.id === route.id && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-brand-green-dark" />}

                                    <div className="flex justify-between items-start mb-2 pl-2">
                                        <div>
                                            <h3 className={`font-bold text-lg leading-tight ${selectedRoute?.id === route.id ? 'text-brand-blue' : 'text-slate-700'}`}>
                                                {route.name}
                                            </h3>
                                            <span className="text-xs font-mono font-bold text-slate-400 mt-1 block">{route.code}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={(e) => handleDeleteRoute(e, route)}
                                                className="p-1.5 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                                                title="Delete Route"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                            <div className={`w-2.5 h-2.5 rounded-full shadow-sm ${route.is_active ? 'bg-emerald-400 shadow-emerald-200' : 'bg-rose-400'}`} />
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center pl-2 mt-3">
                                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 bg-slate-100/50 px-2 py-1 rounded-lg border border-slate-200/50">
                                            {route.work_area_name}
                                        </span>
                                        <ArrowRight size={16} className={`text-brand-green-light transition-all duration-300 ${selectedRoute?.id === route.id ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-50'}`} />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Right Pane: Flow Editor */}
                <div className="flex-1 bg-white/60 backdrop-blur-2xl border border-white/60 rounded-[2rem] shadow-2xl shadow-slate-200/50 flex flex-col overflow-hidden relative">
                    {!selectedRoute ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                            <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center mb-6">
                                <GitBranch size={48} className="text-slate-300" />
                            </div>
                            <p className="text-xl font-bold text-slate-600">Select a Route</p>
                            <p className="text-sm">View and edit stage sequences</p>
                        </div>
                    ) : (
                        <>
                            {/* Editor Header */}
                            <div className="p-6 border-b border-white/50 bg-white/40 backdrop-blur-xl flex justify-between items-start z-20">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <h2 className="text-2xl font-extrabold text-slate-800">{selectedRoute.name}</h2>
                                        <span className="px-2 py-1 rounded-lg bg-brand-green-light/10 text-brand-green-dark text-xs font-mono font-bold border border-brand-green-light/20">
                                            {selectedRoute.code}
                                        </span>
                                    </div>
                                    <p className="text-slate-500 text-sm mt-1">{selectedRoute.description || 'Process definition'}</p>
                                </div>
                                <button
                                    onClick={(e) => handleEditRoute(e, selectedRoute)}
                                    className="p-2.5 bg-white hover:bg-slate-50 text-slate-400 hover:text-brand-green-dark rounded-xl shadow-sm border border-slate-100 transition-colors"
                                >
                                    <Edit size={18} />
                                </button>
                            </div>

                            {/* Canvas */}
                            <div className="flex-1 overflow-y-auto p-10 relative custom-scrollbar">
                                {/* Dot Grid Background */}
                                <div className="absolute inset-0 pointer-events-none opacity-20"
                                    style={{ backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
                                </div>

                                <div className="max-w-3xl mx-auto">
                                    <div className="flex justify-between items-center mb-10">
                                        <h3 className="text-lg font-bold text-slate-700 flex items-center gap-3">
                                            <span className="w-1.5 h-6 bg-brand-green-dark rounded-full" /> Sequence Flow
                                        </h3>
                                        <button
                                            onClick={handleAddStageOpen}
                                            className="px-4 py-2 bg-brand-green-light/10 hover:bg-brand-green-light/20 text-brand-green-dark rounded-xl text-sm font-bold transition-colors flex items-center gap-2"
                                        >
                                            <Plus size={16} /> Add Stage
                                        </button>
                                    </div>

                                    <div className="relative pl-8 border-l-2 border-slate-200 space-y-8 pb-20">
                                        {routeStages.length === 0 ? (
                                            <div className="ml-6 p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center">
                                                <p className="text-slate-400 font-medium">This route has no stages yet.</p>
                                                <button onClick={handleAddStageOpen} className="mt-3 text-brand-green-dark font-bold text-sm hover:underline">Add the first stage</button>
                                            </div>
                                        ) : (
                                            routeStages.map((stage, index) => (
                                                <div key={index} className="relative group">
                                                    {/* Timeline Node */}
                                                    <div className="absolute -left-[41px] top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-brand-green-dark border-[3px] border-white shadow-md z-10 box-content"></div>

                                                    {/* Stage Card */}
                                                    <div className="bg-white/80 hover:bg-white backdrop-blur-sm border border-white/60 p-5 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative">

                                                        {/* Reorder/Delete Controls (Hidden until hover) */}
                                                        <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-x-2 group-hover:translate-x-0">
                                                            <button onClick={() => handleMoveStage(index, 'up')} disabled={index === 0} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 disabled:opacity-30"><ChevronUp size={16} /></button>
                                                            <button onClick={() => handleMoveStage(index, 'down')} disabled={index === routeStages.length - 1} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 disabled:opacity-30"><ChevronDown size={16} /></button>
                                                            <div className="w-px h-4 bg-slate-200 mx-1 self-center" />
                                                            <button onClick={() => handleRemoveStage(index)} className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-500"><Trash2 size={16} /></button>
                                                        </div>

                                                        <div className="flex items-center gap-5">
                                                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-50 to-white shadow-inner border border-slate-100 flex items-center justify-center text-xl font-bold text-slate-300">
                                                                {index + 1}
                                                            </div>
                                                            <div>
                                                                <h4 className="text-lg font-bold text-slate-800">{stage.stage_name}</h4>
                                                                <span className="text-xs font-mono font-bold text-slate-400">{stage.stage_code}</span>

                                                                {/* Chips */}
                                                                <div className="flex flex-wrap gap-2 mt-3">
                                                                    {stage.is_mandatory && (
                                                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-50 text-rose-600 text-[10px] font-bold uppercase tracking-wider border border-rose-100">
                                                                            <ShieldCheck size={12} /> Mandatory
                                                                        </span>
                                                                    )}
                                                                    {stage.is_rework_allowed_here && (
                                                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 text-amber-600 text-[10px] font-bold uppercase tracking-wider border border-amber-100">
                                                                            <AlertTriangle size={12} /> Rework Point
                                                                        </span>
                                                                    )}
                                                                    {stage.requires_photo && (
                                                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-sky-50 text-sky-600 text-[10px] font-bold uppercase tracking-wider border border-sky-100">
                                                                            <Camera size={12} /> Photo
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Floating Action Bar */}
                            <div className="absolute bottom-6 right-6 z-30">
                                <button
                                    onClick={handleSaveSequence}
                                    className="flex items-center gap-2 px-6 py-4 bg-brand-green-dark text-white rounded-2xl font-bold shadow-xl shadow-brand-green-dark/30 hover:bg-brand-green-light hover:scale-105 transition-all"
                                >
                                    <Save size={20} /> Save Flow
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* --- MODALS (Simplified Sheet Style) --- */}

            {/* Route Form Modal */}
            {isRouteFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={() => setIsRouteFormOpen(false)} />
                    <div className="relative w-full max-w-md bg-white/90 backdrop-blur-2xl rounded-[2rem] shadow-2xl p-8 animate-in zoom-in-95">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6">{selectedRoute && selectedRoute.code === routeFormData.code ? 'Edit Route' : 'New Route'}</h2>
                        <form onSubmit={handleSaveRoute} className="space-y-4">
                            <input type="text" placeholder="Route Name" required value={routeFormData.name} onChange={e => setRouteFormData({ ...routeFormData, name: e.target.value })} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-green-light/20 outline-none" />
                            <input type="text" placeholder="Code (e.g. RT-01)" required value={routeFormData.code} onChange={e => setRouteFormData({ ...routeFormData, code: e.target.value.toUpperCase() })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-mono uppercase focus:ring-2 focus:ring-brand-green-light/20 outline-none" />
                            <select required value={routeFormData.work_area_id} onChange={e => setRouteFormData({ ...routeFormData, work_area_id: e.target.value })} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-green-light/20 outline-none">
                                <option value="">Select Work Area</option>
                                {workAreas.map(wa => <option key={wa.id} value={wa.id}>{wa.name}</option>)}
                            </select>
                            <textarea placeholder="Description" value={routeFormData.description} onChange={e => setRouteFormData({ ...routeFormData, description: e.target.value })} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 h-24 resize-none focus:ring-2 focus:ring-brand-green-light/20 outline-none" />

                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setIsRouteFormOpen(false)} className="px-5 py-3 rounded-xl text-slate-500 font-bold hover:bg-slate-100">Cancel</button>
                                <button type="submit" className="px-5 py-3 rounded-xl bg-slate-900 text-white font-bold shadow-lg">Save Route</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Stage Selector Modal */}
            {isAddStageOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={() => setIsAddStageOpen(false)} />
                    <div className="relative w-full max-w-md bg-white/90 backdrop-blur-2xl rounded-[2rem] shadow-2xl p-8 animate-in zoom-in-95">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-800">Add Stage to Flow</h2>
                            <button onClick={() => { setStageFormData(prev => ({ ...prev, work_area_id: selectedRoute?.work_area_id.toString() || '' })); setIsCreateStageOpen(true); }} className="text-sm font-bold text-brand-green-dark hover:underline flex items-center gap-1"><Plus size={14} /> Create New</button>
                        </div>
                        <div className="space-y-4">
                            <select value={selectedStageId} onChange={e => setSelectedStageId(e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-green-light/20 outline-none">
                                <option value="">Select a stage...</option>
                                {availableStages.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                            </select>
                            <div className="flex justify-end gap-3 pt-4">
                                <button onClick={() => setIsAddStageOpen(false)} className="px-5 py-3 rounded-xl text-slate-500 font-bold hover:bg-slate-100">Cancel</button>
                                <button onClick={handleAddStage} disabled={!selectedStageId} className="px-5 py-3 rounded-xl bg-brand-green-dark text-white font-bold shadow-lg disabled:opacity-50">Add</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Create New Stage Modal (Simplified) */}
            {isCreateStageOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-md" onClick={() => setIsCreateStageOpen(false)} />
                    <div className="relative w-full max-w-md bg-white rounded-[2rem] shadow-2xl p-8 animate-in zoom-in-95 border border-white/50">
                        <h2 className="text-xl font-bold text-slate-800 mb-6">Create New Definition</h2>
                        <form onSubmit={handleCreateStage} className="space-y-4">
                            <input type="text" placeholder="Stage Name" required value={stageFormData.name} onChange={e => setStageFormData({ ...stageFormData, name: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-green-light/20" />
                            <input type="text" placeholder="Code (e.g. QC-01)" required value={stageFormData.code} onChange={e => setStageFormData({ ...stageFormData, code: e.target.value.toUpperCase() })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-mono uppercase outline-none focus:ring-2 focus:ring-brand-green-light/20" />

                            <div className="grid grid-cols-2 gap-3 pt-2">
                                <label className="flex items-center gap-2 p-3 border rounded-xl cursor-pointer hover:bg-slate-50">
                                    <input type="checkbox" checked={stageFormData.is_ndt_step} onChange={e => setStageFormData({ ...stageFormData, is_ndt_step: e.target.checked })} className="rounded text-brand-green-dark focus:ring-brand-green-light" />
                                    <span className="text-sm font-bold text-slate-600">NDT Step</span>
                                </label>
                                <label className="flex items-center gap-2 p-3 border rounded-xl cursor-pointer hover:bg-slate-50">
                                    <input type="checkbox" checked={stageFormData.requires_inspector} onChange={e => setStageFormData({ ...stageFormData, requires_inspector: e.target.checked })} className="rounded text-brand-green-dark focus:ring-brand-green-light" />
                                    <span className="text-sm font-bold text-slate-600">Inspector Req.</span>
                                </label>
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setIsCreateStageOpen(false)} className="px-5 py-3 rounded-xl text-slate-500 font-bold hover:bg-slate-100">Cancel</button>
                                <button type="submit" className="px-5 py-3 rounded-xl bg-slate-900 text-white font-bold shadow-lg">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Manage Stages Modal */}
            {isManageStagesOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={() => setIsManageStagesOpen(false)} />
                    <div className="relative w-full max-w-lg bg-white/90 backdrop-blur-2xl rounded-[2rem] shadow-2xl flex flex-col max-h-[80vh] animate-in zoom-in-95">
                        <div className="p-6 border-b border-slate-200/50 flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Master Stages</h2>
                                <p className="text-xs text-slate-500 font-medium">Manage stage definitions</p>
                            </div>
                            <button onClick={() => setIsManageStagesOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto custom-scrollbar space-y-3">
                            {availableStages.length === 0 ? (
                                <div className="text-center py-10 text-slate-400">No stages found</div>
                            ) : (
                                availableStages.map(stage => (
                                    <div key={stage.id} className="flex justify-between items-center p-4 rounded-xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                                        <div>
                                            <h4 className="font-bold text-slate-700">{stage.name}</h4>
                                            <span className="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{stage.code}</span>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteStage(stage)}
                                            className="p-2 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="p-6 border-t border-slate-200/50 bg-slate-50/50 rounded-b-[2rem]">
                            <button
                                onClick={() => { setIsCreateStageOpen(true); }}
                                className="w-full py-3 rounded-xl border border-dashed border-brand-green-light/40 text-brand-green-dark font-bold hover:bg-brand-green-light/10 transition-colors flex items-center justify-center gap-2"
                            >
                                <Plus size={18} /> Create New Definition
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default RoutesPage;