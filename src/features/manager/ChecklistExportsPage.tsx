import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Download, Search } from 'lucide-react';
import { getWorkAreas, getWorkLines, exportDailyRegister, previewChecksheetData, exportChecksheetPDF } from './api';
import { WorkLine } from '@/types/jobs';

// Define WorkArea locally since it's not exported globally
interface WorkArea {
    id: number;
    code: string;
    name: string;
}

const ChecklistExportsPage = () => {
    const [workAreas, setWorkAreas] = useState<WorkArea[]>([]);
    const [workLines, setWorkLines] = useState<WorkLine[]>([]);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [selectedWorkArea, setSelectedWorkArea] = useState<string>('all');
    const [selectedWorkLine, setSelectedWorkLine] = useState<string>('all');

    const [previewData, setPreviewData] = useState<any[]>([]);
    const [previewCount, setPreviewCount] = useState<number>(0);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        loadMasterData();
    }, []);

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
            if (!areas || areas.length === 0) setErrorMsg("No work areas loaded");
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

    const handleDownloadCSV = async () => {
        try {
            const response = await exportDailyRegister({
                date: selectedDate,
                work_area_id: selectedWorkArea,
                work_line_id: selectedWorkLine
            });

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `daily_register_${selectedDate}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Failed to download CSV", error);
            alert("Failed to download CSV");
        }
    };

    const handleDownloadPDF = async () => {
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
        } catch (error) {
            console.error("Failed to download PDF", error);
            alert("Failed to download PDF");
        }
    };

    const handlePreview = async () => {
        setIsLoading(true);
        try {
            const result = await previewChecksheetData({
                date: selectedDate,
                work_area_id: selectedWorkArea,
                work_line_id: selectedWorkLine
            });
            setPreviewData(result.data);
            setPreviewCount(result.count);
        } catch (error) {
            console.error("Failed to preview data", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-6 space-y-6 min-h-screen bg-[#f2f4f6]">
            <h1 className="text-2xl font-bold text-slate-800 mb-6">Checklist Exports</h1>
            {errorMsg && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
                    <strong className="font-bold">Error:</strong>
                    <span className="block sm:inline"> {errorMsg}</span>
                </div>
            )}

            <div className="text-xs text-gray-500 mb-2">Debug: Areas Loaded: {workAreas.length}</div>

            <Card title="Filters">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Date</label>
                        <input
                            type="date"
                            className="w-full bg-white border border-slate-300 text-slate-900 rounded-md p-2 focus:ring-2 focus:ring-brand-green-light/20 outline-none"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Work Area</label>
                        <select
                            className="w-full bg-white border border-slate-300 text-slate-900 rounded-md p-2 focus:ring-2 focus:ring-brand-green-light/20 outline-none"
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
                        <label className="block text-sm font-medium text-slate-600 mb-1">Work Line</label>
                        <select
                            className="w-full bg-white border border-slate-300 text-slate-900 rounded-md p-2 focus:ring-2 focus:ring-brand-green-light/20 outline-none"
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

                    <div className="flex items-end space-x-2">
                        <Button onClick={handlePreview} disabled={isLoading} variant="secondary">
                            <Search className="w-4 h-4 mr-2" />
                            Preview
                        </Button>
                        <Button onClick={handleDownloadCSV}>
                            <Download className="w-4 h-4 mr-2" />
                            Export CSV
                        </Button>
                        <Button onClick={handleDownloadPDF} variant="primary" className="bg-red-600 hover:bg-red-700">
                            <Download className="w-4 h-4 mr-2" />
                            Export PDF
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Preview Section */}
            <Card title={`Preview Data (${previewCount} records)`}>
                {isLoading ? (
                    <div className="text-slate-500">Loading...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-slate-800">
                            <thead>
                                <tr className="border-b border-slate-200">
                                    <th className="px-4 py-2 text-left font-semibold">Job #</th>
                                    <th className="px-4 py-2 text-left font-semibold">Model</th>
                                    <th className="px-4 py-2 text-left font-semibold">Welder</th>
                                    <th className="px-4 py-2 text-left font-semibold">Inspector</th>
                                    <th className="px-4 py-2 text-left font-semibold">Items</th>
                                    <th className="px-4 py-2 text-left font-semibold">Grids</th>
                                </tr>
                            </thead>
                            <tbody>
                                {previewData.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-4 text-center text-slate-500">
                                            No data found for selected criteria.
                                        </td>
                                    </tr>
                                )}
                                {previewData.slice(0, 50).map((row, idx) => {
                                    const h = row.header;
                                    return (
                                        <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                                            <td className="px-4 py-2 font-mono">{h.job_number}</td>
                                            <td className="px-4 py-2">{h.job_model_name}</td>
                                            <td className="px-4 py-2">{h.welder_name}</td>
                                            <td className="px-4 py-2">{h.inspector_name}</td>
                                            <td className="px-4 py-2">{row.items.length}</td>
                                            <td className="px-4 py-2">
                                                {row.items.filter((i: any) => i.value_json).length}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        {previewCount > 50 && (
                            <div className="mt-4 text-slate-400 text-sm">Showing first 50 records...</div>
                        )}
                    </div>
                )}
            </Card>
        </div>
    );
};

export default ChecklistExportsPage;
