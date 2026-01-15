
import React, { useState, useEffect } from 'react';
import { Download, Search, FileText, Filter, Printer, Calendar } from 'lucide-react';
import {
    getWorkAreas,
    getWorkLines,
    exportDailyRegister,
    previewChecksheetData,
    exportChecksheetPDF
} from '@/features/manager/api';

// Local interface if not shared
interface WorkArea {
    id: number;
    code: string;
    name: string;
}

interface WorkLine {
    id: number;
    name: string;
    work_area_id: number;
}

const ChecklistTemplatesPage: React.FC = () => {
    // State
    const [workAreas, setWorkAreas] = useState<WorkArea[]>([]);
    const [workLines, setWorkLines] = useState<WorkLine[]>([]);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    // Filters
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [selectedWorkArea, setSelectedWorkArea] = useState<string>('all');
    const [selectedWorkLine, setSelectedWorkLine] = useState<string>('all');

    // Data
    const [previewData, setPreviewData] = useState<any[]>([]);
    const [previewCount, setPreviewCount] = useState<number>(0);
    const [isLoading, setIsLoading] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    // Initial Load
    useEffect(() => {
        loadMasterData();
    }, []);

    // Watch Work Area Change
    useEffect(() => {
        if (selectedWorkArea !== 'all') {
            loadWorkLines(Number(selectedWorkArea));
        } else {
            setWorkLines([]);
            setSelectedWorkLine('all');
        }
    }, [selectedWorkArea]);

    const loadMasterData = async () => {
        try {
            const areas = await getWorkAreas();
            setWorkAreas(areas);
            // Default to first area if available to encourage selection
            if (areas && areas.length > 0) {
                // Optional: Default to first area? No, let user choose.
            }
        } catch (error: any) {
            console.error("Failed to load work areas", error);
            setErrorMsg(`Failed to load work areas: ${error.message || 'Unknown error'}`);
        }
    };

    const loadWorkLines = async (areaId: number) => {
        try {
            const lines = await getWorkLines(areaId);
            setWorkLines(lines);
        } catch (error) {
            console.error("Failed to load work lines", error);
        }
    };

    const handlePreview = async () => {
        setIsLoading(true);
        setErrorMsg(null);
        try {
            const result = await previewChecksheetData({
                date: selectedDate,
                work_area_id: selectedWorkArea,
                work_line_id: selectedWorkLine
            });
            setPreviewData(result.data);
            setPreviewCount(result.count);
        } catch (error: any) {
            console.error("Failed to preview data", error);
            setErrorMsg("Failed to load preview data");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownloadPDF = async () => {
        setIsExporting(true);
        try {
            const response = await exportChecksheetPDF({
                date: selectedDate,
                work_area_id: selectedWorkArea,
                work_line_id: selectedWorkLine
            });

            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `CHECKSHEET_${selectedDate}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error: any) {
            console.error("Failed to download PDF", error);
            const msg = error.response?.data?.message || "Failed to download PDF";
            alert(msg);
        } finally {
            setIsExporting(false);
        }
    };



    return (
        <div className="relative min-h-screen pb-20 p-6 md:p-10 font-sans selection:bg-brand-green-light/30">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-10%] left-[-10%] w-[700px] h-[700px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[10%] right-[-5%] w-[600px] h-[600px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            {/* Header Section */}
            <div className="mb-10">
                <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Checklist Reports</h1>
                <p className="text-slate-500 mt-2 font-medium">Generate and export daily compliance checks</p>
            </div>

            {errorMsg && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2">
                    <span className="font-bold">Error:</span> {errorMsg}
                </div>
            )}

            <div className="flex flex-col lg:flex-row gap-8">

                {/* Left Pane: Controls */}
                <div className="lg:w-1/3 space-y-6">
                    {/* Filters Card */}
                    <div className="bg-white/60 backdrop-blur-xl border border-white/60 p-6 rounded-[2rem] shadow-xl shadow-slate-200/50">
                        <div className="flex items-center gap-2 mb-6 text-slate-700 font-bold text-lg">
                            <Filter size={20} className="text-brand-blue" /> Report Criteria
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-bold text-slate-500 mb-2 pl-1">Select Date</label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        className="w-full bg-white border border-slate-200 text-slate-800 font-medium rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-green-light/20 outline-none"
                                        value={selectedDate}
                                        onChange={(e) => setSelectedDate(e.target.value)}
                                    />
                                    <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-500 mb-2 pl-1">Work Area</label>
                                <select
                                    className="w-full bg-white border border-slate-200 text-slate-800 font-medium rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-green-light/20 outline-none appearance-none"
                                    value={selectedWorkArea}
                                    onChange={(e) => setSelectedWorkArea(e.target.value)}
                                >
                                    <option value="all">All Areas</option>
                                    {workAreas.map(wa => (
                                        <option key={wa.id} value={wa.id}>{wa.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-500 mb-2 pl-1">Work Line</label>
                                <select
                                    className="w-full bg-white border border-slate-200 text-slate-800 font-medium rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-green-light/20 outline-none appearance-none disabled:bg-slate-50 disabled:text-slate-400"
                                    value={selectedWorkLine}
                                    onChange={(e) => setSelectedWorkLine(e.target.value)}
                                    disabled={selectedWorkArea === 'all'}
                                >
                                    <option value="all">All Lines</option>
                                    {workLines.map(wl => (
                                        <option key={wl.id} value={wl.id}>{wl.name}</option>
                                    ))}
                                </select>
                            </div>

                            <button
                                onClick={handlePreview}
                                disabled={isLoading}
                                className="w-full mt-4 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-brand-blue/10 text-brand-blue font-bold hover:bg-brand-blue/20 transition-colors disabled:opacity-50"
                            >
                                {isLoading ? <div className="animate-spin rounded-full h-5 w-5 border-2 border-brand-green-dark border-t-transparent" /> : <Search size={18} />}
                                Preview Data
                            </button>
                        </div>
                    </div>

                    {/* Actions Card */}
                    <div className="bg-white/60 backdrop-blur-xl border border-white/60 p-6 rounded-[2rem] shadow-xl shadow-slate-200/50">
                        <div className="flex items-center gap-2 mb-6 text-slate-700 font-bold text-lg">
                            <Printer size={20} className="text-brand-blue" /> Export Actions
                        </div>
                        <div className="space-y-3">
                            <button
                                onClick={handleDownloadPDF}
                                disabled={isExporting}
                                className="w-full group relative overflow-hidden flex items-center justify-center gap-2 py-4 rounded-xl bg-slate-900 text-white font-bold shadow-lg hover:scale-[1.02] transition-all disabled:opacity-70"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-brand-blue to-brand-green-dark opacity-90 group-hover:opacity-100 transition-opacity" />
                                <span className="relative flex items-center gap-2">
                                    {isExporting ? <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" /> : <Download size={20} />}
                                    Download Checksheet PDF
                                </span>
                            </button>



                            <p className="text-xs text-center text-slate-400 font-medium mt-2">
                                Generates reports based on selected filters
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right Pane: Preview */}
                <div className="flex-1 bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 flex flex-col overflow-hidden min-h-[500px]">
                    <div className="p-6 border-b border-white/50 bg-white/40 backdrop-blur-md flex justify-between items-center">
                        <div className="flex items-center gap-2 font-bold text-slate-700">
                            <FileText size={20} className="text-brand-blue" /> Data Preview
                        </div>
                        <span className="text-xs font-mono font-bold bg-white/60 px-2 py-1 rounded-lg text-slate-500 border border-white/60">
                            {previewCount} Records
                        </span>
                    </div>

                    <div className="flex-1 overflow-auto p-0 custom-scrollbar">
                        <table className="w-full text-left text-sm border-collapse">
                            <thead className="bg-slate-50/80 backdrop-blur text-slate-500 uppercase font-bold text-xs sticky top-0 z-10">
                                <tr>
                                    <th className="p-4 border-b border-slate-200">Job #</th>
                                    <th className="p-4 border-b border-slate-200">Model</th>
                                    <th className="p-4 border-b border-slate-200">Welder</th>
                                    <th className="p-4 border-b border-slate-200">Inspector</th>
                                    <th className="p-4 border-b border-slate-200 text-center">Items</th>
                                    <th className="p-4 border-b border-slate-200 text-center">Grids</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {previewData.length === 0 ? (
                                    <tr>
                                        <td colSpan={6}>
                                            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                                                <Search size={48} className="mb-4 opacity-20" />
                                                <p className="font-medium">No data found for selected criteria</p>
                                                <p className="text-xs opacity-70 mt-1">Try changing the date or filters.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    previewData.map((row, idx) => (
                                        <tr key={idx} className="hover:bg-brand-blue/5 transition-colors text-slate-700">
                                            <td className="p-4 font-mono font-bold text-brand-blue">{row.header.job_number}</td>
                                            <td className="p-4 font-bold">{row.header.job_model_name}</td>
                                            <td className="p-4">{row.header.welder_name || '-'}</td>
                                            <td className="p-4">{row.header.inspector_name || '-'}</td>
                                            <td className="p-4 text-center font-mono text-slate-500">{row.items.length}</td>
                                            <td className="p-4 text-center">
                                                <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-slate-100 text-xs font-bold text-slate-600">
                                                    {row.items.filter((i: any) => i.value_json).length}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChecklistTemplatesPage;
