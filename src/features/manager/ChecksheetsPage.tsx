import React, { useState } from 'react';
import { FileText, List, Database, Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import http from '@/lib/httpClient';

// --- TABS ---
type Tab = 'TEMPLATES' | 'SUBMISSIONS' | 'MASTER_DATA';

export const ChecksheetsPage = () => {
    const [activeTab, setActiveTab] = useState<Tab>('TEMPLATES');

    return (
        <div className="h-full flex flex-col bg-slate-50">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 px-8 py-5 flex justify-between items-center sticky top-0 z-10">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Checksheets</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage digital templates and view submissions</p>
                </div>
                <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
                    <TabButton
                        active={activeTab === 'TEMPLATES'}
                        onClick={() => setActiveTab('TEMPLATES')}
                        icon={<FileText size={18} />}
                        label="Templates"
                    />
                    <TabButton
                        active={activeTab === 'SUBMISSIONS'}
                        onClick={() => setActiveTab('SUBMISSIONS')}
                        icon={<List size={18} />}
                        label="Submissions"
                    />
                    <TabButton
                        active={activeTab === 'MASTER_DATA'}
                        onClick={() => setActiveTab('MASTER_DATA')}
                        icon={<Database size={18} />}
                        label="Master Data"
                    />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-8">
                {activeTab === 'TEMPLATES' && <TemplatesTab />}
                {activeTab === 'SUBMISSIONS' && <SubmissionsTab />}
                {activeTab === 'MASTER_DATA' && <MasterDataTab />}
            </div>
        </div>
    );
};

// ... TabButton ... 
const TabButton = ({ active, onClick, icon, label }: any) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${active
            ? 'bg-white text-emerald-600 shadow-sm'
            : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-800'
            }`}
    >
        {icon}
        {label}
    </button>
);

// --- TAB COMPONENTS ---

const TemplatesTab = () => {
    const { data: templates, isLoading } = useQuery({
        queryKey: ['checklist-templates'],
        queryFn: async () => {
            const res = await http.get('/checklists/templates');
            return res.data.data;
        }
    });
    // ... 
    if (isLoading) return <div className="p-12 text-center text-slate-400">Loading templates...</div>;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates?.map((tpl: any) => (
                <div key={tpl.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                            <FileText size={24} />
                        </div>
                        <span className="text-xs font-mono bg-slate-100 text-slate-500 px-2 py-1 rounded">
                            v{tpl.version}
                        </span>
                    </div>
                    <h3 className="font-bold text-slate-800 text-lg mb-1">{tpl.name}</h3>
                    <p className="text-slate-400 text-xs font-mono mb-4">{tpl.template_key}</p>

                    <div className="flex flex-wrap gap-2 mb-4">
                        {tpl.sections?.map((s: any) => (
                            <span key={s.id} className="text-xs bg-slate-50 border border-slate-100 text-slate-600 px-2 py-1 rounded-full">
                                {s.title}
                            </span>
                        ))}
                    </div>

                    <button className="w-full py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                        View Structure
                    </button>
                </div>
            ))}
        </div>
    );
};

// --- SUBMISSIONS TAB ---
const SubmissionsTab = () => {
    const { data: submissions, isLoading } = useQuery({
        queryKey: ['checklist-submissions'],
        queryFn: async () => {
            console.log("Fetching submissions...");
            try {
                const res = await http.get('/checklists/submissions');
                console.log("Submissions Response:", res);
                const body = res.data;
                if (body && body.data && Array.isArray(body.data)) return body.data;
                return body || [];
            } catch (e) {
                console.error("Fetch Error:", e);
                throw e;
            }
        }
    });

    const handleDownload = (id: number) => {
        // This opens a new window, which might NOT send headers. 
        // We usually need to fetch Blob with auth header then open URL.
        // But let's try direct first. If 401, we need to change strategy.
        // For now, let's assume cookie-based or query-param auth? 
        // JWT usually requires header.
        // We might need a temporary token or use fetch+blob.

        // Strategy: Use fetch with http client to get blob, then create object URL.
        http.get(`/exports/checksheet/${id}/pdf`, { responseType: 'blob' })
            .then((response) => {
                const url = window.URL.createObjectURL(new Blob([response.data]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `checksheet_${id}.pdf`);
                document.body.appendChild(link);
                link.click();
                link.remove();
            })
            .catch((err) => {
                console.error("PDF Download Error", err);
                alert("Download Failed. Check console.");
            });
    };

    if (isLoading) return <div className="p-12 text-center text-slate-400">Loading submissions...</div>;

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 uppercase text-xs text-slate-500 font-bold">
                    <tr>
                        <th className="px-6 py-4">Submission ID</th>
                        <th className="px-6 py-4">Job No</th>
                        <th className="px-6 py-4">Checklist</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {submissions?.map((sub: any) => (
                        <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4 font-mono text-slate-500">#{sub.id}</td>
                            <td className="px-6 py-4 font-bold text-slate-700">{sub.job_no || '-'}</td>
                            <td className="px-6 py-4 text-slate-600">{sub.template_name}</td>
                            <td className="px-6 py-4 text-slate-500">
                                {new Date(sub.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4">
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ${sub.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                                    }`}>
                                    {sub.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-right flex justify-end gap-2">
                                <button
                                    onClick={() => handleDownload(sub.id)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-emerald-600 hover:border-emerald-200 transition-colors shadow-sm"
                                >
                                    <FileText size={16} /> PDF
                                </button>
                            </td>
                        </tr>
                    ))}
                    {(!submissions || submissions.length === 0) && (
                        <tr>
                            <td colSpan={6} className="p-12 text-center text-slate-400">
                                No submissions found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

const MasterDataTab = () => {
    // Placeholder for Master Data
    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Defect Codes & Abbreviations</h3>
            <p className="text-slate-500">Master data reference will be displayed here.</p>
        </div>
    );
};
