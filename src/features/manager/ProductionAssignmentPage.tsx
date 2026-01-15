import React, { useState, useEffect } from 'react';
import { Calendar, Layers, Hash, Package, Save, RefreshCw, ChevronRight, Check, Factory, Box, ClipboardList } from 'lucide-react';
import api from '@/lib/httpClient';
import { JobModel } from '@/types/jobs';

interface WorkAreaOption {
    id: number;
    name: string;
    code: string;
}

const ProductionAssignmentPage: React.FC = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        production_date: new Date().toISOString().split('T')[0],
        work_area_id: '',
        work_line_id: '',
        job_model_id: '',
        quantity: 1
    });

    const [serialNumbers, setSerialNumbers] = useState<{ serial: string; isDummy: boolean }[]>([{ serial: '', isDummy: false }]);
    const [workAreas, setWorkAreas] = useState<WorkAreaOption[]>([]);
    const [workLines, setWorkLines] = useState<any[]>([]);
    const [allJobModels, setAllJobModels] = useState<JobModel[]>([]);
    const [filteredJobModels, setFilteredJobModels] = useState<JobModel[]>([]);

    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [preview, setPreview] = useState<any[]>([]);

    useEffect(() => {
        fetchOptions();
    }, []);

    // Cascade: Work Area -> Work Lines & Job Models
    useEffect(() => {
        if (formData.work_area_id) {
            fetchWorkLines(formData.work_area_id);
            const models = allJobModels.filter(m => m.default_work_area_id.toString() === formData.work_area_id);
            setFilteredJobModels(models);
        } else {
            setWorkLines([]);
            setFilteredJobModels([]);
        }
    }, [formData.work_area_id, allJobModels]);

    // Update serial numbers array when quantity changes
    useEffect(() => {
        setSerialNumbers(prev => {
            const newSerials = [...prev];
            if (formData.quantity > prev.length) {
                for (let i = prev.length; i < formData.quantity; i++) {
                    newSerials.push({ serial: '', isDummy: false });
                }
            } else if (formData.quantity < prev.length) {
                newSerials.length = formData.quantity;
            }
            return newSerials;
        });
    }, [formData.quantity]);

    const fetchOptions = async () => {
        try {
            const [waRes, modelsRes] = await Promise.all([
                api.get('/work-areas'),
                api.get('/job-models')
            ]);
            setWorkAreas(waRes.data.data);
            setAllJobModels(modelsRes.data.data);
        } catch (err) {
            console.error("Failed to fetch options", err);
        }
    };

    const fetchWorkLines = async (workAreaId: string) => {
        try {
            const res = await api.get(`/work-lines?work_area_id=${workAreaId}`);
            setWorkLines(res.data.data);
        } catch (err) {
            console.error("Failed to fetch work lines", err);
        }
    };

    const handleSerialChange = (index: number, value: string) => {
        const newSerials = [...serialNumbers];
        newSerials[index] = { ...newSerials[index], serial: value };
        setSerialNumbers(newSerials);
    };

    const handleDummyChange = (index: number, isDummy: boolean) => {
        const newSerials = [...serialNumbers];
        newSerials[index] = { ...newSerials[index], isDummy };
        setSerialNumbers(newSerials);
    };

    const handleGeneratePreview = () => {
        if (!formData.job_model_id || !formData.production_date || !formData.work_line_id) return;

        const model = allJobModels.find(m => m.id === parseInt(formData.job_model_id));
        const line = workLines.find(l => l.id === parseInt(formData.work_line_id));
        if (!model || !line) return;

        const dateCompact = formData.production_date.replace(/-/g, '');
        const items = [];

        for (let i = 0; i < formData.quantity; i++) {
            const item = serialNumbers[i] || { serial: '????', isDummy: false };
            items.push({
                index: i + 1,
                job_number: `${model.model_code}-${dateCompact}-${line.code}-${item.serial}`,
                model_name: model.name,
                line: line.name,
                is_dummy: item.isDummy
            });
        }
        setPreview(items);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (serialNumbers.some(s => !s.serial.trim())) {
            setError("Please enter all serial numbers");
            return;
        }

        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        try {
            const payload = {
                ...formData,
                work_area_id: parseInt(formData.work_area_id),
                work_line_id: parseInt(formData.work_line_id),
                job_model_id: parseInt(formData.job_model_id),
                quantity: parseInt(formData.quantity as any),
                serial_numbers: serialNumbers.map(s => ({ serial: s.serial, is_dummy: s.isDummy }))
            };

            const response = await api.post('/production-jobs/assign', payload);
            setSuccessMessage(response.data.message);
            setPreview([]);
            setFormData(prev => ({ ...prev, quantity: 1, job_model_id: '' }));
            setSerialNumbers([{ serial: '', isDummy: false }]);
        } catch (err: any) {
            console.error("Assignment failed", err);
            setError(err.response?.data?.message || "Failed to assign jobs");
        } finally {
            setLoading(false);
        }
    };

    const handleAreaSelect = (id: string) => {
        setFormData(prev => ({ ...prev, work_area_id: id, work_line_id: '' }));
        setStep(2);
    };

    const handleLineSelect = (id: string) => {
        setFormData(prev => ({ ...prev, work_line_id: id }));
        setStep(3);
    };

    return (
        <div className="relative w-full min-h-full pb-12 p-6 md:p-10 font-sans selection:bg-brand-green-light/30">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[10%] right-[-5%] w-[500px] h-[500px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            <div className="max-w-5xl mx-auto space-y-10">
                {/* Header */}
                <div className="text-center md:text-left">
                    <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Production Assignment</h1>
                    <p className="text-slate-500 mt-2 font-medium">Schedule jobs to production lines</p>
                </div>

                {/* Progress Stepper */}
                <div className="relative flex justify-between items-center max-w-2xl mx-auto md:mx-0">
                    <div className="absolute top-1/2 left-0 w-full h-1 bg-white/40 -z-10 rounded-full"></div>
                    <div className={`absolute top-1/2 left-0 h-1 bg-brand-green-dark -z-10 rounded-full transition-all duration-500 ease-out`}
                        style={{ width: `${((step - 1) / 2) * 100}%` }}></div>

                    {[1, 2, 3].map((s) => (
                        <div key={s} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 shadow-lg ${step >= s ? 'bg-brand-green-dark text-white scale-110 shadow-brand-green-dark/30' : 'bg-white text-slate-300 shadow-sm'
                            }`}>
                            {step > s ? <Check size={20} strokeWidth={3} /> : s}
                        </div>
                    ))}
                </div>

                {/* Step 1: Select Work Area */}
                <div className={`transition-all duration-500 ${step === 1 ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-[-20px] hidden'}`}>
                    <h2 className="text-2xl font-bold text-slate-800 mb-6">Select Work Area</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {workAreas.map(wa => (
                            <div
                                key={wa.id}
                                onClick={() => handleAreaSelect(wa.id.toString())}
                                className="group relative p-8 bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2rem] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col items-center text-center overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-brand-green-light/5 to-brand-blue/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="w-20 h-20 rounded-full bg-white shadow-inner flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                    <Factory size={36} className="text-brand-green-dark" strokeWidth={1.5} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800">{wa.name}</h3>
                                <p className="text-slate-500 text-sm mt-1">{wa.code}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Step 2: Select Work Line */}
                {step === 2 && (
                    <div className="animate-in slide-in-from-right-8 fade-in duration-500">
                        <div className="flex items-center gap-4 mb-6">
                            <button onClick={() => setStep(1)} className="p-2 bg-white/50 hover:bg-white rounded-full text-slate-500 hover:text-brand-green-dark transition-all shadow-sm">
                                <ChevronRight className="rotate-180" size={20} />
                            </button>
                            <h2 className="text-2xl font-bold text-slate-800">Select Production Line</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {workLines.map(wl => (
                                <div
                                    key={wl.id}
                                    onClick={() => handleLineSelect(wl.id.toString())}
                                    className="group relative p-6 bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2rem] shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all cursor-pointer overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <div className="w-8 h-8 bg-brand-green-dark rounded-full flex items-center justify-center text-white shadow-lg">
                                            <ChevronRight size={16} />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-14 h-14 rounded-2xl bg-brand-green-light/10 flex items-center justify-center text-brand-green-dark">
                                            <Layers size={24} />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-800">{wl.name}</h3>
                                            <span className="text-xs font-mono font-bold text-slate-400 bg-white/50 px-2 py-1 rounded-lg">{wl.code}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 w-fit px-3 py-1.5 rounded-full border border-emerald-100">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                        Operational
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Step 3: Assign Jobs */}
                {step === 3 && (
                    <div className="animate-in slide-in-from-right-8 fade-in duration-500">
                        <div className="flex items-center gap-4 mb-6">
                            <button onClick={() => setStep(2)} className="p-2 bg-white/50 hover:bg-white rounded-full text-slate-500 hover:text-brand-green-dark transition-all shadow-sm">
                                <ChevronRight className="rotate-180" size={20} />
                            </button>
                            <h2 className="text-2xl font-bold text-slate-800">Job Configuration</h2>
                        </div>

                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                            {/* Assignment Form */}
                            <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-[2.5rem] p-8 shadow-xl">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Production Date</label>
                                        <div className="relative">
                                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input
                                                type="date"
                                                required
                                                value={formData.production_date}
                                                onChange={(e) => setFormData({ ...formData, production_date: e.target.value })}
                                                className="w-full bg-white/50 border border-slate-200 rounded-xl pl-12 pr-4 py-3.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:bg-white transition-all"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Job Model</label>
                                        <div className="relative">
                                            <Box className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <select
                                                required
                                                value={formData.job_model_id}
                                                onChange={(e) => setFormData({ ...formData, job_model_id: e.target.value })}
                                                className="w-full bg-white/50 border border-slate-200 rounded-xl pl-12 pr-10 py-3.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:bg-white transition-all appearance-none cursor-pointer"
                                            >
                                                <option value="">Select Model</option>
                                                {filteredJobModels.map(m => (
                                                    <option key={m.id} value={m.id}>{m.name} ({m.model_code})</option>
                                                ))}
                                            </select>
                                            <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" size={16} />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Quantity</label>
                                        <div className="flex gap-3">
                                            <div className="relative flex-1">
                                                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                <input
                                                    type="number"
                                                    required
                                                    min="1"
                                                    max="50"
                                                    value={formData.quantity}
                                                    onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
                                                    className="w-full bg-white/50 border border-slate-200 rounded-xl pl-12 pr-4 py-3.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:bg-white transition-all"
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleGeneratePreview}
                                                className="px-4 bg-brand-green-light/10 hover:bg-brand-green-light/20 text-brand-green-dark rounded-xl transition-colors shadow-sm border border-brand-green-light/20"
                                                title="Generate Preview"
                                            >
                                                <RefreshCw size={20} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-slate-100">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 mb-3 block">Serial Numbers</label>
                                        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                            {Array.from({ length: formData.quantity }).map((_, idx) => (
                                                <div key={idx} className="flex items-center gap-3 group">
                                                    <span className="text-slate-400 font-mono text-sm w-6 text-right opacity-50 group-hover:opacity-100 transition-opacity">
                                                        {(idx + 1).toString().padStart(2, '0')}
                                                    </span>
                                                    <input
                                                        type="text"
                                                        required
                                                        placeholder={`Serial #${idx + 1}`}
                                                        value={serialNumbers[idx]?.serial || ''}
                                                        onChange={(e) => handleSerialChange(idx, e.target.value)}
                                                        className="flex-1 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm font-mono text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 transition-all placeholder:text-slate-300"
                                                    />
                                                    <label className="flex items-center gap-2 cursor-pointer bg-white border border-slate-200 px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                                                        <input
                                                            type="checkbox"
                                                            checked={serialNumbers[idx]?.isDummy || false}
                                                            onChange={(e) => handleDummyChange(idx, e.target.checked)}
                                                            className="w-4 h-4 rounded text-brand-green-dark focus:ring-brand-green-light/20"
                                                        />
                                                        <span className="text-xs font-bold text-slate-500 uppercase">Is Dummy?</span>
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {error && (
                                        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-sm font-medium animate-in fade-in slide-in-from-top-2">
                                            {error}
                                        </div>
                                    )}

                                    {successMessage && (
                                        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl text-sm font-medium animate-in fade-in slide-in-from-top-2 flex items-center gap-2">
                                            <Check size={16} /> {successMessage}
                                        </div>
                                    )}
                                </form>
                            </div>

                            {/* Preview Panel */}
                            <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2.5rem] p-8 shadow-xl flex flex-col h-full">
                                <h3 className="text-lg font-bold text-slate-700 mb-6 flex items-center gap-2">
                                    <ClipboardList size={20} className="text-brand-blue" /> Assignment Preview
                                </h3>

                                {preview.length > 0 ? (
                                    <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar flex-1">
                                        {preview.map((item) => (
                                            <div key={item.index} className="bg-white/60 p-4 rounded-2xl border border-white/50 flex justify-between items-center shadow-sm">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-brand-green-light/10 flex items-center justify-center text-brand-green-dark font-bold text-sm shadow-inner">
                                                        {item.index}
                                                    </div>
                                                    <div>
                                                        <div className="font-mono font-bold text-slate-800 text-sm tracking-tight flex items-center gap-2">
                                                            {item.job_number}
                                                            {item.is_dummy && (
                                                                <span className="bg-amber-100 text-amber-600 text-[10px] px-1.5 py-0.5 rounded border border-amber-200">DUMMY</span>
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-slate-500 font-medium">{item.model_name}</div>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">
                                                    {item.line}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl bg-white/20">
                                        <Package size={48} className="mb-4 opacity-50" />
                                        <p className="font-medium">Ready to Generate</p>
                                        <p className="text-sm mt-1 text-slate-400/80">Fill details and click refresh</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Sticky Action Footer */}
                        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-xl border-t border-white/50 z-50 flex justify-end gap-4 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] md:pl-72">
                            <button
                                onClick={() => setStep(1)}
                                className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="px-8 py-3 rounded-xl bg-slate-900 text-white font-bold shadow-lg shadow-brand-green-dark/20 hover:shadow-brand-green-dark/40 hover:scale-105 active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Assigning...
                                    </>
                                ) : (
                                    <>
                                        <Save size={18} /> Confirm Assignment
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}
                {/* Spacer for sticky footer */}
                <div className="h-48" aria-hidden="true" />
            </div>
        </div>
    );
};

export default ProductionAssignmentPage;