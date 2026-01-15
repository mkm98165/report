import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createJob, getRoutes, getWorkAreas } from './api';
import { JobCreateRequest } from '@/types/adminJobs';

const AdminJobCreatePage: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [workAreas, setWorkAreas] = useState<any[]>([]);
    const [routes, setRoutes] = useState<any[]>([]);

    const [formData, setFormData] = useState<JobCreateRequest>({
        job_number: '',
        work_area_id: 0,
        route_id: 0,
        planned_date: '',
        customer: '',
        priority: 'NORMAL',
        external_ref: '',
        remarks: '',
        part_number: ''
    });

    useEffect(() => {
        const loadMasterData = async () => {
            try {
                const waData = await getWorkAreas();
                setWorkAreas(waData);
                if (waData.length > 0) {
                    setFormData(prev => ({ ...prev, work_area_id: waData[0].id }));
                }
            } catch (err) {
                console.error("Failed to load work areas", err);
            }
        };
        loadMasterData();
    }, []);

    useEffect(() => {
        const loadRoutes = async () => {
            if (!formData.work_area_id) return;
            try {
                const routesData = await getRoutes(formData.work_area_id);
                setRoutes(routesData);
                if (routesData.length > 0) {
                    setFormData(prev => ({ ...prev, route_id: routesData[0].id }));
                } else {
                    setFormData(prev => ({ ...prev, route_id: 0 }));
                }
            } catch (err) {
                console.error("Failed to load routes", err);
            }
        };
        loadRoutes();
    }, [formData.work_area_id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await createJob({
                ...formData,
                work_area_id: Number(formData.work_area_id),
                route_id: Number(formData.route_id)
            });
            navigate('/admin/jobs');
        } catch (error) {
            console.error("Failed to create job", error);
            alert("Failed to create job. Please check inputs.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold text-white mb-6">Create New Job</h1>
            <form onSubmit={handleSubmit} className="bg-slate-800 p-6 rounded-lg border border-slate-700 space-y-4">

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Job Number *</label>
                        <input
                            type="text"
                            name="job_number"
                            value={formData.job_number}
                            onChange={handleChange}
                            required
                            className="w-full bg-slate-700 text-white rounded p-2 border border-slate-600 focus:border-blue-500 outline-none"
                            placeholder="e.g. JOB-2025-001"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Customer</label>
                        <input
                            type="text"
                            name="customer"
                            value={formData.customer}
                            onChange={handleChange}
                            className="w-full bg-slate-700 text-white rounded p-2 border border-slate-600 focus:border-blue-500 outline-none"
                            placeholder="Client Name"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Work Area *</label>
                        <select
                            name="work_area_id"
                            value={formData.work_area_id}
                            onChange={handleChange}
                            required
                            className="w-full bg-slate-700 text-white rounded p-2 border border-slate-600 focus:border-blue-500 outline-none"
                        >
                            {workAreas.map(wa => (
                                <option key={wa.id} value={wa.id}>{wa.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Route *</label>
                        <select
                            name="route_id"
                            value={formData.route_id}
                            onChange={handleChange}
                            required
                            className="w-full bg-slate-700 text-white rounded p-2 border border-slate-600 focus:border-blue-500 outline-none"
                            disabled={routes.length === 0}
                        >
                            {routes.map(r => (
                                <option key={r.id} value={r.id}>{r.code} - {r.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Planned Date</label>
                        <input
                            type="date"
                            name="planned_date"
                            value={formData.planned_date}
                            onChange={handleChange}
                            className="w-full bg-slate-700 text-white rounded p-2 border border-slate-600 focus:border-blue-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Priority</label>
                        <select
                            name="priority"
                            value={formData.priority}
                            onChange={handleChange}
                            className="w-full bg-slate-700 text-white rounded p-2 border border-slate-600 focus:border-blue-500 outline-none"
                        >
                            <option value="LOW">Low</option>
                            <option value="NORMAL">Normal</option>
                            <option value="HIGH">High</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Part Number</label>
                        <input
                            type="text"
                            name="part_number"
                            value={formData.part_number}
                            onChange={handleChange}
                            className="w-full bg-slate-700 text-white rounded p-2 border border-slate-600 focus:border-blue-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">External Ref</label>
                        <input
                            type="text"
                            name="external_ref"
                            value={formData.external_ref}
                            onChange={handleChange}
                            className="w-full bg-slate-700 text-white rounded p-2 border border-slate-600 focus:border-blue-500 outline-none"
                            placeholder="ERP Order #"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Remarks</label>
                    <textarea
                        name="remarks"
                        value={formData.remarks}
                        onChange={handleChange}
                        rows={3}
                        className="w-full bg-slate-700 text-white rounded p-2 border border-slate-600 focus:border-blue-500 outline-none"
                    />
                </div>

                <div className="flex justify-end pt-4">
                    <button
                        type="button"
                        onClick={() => navigate('/admin/jobs')}
                        className="px-4 py-2 text-slate-300 hover:text-white mr-4"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className={`px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium transition-colors ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {loading ? 'Creating...' : 'Create Job'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AdminJobCreatePage;
