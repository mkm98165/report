import React, { useState, useEffect } from 'react';
import { importJobsJson, importJobsCsv, getJobImportBatches } from './api';
import { JobImportBatchSummary } from '@/types/adminJobs';
import { Link } from 'react-router-dom';
import { UploadCloud, FileJson, FileSpreadsheet, CheckCircle, AlertTriangle, Clock, ArrowRight, RefreshCw, FileText } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassChip } from '@/components/ui/GlassChip';

const AdminJobImportPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'JSON' | 'CSV'>('JSON');
    const [batches, setBatches] = useState<JobImportBatchSummary[]>([]);
    const [loadingBatches, setLoadingBatches] = useState(true);

    useEffect(() => {
        loadBatches();
    }, []);

    const loadBatches = async () => {
        setLoadingBatches(true);
        try {
            const data = await getJobImportBatches();
            setBatches(data);
        } catch (error) {
            console.error("Failed to load batches", error);
        } finally {
            setLoadingBatches(false);
        }
    };

    return (
        <div className="flex flex-col gap-8 pb-8">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-dark">Job Import</h1>
                    <p className="text-neutral-mid">Bulk import jobs via JSON or CSV</p>
                </div>
            </div>

            {/* Import Section */}
            <GlassCard className="p-0 overflow-hidden border-white/50">
                <div className="flex border-b border-sage-deep/10 bg-white/30 backdrop-blur-sm">
                    <button
                        className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 ${activeTab === 'JSON' ? 'bg-white/60 text-sage-dark shadow-inner' : 'text-neutral-mid hover:bg-white/40 hover:text-neutral-dark'}`}
                        onClick={() => setActiveTab('JSON')}
                    >
                        <FileJson size={18} />
                        JSON Import
                    </button>
                    <div className="w-px bg-sage-deep/10"></div>
                    <button
                        className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 ${activeTab === 'CSV' ? 'bg-white/60 text-sage-dark shadow-inner' : 'text-neutral-mid hover:bg-white/40 hover:text-neutral-dark'}`}
                        onClick={() => setActiveTab('CSV')}
                    >
                        <FileSpreadsheet size={18} />
                        CSV Import
                    </button>
                </div>
                <div className="p-8 bg-gradient-to-b from-white/20 to-transparent">
                    {activeTab === 'JSON' ? <JsonImportForm onSuccess={loadBatches} /> : <CsvImportForm onSuccess={loadBatches} />}
                </div>
            </GlassCard>

            {/* Recent Batches */}
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-neutral-dark flex items-center gap-2">
                        <Clock size={20} className="text-sage-dark" />
                        Recent Import Batches
                    </h2>
                    <GlassButton size="sm" variant="ghost" onClick={loadBatches} className="text-neutral-mid hover:text-sage-dark">
                        <RefreshCw size={16} className={loadingBatches ? 'animate-spin' : ''} />
                    </GlassButton>
                </div>

                <div className="overflow-hidden rounded-2xl border border-white/50 shadow-sm bg-white/30 backdrop-blur-md overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[800px]">
                        <thead className="bg-white/50 text-neutral-dark font-semibold border-b border-sage-deep/10">
                            <tr>
                                <th className="px-6 py-4">Batch ID</th>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4 text-center">Progress</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sage-deep/5">
                            {loadingBatches ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center">
                                        <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-sage-deep"></div>
                                    </td>
                                </tr>
                            ) : batches.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-neutral-mid">
                                        No import batches found.
                                    </td>
                                </tr>
                            ) : (
                                batches.map(batch => (
                                    <tr key={batch.id} className="hover:bg-white/40 transition-colors group">
                                        <td className="px-6 py-4 font-mono text-neutral-dark font-medium">#{batch.id}</td>
                                        <td className="px-6 py-4 text-neutral-mid">{new Date(batch.created_at).toLocaleString()}</td>
                                        <td className="px-6 py-4 text-neutral-dark">{batch.created_by_name}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex justify-between text-xs text-neutral-mid">
                                                    <span>{batch.success_count} Success</span>
                                                    <span>{batch.error_count} Errors</span>
                                                </div>
                                                <div className="h-2 w-full bg-neutral-200/50 rounded-full overflow-hidden">
                                                    <div className="h-full flex">
                                                        <div style={{ width: `${(batch.success_count / batch.total_records) * 100}%` }} className="bg-green-400/80"></div>
                                                        <div style={{ width: `${(batch.error_count / batch.total_records) * 100}%` }} className="bg-red-400/80"></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <GlassChip size="sm" className={`
                                                ${batch.status === 'PROCESSED' ? 'bg-green-100 text-green-700 border-green-200' :
                                                    batch.status === 'FAILED' ? 'bg-red-100 text-red-700 border-red-200' :
                                                        'bg-amber-100 text-amber-700 border-amber-200'}
                                            `}>
                                                {batch.status}
                                            </GlassChip>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link
                                                to={`/admin/jobs/import/batches/${batch.id}`}
                                                className="inline-flex items-center gap-1 text-sage-dark font-medium hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                Details <ArrowRight size={14} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const JsonImportForm = ({ onSuccess }: { onSuccess: () => void }) => {
    const [jsonContent, setJsonContent] = useState('');
    const [validateOnly, setValidateOnly] = useState(false);
    const [onDuplicate, setOnDuplicate] = useState<'ERROR' | 'SKIP' | 'UPDATE'>('ERROR');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    const handleImport = async () => {
        setLoading(true);
        setResult(null);
        try {
            let parsed;
            try {
                parsed = JSON.parse(jsonContent);
            } catch (e) {
                alert("Invalid JSON format");
                setLoading(false);
                return;
            }

            const payload = {
                validate_only: validateOnly,
                on_duplicate: onDuplicate,
                jobs: Array.isArray(parsed) ? parsed : parsed.jobs || []
            };

            const res = await importJobsJson(payload);
            setResult(res);
            if (!validateOnly && res.status === 'success') {
                onSuccess();
                setJsonContent('');
            }
        } catch (error: any) {
            console.error("Import failed", error);
            setResult({ status: 'error', message: error.response?.data?.message || 'Import failed' });
        } finally {
            setLoading(false);
        }
    };

    const exampleJson = `[
  {
    "job_number": "JOB-2025-001",
    "work_area_code": "ARM",
    "route_code": "ARM_STD",
    "customer": "Client A",
    "priority": "HIGH"
  }
]`;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-neutral-dark mb-2">JSON Payload</label>
                    <textarea
                        value={jsonContent}
                        onChange={(e) => setJsonContent(e.target.value)}
                        rows={12}
                        className="w-full bg-white/50 text-neutral-dark font-mono text-sm rounded-xl p-4 border border-sage-warm/30 focus:outline-none focus:ring-2 focus:ring-sage-deep/50 placeholder:text-neutral-mid/50 custom-scrollbar resize-none"
                        placeholder="Paste your JSON array here..."
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-dark mb-2">Example Structure</label>
                    <div className="bg-neutral-dark/5 text-neutral-mid font-mono text-xs rounded-xl p-4 border border-neutral-dark/10 overflow-auto h-[300px] custom-scrollbar">
                        <pre>{exampleJson}</pre>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 p-4 bg-white/40 rounded-xl border border-white/50">
                <label className="flex items-center space-x-2 text-neutral-dark cursor-pointer select-none">
                    <input
                        type="checkbox"
                        checked={validateOnly}
                        onChange={(e) => setValidateOnly(e.target.checked)}
                        className="w-4 h-4 rounded border-sage-deep/30 text-sage-dark focus:ring-sage-deep/50"
                    />
                    <span className="font-medium">Validate Only</span>
                </label>

                <div className="flex items-center space-x-2">
                    <span className="text-neutral-mid text-sm">On Duplicate:</span>
                    <select
                        value={onDuplicate}
                        onChange={(e) => setOnDuplicate(e.target.value as any)}
                        className="bg-white/60 text-neutral-dark text-sm rounded-lg px-3 py-1.5 border border-sage-warm/30 focus:outline-none focus:ring-2 focus:ring-sage-deep/50"
                    >
                        <option value="ERROR">Error (Stop)</option>
                        <option value="SKIP">Skip Existing</option>
                        <option value="UPDATE">Update Existing</option>
                    </select>
                </div>

                <GlassButton
                    variant="primary"
                    onClick={handleImport}
                    disabled={loading || !jsonContent}
                    className="ml-auto flex items-center gap-2 shadow-lg shadow-sage-warm/20"
                >
                    {loading ? <RefreshCw className="animate-spin" size={18} /> : validateOnly ? <CheckCircle size={18} /> : <UploadCloud size={18} />}
                    {loading ? 'Processing...' : validateOnly ? 'Validate JSON' : 'Import JSON'}
                </GlassButton>
            </div>

            {result && (
                <div className={`p-4 rounded-xl border flex items-start gap-3 animate-in fade-in slide-in-from-top-2 ${result.status === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                    {result.status === 'success' ? <CheckCircle className="shrink-0 mt-0.5" /> : <AlertTriangle className="shrink-0 mt-0.5" />}
                    <div>
                        <p className="font-bold">{result.message}</p>
                        {result.data && (
                            <div className="mt-2 text-sm opacity-90 flex gap-4">
                                <span className="font-medium">Total: {result.data.total_processed}</span>
                                <span className="text-green-700 font-medium">Success: {result.data.success_count}</span>
                                <span className="text-red-700 font-medium">Errors: {result.data.error_count}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const CsvImportForm = ({ onSuccess }: { onSuccess: () => void }) => {
    const [file, setFile] = useState<File | null>(null);
    const [validateOnly, setValidateOnly] = useState(false);
    const [onDuplicate, setOnDuplicate] = useState<'ERROR' | 'SKIP' | 'UPDATE'>('ERROR');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [dragActive, setDragActive] = useState(false);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const droppedFile = e.dataTransfer.files[0];
            if (droppedFile.type === "text/csv" || droppedFile.name.endsWith('.csv')) {
                setFile(droppedFile);
            } else {
                alert("Please upload a valid CSV file.");
            }
        }
    };

    const handleImport = async () => {
        if (!file) return;
        setLoading(true);
        setResult(null);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('validate_only', validateOnly.toString());
        formData.append('on_duplicate', onDuplicate);

        try {
            const res = await importJobsCsv(formData);
            setResult(res);
            if (!validateOnly && res.status === 'success') {
                onSuccess();
                setFile(null);
            }
        } catch (error: any) {
            console.error("Import failed", error);
            setResult({ status: 'error', message: error.response?.data?.message || 'Import failed' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div
                className={`
                    relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer
                    ${dragActive
                        ? 'border-sage-dark bg-sage-warm/20 scale-[1.01]'
                        : file
                            ? 'border-sage-deep/30 bg-white/40'
                            : 'border-neutral-300 bg-white/20 hover:border-sage-warm/50 hover:bg-white/30'
                    }
                `}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    accept=".csv"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="csv-upload"
                />
                <label htmlFor="csv-upload" className="cursor-pointer w-full h-full flex flex-col items-center justify-center">
                    {file ? (
                        <div className="animate-in zoom-in-50 duration-300">
                            <div className="w-16 h-16 bg-sage-warm/20 rounded-full flex items-center justify-center text-sage-dark mb-4 mx-auto">
                                <FileText size={32} />
                            </div>
                            <p className="text-lg font-bold text-neutral-dark">{file.name}</p>
                            <p className="text-sm text-neutral-mid mt-1">{(file.size / 1024).toFixed(2)} KB</p>
                            <button
                                onClick={(e) => { e.preventDefault(); setFile(null); }}
                                className="mt-4 text-xs font-bold text-red-500 hover:underline"
                            >
                                Remove File
                            </button>
                        </div>
                    ) : (
                        <div>
                            <div className="w-16 h-16 bg-white/50 rounded-full flex items-center justify-center text-neutral-mid mb-4 mx-auto group-hover:text-sage-dark transition-colors">
                                <UploadCloud size={32} />
                            </div>
                            <p className="text-lg font-bold text-neutral-dark">Click to upload or drag and drop</p>
                            <p className="text-sm text-neutral-mid mt-2">CSV files only. Max 5MB.</p>
                            <div className="mt-4 text-xs text-neutral-mid/70 bg-white/30 px-3 py-1 rounded-full inline-block">
                                Supported columns: job_number, work_area_code, route_code, customer, priority...
                            </div>
                        </div>
                    )}
                </label>
            </div>

            <div className="flex flex-wrap items-center gap-6 p-4 bg-white/40 rounded-xl border border-white/50">
                <label className="flex items-center space-x-2 text-neutral-dark cursor-pointer select-none">
                    <input
                        type="checkbox"
                        checked={validateOnly}
                        onChange={(e) => setValidateOnly(e.target.checked)}
                        className="w-4 h-4 rounded border-sage-deep/30 text-sage-dark focus:ring-sage-deep/50"
                    />
                    <span className="font-medium">Validate Only</span>
                </label>

                <div className="flex items-center space-x-2">
                    <span className="text-neutral-mid text-sm">On Duplicate:</span>
                    <select
                        value={onDuplicate}
                        onChange={(e) => setOnDuplicate(e.target.value as any)}
                        className="bg-white/60 text-neutral-dark text-sm rounded-lg px-3 py-1.5 border border-sage-warm/30 focus:outline-none focus:ring-2 focus:ring-sage-deep/50"
                    >
                        <option value="ERROR">Error (Stop)</option>
                        <option value="SKIP">Skip Existing</option>
                        <option value="UPDATE">Update Existing</option>
                    </select>
                </div>

                <GlassButton
                    variant="primary"
                    onClick={handleImport}
                    disabled={loading || !file}
                    className="ml-auto flex items-center gap-2 shadow-lg shadow-sage-warm/20"
                >
                    {loading ? <RefreshCw className="animate-spin" size={18} /> : validateOnly ? <CheckCircle size={18} /> : <UploadCloud size={18} />}
                    {loading ? 'Processing...' : validateOnly ? 'Validate CSV' : 'Import CSV'}
                </GlassButton>
            </div>

            {result && (
                <div className={`p-4 rounded-xl border flex items-start gap-3 animate-in fade-in slide-in-from-top-2 ${result.status === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                    {result.status === 'success' ? <CheckCircle className="shrink-0 mt-0.5" /> : <AlertTriangle className="shrink-0 mt-0.5" />}
                    <div>
                        <p className="font-bold">{result.message}</p>
                        {result.data && (
                            <div className="mt-2 text-sm opacity-90 flex gap-4">
                                <span className="font-medium">Total: {result.data.total_processed}</span>
                                <span className="text-green-700 font-medium">Success: {result.data.success_count}</span>
                                <span className="text-red-700 font-medium">Errors: {result.data.error_count}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminJobImportPage;
