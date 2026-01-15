import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getWorkAreas, getWorkLines, getDailyProductionReport, exportStageExecutionReport, exportChecksheetPDF, DailyReportParams } from '../api';
import { Briefcase, Calendar, Filter, Printer, FileText, AlertTriangle, CheckCircle2, Clock, Image, Activity, CloudFog, Download, Table } from 'lucide-react';
// @ts-ignore
import html2pdf from 'html2pdf.js';

// Types
interface WorkArea { id: number; name: string; }
interface WorkLine { id: number; name: string; }

const ManagerDailyReportPage: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    // Filters
    const [workAreas, setWorkAreas] = useState<WorkArea[]>([]);
    const [workLines, setWorkLines] = useState<WorkLine[]>([]);

    // Export State
    const [isExporting, setIsExporting] = useState(false);

    const waFilter = searchParams.get('work_area') || '';
    const wlFilter = searchParams.get('work_line') || '';
    const dateFilter = searchParams.get('date') || new Date().toISOString().split('T')[0];

    // Data
    const [reportData, setReportData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [generated, setGenerated] = useState(false);

    const componentRef = useRef<HTMLDivElement>(null);

    // Effects
    useEffect(() => { loadFilters(); }, []);

    useEffect(() => {
        if (waFilter) loadWorkLines(parseInt(waFilter));
        else setWorkLines([]);
    }, [waFilter]);

    // Handlers
    const loadFilters = async () => {
        try {
            const areas = await getWorkAreas();
            setWorkAreas(areas);
            // Default to first area if none selected
            if (!waFilter && areas.length > 0) {
                handleFilterChange('work_area', String(areas[0].id));
            }
        } catch (error) { console.error("Failed to load work areas", error); }
    };

    const loadWorkLines = async (areaId: number) => {
        try {
            const lines = await getWorkLines(areaId);
            setWorkLines(lines);
        } catch (error) { console.error("Failed to load work lines", error); }
    };

    const handleFilterChange = (key: string, value: string) => {
        const newParams = new URLSearchParams(searchParams);
        if (value) newParams.set(key, value);
        else newParams.delete(key);
        // Date is always present
        if (!newParams.has('date')) newParams.set('date', dateFilter);

        setSearchParams(newParams);
        setGenerated(false); // Reset report when filters change
    };

    const generateReport = async () => {
        if (!waFilter) return;
        setLoading(true);
        try {
            const params: DailyReportParams = {
                work_area_id: parseInt(waFilter),
                work_line_id: wlFilter ? parseInt(wlFilter) : undefined,
                date: dateFilter
            };
            const response = await getDailyProductionReport(params);
            if (response.success) {
                setReportData(response.data);
                setGenerated(true);
            }
        } catch (error) {
            console.error("Failed to generate report", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadPDF = () => {
        const element = componentRef.current;
        const opt = {
            margin: 10,
            filename: `Daily_Production_Report_${dateFilter}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        html2pdf().set(opt).from(element).save();
    };

    const handleDownloadExecutionReport = async () => {
        setIsExporting(true);
        try {
            const response = await exportStageExecutionReport({
                date: dateFilter,
                work_area_id: waFilter,
                work_line_id: wlFilter || 'all'
            });

            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `STAGE_EXECUTION_REPORT_${dateFilter}.pdf`);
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

    const handleDownloadChecksheetPDF = async () => {
        setIsExporting(true);
        try {
            const response = await exportChecksheetPDF({
                date: dateFilter,
                work_area_id: waFilter,
                work_line_id: wlFilter || 'all'
            });

            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `CHECKSHEET_${waFilter}_${dateFilter}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error: any) {
            console.error("Failed to download Checksheet PDF", error);
            const msg = error.response?.data?.message || "Failed to download Checksheet PDF";
            alert(msg);
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f2f4f6] p-6 md:p-10 font-sans">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
                        <FileText size={32} className="text-brand-blue" />
                        Daily Production Report
                    </h1>
                    <p className="text-slate-500 font-medium mt-1">Detailed breakdown of jobs, stages, and issues.</p>
                </div>

                {/* Controls */}
                <div className="bg-white/80 backdrop-blur-xl border border-white/60 p-2 rounded-2xl shadow-lg flex flex-wrap items-center gap-3">
                    <select
                        value={waFilter}
                        onChange={(e) => handleFilterChange('work_area', e.target.value)}
                        className="bg-slate-50 border border-slate-200 text-sm font-bold text-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20"
                    >
                        <option value="" disabled>Select Area</option>
                        {workAreas.map(area => (
                            <option key={area.id} value={area.id}>{area.name}</option>
                        ))}
                    </select>

                    <select
                        onChange={(e) => handleFilterChange('work_line', e.target.value)}
                        disabled={!waFilter}
                        className="bg-slate-50 border border-slate-200 text-sm font-bold text-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 disabled:opacity-50"
                    >
                        <option value="">All Lines</option>
                        {workLines.map(line => (
                            <option key={line.id} value={line.id}>{line.name}</option>
                        ))}
                    </select>

                    <input
                        type="date"
                        value={dateFilter}
                        onChange={(e) => handleFilterChange('date', e.target.value)}
                        className="bg-slate-50 border border-slate-200 text-sm font-bold text-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20"
                    />

                    <button
                        onClick={generateReport}
                        disabled={loading || !waFilter}
                        className="bg-brand-green-dark hover:bg-brand-green-light text-white px-5 py-2 rounded-xl text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {loading ? <Activity className="animate-spin" size={16} /> : <Filter size={16} />}
                        Generate
                    </button>

                    {/* New Separate Download Buttons Container */}
                    <div className="flex gap-2 ml-2 pl-2 border-l border-slate-200">
                        {generated && (
                            <button
                                onClick={handleDownloadPDF}
                                className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-2"
                                title="Download Screen PDF"
                            >
                                <Download size={16} />
                                Screen PDF
                            </button>
                        )}

                        <button
                            onClick={handleDownloadExecutionReport}
                            disabled={isExporting || !waFilter}
                            className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-2 rounded-xl text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-2"
                            title="Download Tabular Execution Report"
                        >
                            {isExporting ? <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" /> : <Table size={16} />}
                            Tabular PDF
                        </button>

                        <button
                            onClick={handleDownloadChecksheetPDF}
                            disabled={isExporting || !waFilter}
                            className="bg-brand-green-dark hover:bg-brand-green-light text-white px-3 py-2 rounded-xl text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-2"
                            title="Download Checklists PDF"
                        >
                            {isExporting ? <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" /> : <CheckCircle2 size={16} />}
                            Checklists PDF
                        </button>
                    </div>

                </div>
            </div>

            {/* Content Area */}
            {generated && reportData ? (
                <div className="bg-white rounded-[2rem] shadow-xl p-8 md:p-12 max-w-5xl mx-auto print:shadow-none print:max-w-none" ref={componentRef}>

                    {/* Report Header (Print Friendly) */}
                    <div className="border-b border-slate-200 pb-8 mb-8 flex justify-between items-end">
                        <div>
                            <div className="text-[10px] font-bold text-brand-blue uppercase tracking-widest mb-1">FabTrack Manufacturing</div>
                            <h2 className="text-4xl font-extrabold text-slate-900">Daily Production Report</h2>
                            <div className="flex gap-6 mt-4 text-sm font-medium text-slate-600">
                                <span className="flex items-center gap-2"><Briefcase size={16} /> Area: {workAreas.find(a => String(a.id) === waFilter)?.name}</span>
                                {wlFilter && <span className="flex items-center gap-2"><Activity size={16} /> Line: {workLines.find(l => String(l.id) === wlFilter)?.name}</span>}
                                <span className="flex items-center gap-2"><Calendar size={16} /> Date: {new Date(dateFilter).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-5xl font-black text-slate-900">{reportData.summary.total_jobs}</div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Jobs</div>
                        </div>
                    </div>

                    {/* Summary Stats Grid */}
                    <div className="grid grid-cols-4 gap-4 mb-12">
                        <StatBox label="Completed" value={reportData.summary.completed} sub="Jobs" color="emerald" icon={<CheckCircle2 size={20} />} />
                        <StatBox label="In Progress" value={reportData.summary.in_progress} sub="Active" color="brand-blue" icon={<Activity size={20} />} />
                        <StatBox label="Pending" value={reportData.summary.pending} sub="Not Started" color="slate" icon={<Clock size={20} />} />
                        <StatBox label="Issues" value={reportData.summary.issues} sub="Reported" color="amber" icon={<AlertTriangle size={20} />} />
                    </div>

                    {/* Section 1: Issues (Priority) */}
                    {reportData.sections.issues.length > 0 && (
                        <div className="mb-12 break-inside-avoid">
                            <h3 className="text-xl font-bold text-amber-700 flex items-center gap-2 mb-4 border-b border-amber-100 pb-2">
                                <AlertTriangle className="fill-amber-100" /> Issues Reported
                            </h3>
                            <div className="grid grid-cols-1 gap-4">
                                {reportData.sections.issues.map((issue: any, idx: number) => (
                                    <div key={idx} className="bg-amber-50 border border-amber-100 rounded-xl p-5 break-inside-avoid">
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <h4 className="font-bold text-slate-900 text-lg">{issue.job_number}</h4>
                                                <div className="text-xs font-bold text-amber-600 uppercase tracking-wider mt-1">Stage: {issue.stage}</div>
                                            </div>
                                            <span className="px-3 py-1 bg-amber-200 text-amber-800 text-xs font-bold rounded-lg uppercase">{issue.level}</span>
                                        </div>
                                        <p className="text-slate-700 mb-4 bg-white/50 p-3 rounded-lg border border-amber-100/50 italic">"{issue.description}"</p>

                                        {issue.photos && issue.photos.length > 0 && (
                                            <div className="flex gap-3 overflow-x-auto pb-2">
                                                {issue.photos.map((photo: any, pIdx: number) => (
                                                    <div key={pIdx} className="relative group w-32 h-32 flex-shrink-0 bg-slate-200 rounded-lg overflow-hidden border border-slate-300">
                                                        <img src={photo.url} alt="Issue" className="w-full h-full object-cover" />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Section 2: In Progress / Completed */}
                    {reportData.sections.in_progress.length > 0 && (
                        <div className="mb-12 break-inside-avoid">
                            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-4 border-b border-slate-100 pb-2">
                                <Activity className="text-brand-blue" /> Stage Execution Details
                            </h3>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {reportData.sections.in_progress.map((job: any, idx: number) => (
                                    <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5 break-inside-avoid shadow-sm">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h4 className="font-bold text-slate-900 text-lg">{job.job_number}</h4>
                                                <div className="text-xs text-slate-500 font-medium">{job.model}</div>
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${job.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-brand-blue/10 text-brand-blue border-brand-blue/20'
                                                    }`}>
                                                    {job.status}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="bg-slate-50 rounded-lg p-3 mb-4 flex justify-between items-center text-sm">
                                            <span className="text-slate-500">Current Stage:</span>
                                            <span className="font-bold text-slate-800">{job.current_stage}</span>
                                        </div>

                                        {job.photos && job.photos.length > 0 ? (
                                            <div className="grid grid-cols-3 gap-2">
                                                {job.photos.slice(0, 3).map((photo: any, pIdx: number) => (
                                                    <div key={pIdx} className="aspect-square bg-slate-200 rounded-lg overflow-hidden border border-slate-300 relative">
                                                        <img src={photo.url} alt="Stage" className="w-full h-full object-cover" />
                                                    </div>
                                                ))}
                                                {job.photos.length > 3 && (
                                                    <div className="aspect-square bg-slate-100 rounded-lg flex items-center justify-center text-xs font-bold text-slate-400 border border-slate-200">
                                                        +{job.photos.length - 3}
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="text-center py-4 bg-slate-50 rounded-lg border border-dashed border-slate-200 text-xs text-slate-400 flex flex-col items-center gap-1">
                                                <Image size={14} /> No Photos
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Section 3: Pending Start */}
                    {reportData.sections.pending_start.length > 0 && (
                        <div className="break-inside-avoid">
                            <h3 className="text-xl font-bold text-slate-400 flex items-center gap-2 mb-4 border-b border-slate-100 pb-2">
                                <CloudFog className="text-slate-300" /> Pending Start
                            </h3>
                            <div className="bg-slate-50 rounded-xl border border-slate-100 p-4">
                                <div className="flex flex-wrap gap-3">
                                    {reportData.sections.pending_start.map((job: any, idx: number) => (
                                        <span key={idx} className="bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 shadow-sm">
                                            <span className="font-bold text-slate-800">{job.job_number}</span> <span className="text-slate-400 mx-1">•</span> {job.model}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            ) : (
                <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg shadow-brand-blue/10 mb-6">
                        <FileText size={40} className="text-brand-blue/20" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">Generate Your Report</h3>
                    <p className="text-slate-500 max-w-sm">Select a Work Area and Date above to generate a comprehensive production report.</p>
                </div>
            )}
        </div>
    );
};

// --- Subcomponents ---

const StatBox = ({ label, value, sub, color, icon }: any) => {
    const colors: any = {
        emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
        'brand-blue': "bg-brand-blue/10 text-brand-blue border-brand-blue/20",
        slate: "bg-slate-50 text-slate-600 border-slate-100",
        amber: "bg-amber-50 text-amber-700 border-amber-100"
    };

    return (
        <div className={`p-4 rounded-xl border ${colors[color]} flex flex-col items-center text-center`}>
            <div className="mb-2 opacity-80">{icon}</div>
            <div className="text-3xl font-black mb-1">{value}</div>
            <div className="text-[10px] font-bold uppercase tracking-widest opacity-60">{sub}</div>
            <div className="text-xs font-bold mt-1">{label}</div>
        </div>
    );
};

export default ManagerDailyReportPage;
