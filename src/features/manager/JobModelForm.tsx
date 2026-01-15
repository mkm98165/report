import React, { useState, useEffect } from 'react';
import { JobModel } from '@/types/jobs';
import api from '@/lib/httpClient';
import { AlertTriangle, ChevronRight, Save } from 'lucide-react';

interface JobModelFormProps {
    model?: JobModel;
    onClose: () => void;
    onSuccess: () => void;
}

interface RouteOption {
    id: number;
    name: string;
    code: string;
}

interface WorkAreaOption {
    id: number;
    name: string;
}

const JobModelForm: React.FC<JobModelFormProps> = ({ model, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        name: '',
        model_code: '',
        component_type: '',
        route_id: '',
        default_work_area_id: ''
    });
    const [routes, setRoutes] = useState<RouteOption[]>([]);
    const [workAreas, setWorkAreas] = useState<WorkAreaOption[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (model) {
            setFormData({
                name: model.name,
                model_code: model.model_code,
                component_type: model.component_type,
                route_id: model.route_id.toString(),
                default_work_area_id: model.default_work_area_id.toString()
            });
        }
        fetchOptions();
    }, [model]);

    const fetchOptions = async () => {
        try {
            const [routesRes, waRes] = await Promise.all([
                api.get('/routes'),
                api.get('/work-areas')
            ]);
            setRoutes(routesRes.data.data);
            setWorkAreas(waRes.data.data);
        } catch (err) {
            console.error("Failed to fetch options", err);
            setError("Failed to load form options");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const payload = {
                ...formData,
                route_id: parseInt(formData.route_id),
                default_work_area_id: parseInt(formData.default_work_area_id)
            };

            if (model) {
                await api.put(`/job-models/${model.id}`, payload);
            } else {
                await api.post('/job-models', payload);
            }
            onSuccess();
        } catch (err: any) {
            console.error("Failed to save model", err);
            setError(err.response?.data?.message || "Failed to save model");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-sm flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                    <AlertTriangle size={16} />
                    {error}
                </div>
            )}

            <div className="space-y-5">
                {/* Name Input */}
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
                        Model Name
                    </label>
                    <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:bg-white transition-all shadow-sm"
                        placeholder="e.g. Arm Standard V2"
                    />
                </div>

                {/* Split Row: Code & Type */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
                            Model Code (Prefix)
                        </label>
                        <input
                            type="text"
                            required
                            maxLength={10}
                            value={formData.model_code}
                            onChange={(e) => setFormData({ ...formData, model_code: e.target.value.toUpperCase() })}
                            className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 font-mono text-center focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 uppercase transition-all"
                            placeholder="ARM"
                        />
                        <p className="text-[10px] text-slate-400 mt-1.5 ml-1">
                            Generates: ARM-{new Date().getFullYear()}...
                        </p>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">
                            Component Type
                        </label>
                        <input
                            type="text"
                            required
                            value={formData.component_type}
                            onChange={(e) => setFormData({ ...formData, component_type: e.target.value })}
                            className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:bg-white transition-all shadow-sm"
                            placeholder="e.g. Structural"
                        />
                    </div>
                </div>

                {/* Routing Selection */}
                <div className="p-5 bg-white/40 border border-white/60 rounded-2xl space-y-4 shadow-sm">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-2">Production Route</label>
                        <div className="relative">
                            <select
                                required
                                value={formData.route_id}
                                onChange={(e) => setFormData({ ...formData, route_id: e.target.value })}
                                className="w-full appearance-none bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 cursor-pointer hover:border-brand-blue/20 transition-colors"
                            >
                                <option value="">Select Process Route</option>
                                {routes.map(r => (
                                    <option key={r.id} value={r.id}>{r.name} ({r.code})</option>
                                ))}
                            </select>
                            <ChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-2">Default Work Area</label>
                        <div className="relative">
                            <select
                                required
                                value={formData.default_work_area_id}
                                onChange={(e) => setFormData({ ...formData, default_work_area_id: e.target.value })}
                                className="w-full appearance-none bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 cursor-pointer hover:border-brand-blue/20 transition-colors"
                            >
                                <option value="">Select Work Area</option>
                                {workAreas.map(wa => (
                                    <option key={wa.id} value={wa.id}>{wa.name}</option>
                                ))}
                            </select>
                            <ChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="pt-6 flex gap-3 border-t border-slate-100">
                <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-6 py-3.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="flex-[2] flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-900 text-white font-bold shadow-lg shadow-brand-green-dark/20 hover:shadow-brand-green-dark/40 hover:scale-[1.02] active:scale-95 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save size={18} />
                            Save Model
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};

export default JobModelForm;