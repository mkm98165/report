import React, { useState } from 'react';
import { Bell, Mail, Plus, Edit, Trash2, X, LayoutTemplate, Zap, Smartphone } from 'lucide-react';
// Glass components replaced with manual styling for custom theme consistency


// Mock Data Types
interface NotificationRule {
    id: number;
    event: string;
    recipient_role: string;
    channels: ('EMAIL' | 'SMS' | 'IN_APP')[];
    is_active: boolean;
}

interface NotificationTemplate {
    id: number;
    name: string;
    subject: string;
    body: string;
    variables: string[];
}

const NotificationsAdminPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'RULES' | 'TEMPLATES'>('RULES');
    const [rules, setRules] = useState<NotificationRule[]>([
        { id: 1, event: 'JOB_CREATED', recipient_role: 'MANAGER', channels: ['EMAIL', 'IN_APP'], is_active: true },
        { id: 2, event: 'STAGE_COMPLETED', recipient_role: 'SUPERVISOR', channels: ['IN_APP'], is_active: true },
        { id: 3, event: 'ISSUE_RAISED', recipient_role: 'MANAGER', channels: ['EMAIL', 'SMS', 'IN_APP'], is_active: true },
    ]);
    const [templates, setTemplates] = useState<NotificationTemplate[]>([
        { id: 1, name: 'Job Assignment', subject: 'New Job Assigned: {{job_number}}', body: 'Hello {{user_name}}, you have been assigned to job {{job_number}}.', variables: ['job_number', 'user_name'] },
        { id: 2, name: 'Issue Alert', subject: 'Urgent Issue: {{issue_id}}', body: 'An issue has been raised on {{work_area}}. Severity: {{severity}}.', variables: ['issue_id', 'work_area', 'severity'] },
    ]);

    const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

    return (
        <div className="relative min-h-screen pb-20 p-6 md:p-10 font-sans selection:bg-brand-green-light/30">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-10%] left-[-10%] w-[700px] h-[700px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[10%] right-[-5%] w-[600px] h-[600px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                <div>
                    <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Notifications</h1>
                    <p className="text-slate-500 mt-2 font-medium">Manage alert rules and message templates</p>
                </div>

                <button
                    onClick={() => activeTab === 'RULES' ? setIsRuleModalOpen(true) : setIsTemplateModalOpen(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-bold shadow-lg shadow-brand-green-dark/20 hover:scale-105 transition-all"
                >
                    <Plus size={20} />
                    {activeTab === 'RULES' ? 'New Rule' : 'New Template'}
                </button>
            </div>

            {/* Glass Tabs */}
            <div className="flex p-1.5 bg-white/40 backdrop-blur-xl border border-white/60 rounded-2xl w-fit mb-8 shadow-sm">
                <button
                    onClick={() => setActiveTab('RULES')}
                    className={`px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 ${activeTab === 'RULES'
                        ? 'bg-white text-brand-blue shadow-md transform scale-105'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-white/40'}`}
                >
                    <Zap size={18} /> Rules
                </button>
                <button
                    onClick={() => setActiveTab('TEMPLATES')}
                    className={`px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 ${activeTab === 'TEMPLATES'
                        ? 'bg-white text-brand-blue shadow-md transform scale-105'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-white/40'}`}
                >
                    <LayoutTemplate size={18} /> Templates
                </button>
            </div>

            <div className="flex-1">
                {activeTab === 'RULES' ? (
                    <div className="grid grid-cols-1 gap-4">
                        {rules.map(rule => (
                            <div key={rule.id} className="group relative bg-white/60 backdrop-blur-xl border border-white/60 p-6 rounded-[2rem] shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-6">
                                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner ${rule.is_active ? 'bg-brand-blue/10 text-brand-blue' : 'bg-slate-100 text-slate-400'}`}>
                                            <Bell size={28} />
                                        </div>
                                        <div>
                                            <h3 className="font-extrabold text-slate-800 text-xl tracking-tight">{rule.event.replace('_', ' ')}</h3>
                                            <div className="flex items-center gap-3 mt-2 text-sm text-slate-500 font-medium">
                                                <span>To: <span className="text-slate-800 bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200">{rule.recipient_role}</span></span>
                                                <span className="text-slate-300">•</span>
                                                <div className="flex gap-2">
                                                    {rule.channels.map(c => (
                                                        <span key={c} className="flex items-center gap-1 bg-white/50 px-2 py-0.5 rounded-lg text-xs border border-white/50 text-slate-600 shadow-sm">
                                                            {c === 'EMAIL' && <Mail size={12} />}
                                                            {c === 'SMS' && <Smartphone size={12} />}
                                                            {c === 'IN_APP' && <Bell size={12} />}
                                                            {c}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-all transform translates-x-4 group-hover:translate-x-0">
                                        <button className="h-10 w-10 flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-600 hover:text-brand-blue hover:border-brand-blue/20 shadow-sm transition-colors">
                                            <Edit size={18} />
                                        </button>
                                        <button className="h-10 w-10 flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 shadow-sm transition-colors">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {templates.map(template => (
                            <div key={template.id} className="group relative bg-white/60 backdrop-blur-xl border border-white/60 p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col h-full">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-2xl bg-brand-blue/10 flex items-center justify-center text-brand-blue shadow-sm border border-brand-blue/20">
                                            <Mail size={24} />
                                        </div>
                                        <div>
                                            <h3 className="font-extrabold text-slate-800 text-lg">{template.name}</h3>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mt-1">Subject</p>
                                            <p className="text-sm text-slate-600 font-medium truncate max-w-[200px]">{template.subject}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button className="p-2 hover:bg-white rounded-full text-slate-400 hover:text-brand-blue transition-colors shadow-sm hover:shadow"><Edit size={18} /></button>
                                        <button className="p-2 hover:bg-red-50 rounded-full text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                                    </div>
                                </div>

                                <div className="flex-1 bg-white/50 rounded-2xl p-4 text-sm text-slate-700 font-mono border border-white/60 mb-6 shadow-inner leading-relaxed">
                                    {template.body}
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {template.variables.map(v => (
                                        <span key={v} className="px-3 py-1 bg-brand-green-light/10 text-brand-green-dark border border-brand-green-light/20 rounded-lg font-mono text-xs font-semibold shadow-sm">
                                            {`{{${v}}}`}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Rule Modal */}
            {isRuleModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm transition-opacity" onClick={() => setIsRuleModalOpen(false)} />
                    <div className="relative w-full max-w-lg bg-white/80 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in-95">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-extrabold text-slate-800">Create Notification Rule</h2>
                            <button onClick={() => setIsRuleModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"><X size={24} /></button>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Event Trigger</label>
                                <div className="relative">
                                    <select className="w-full bg-white border border-slate-200 text-slate-800 font-bold rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-brand-green-light/20 outline-none appearance-none shadow-sm">
                                        <option>JOB_CREATED</option>
                                        <option>STAGE_COMPLETED</option>
                                        <option>ISSUE_RAISED</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Recipient Role</label>
                                <div className="relative">
                                    <select className="w-full bg-white border border-slate-200 text-slate-800 font-bold rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-brand-green-light/20 outline-none appearance-none shadow-sm">
                                        <option>MANAGER</option>
                                        <option>SUPERVISOR</option>
                                        <option>OPERATOR</option>
                                        <option>ADMIN</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 ml-1">Channels</label>
                                <div className="flex gap-4">
                                    {['EMAIL', 'SMS', 'IN_APP'].map(c => (
                                        <label key={c} className="group flex items-center gap-3 cursor-pointer bg-white px-4 py-3 rounded-xl border border-slate-200 hover:border-brand-green-light transition-all shadow-sm w-full justify-center">
                                            <input type="checkbox" className="w-5 h-5 rounded border-slate-300 text-brand-green-dark focus:ring-brand-green-light/50" />
                                            <span className="text-sm font-bold text-slate-600 group-hover:text-brand-green-dark">{c}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-10">
                            <button onClick={() => setIsRuleModalOpen(false)} className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors">Cancel</button>
                            <button onClick={() => setIsRuleModalOpen(false)} className="px-8 py-3 rounded-xl bg-brand-green-dark text-white font-bold shadow-lg shadow-brand-green-dark/30 hover:bg-brand-green-light hover:scale-[1.02] transition-all">Create Rule</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Template Modal */}
            {isTemplateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm transition-opacity" onClick={() => setIsTemplateModalOpen(false)} />
                    <div className="relative w-full max-w-2xl bg-white/80 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in-95 h-[85vh] flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-extrabold text-slate-800">Create Message Template</h2>
                            <button onClick={() => setIsTemplateModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"><X size={24} /></button>
                        </div>

                        <div className="space-y-6 flex-1 overflow-y-auto custom-scrollbar pr-2">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Template Name</label>
                                <input type="text" className="w-full bg-white border border-slate-200 text-slate-800 font-bold rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-brand-green-light/20 outline-none shadow-sm" placeholder="e.g. Job Assignment" />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Subject Line</label>
                                <input type="text" className="w-full bg-white border border-slate-200 text-slate-800 font-bold rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-brand-green-light/20 outline-none shadow-sm" placeholder="Subject..." />
                            </div>

                            <div className="flex-1 flex flex-col">
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Message Body</label>
                                <textarea className="flex-1 w-full bg-white border border-slate-200 text-slate-800 font-mono text-sm rounded-2xl p-5 focus:ring-2 focus:ring-brand-green-light/20 outline-none shadow-sm resize-none min-h-[250px] leading-relaxed" placeholder="Type your message here..." />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 ml-1">Available Variables</label>
                                <div className="flex flex-wrap gap-2">
                                    {['job_number', 'user_name', 'work_area', 'date', 'time'].map(v => (
                                        <button key={v} className="px-3 py-1.5 bg-slate-100 hover:bg-brand-blue/10 border border-slate-200 hover:border-brand-blue/20 rounded-lg text-xs font-mono font-bold text-slate-600 hover:text-brand-blue transition-colors">
                                            {`{{${v}}}`}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-slate-200/50">
                            <button onClick={() => setIsTemplateModalOpen(false)} className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors">Cancel</button>
                            <button onClick={() => setIsTemplateModalOpen(false)} className="px-8 py-3 rounded-xl bg-brand-green-dark text-white font-bold shadow-lg shadow-brand-green-dark/30 hover:bg-brand-green-light hover:scale-[1.02] transition-all">Save Template</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationsAdminPage;
