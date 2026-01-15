import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2, GripVertical, CheckSquare, Type, Camera, AlertTriangle, ChevronUp, ChevronDown } from 'lucide-react';
import api from '@/lib/httpClient';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassChip } from '@/components/ui/GlassChip';

interface ChecklistItem {
    id?: number; // Optional for new items
    tempId?: string; // For local keying
    text: string;
    type: 'yes_no' | 'text' | 'photo' | 'number';
    is_mandatory: boolean;
    sequence_order: number;
}

interface ChecklistTemplate {
    id?: number;
    name: string;
    description: string;
    is_active: boolean;
    items: ChecklistItem[];
}

const ChecklistTemplateDetailPage: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isNew = id === 'create';
    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);

    const [template, setTemplate] = useState<ChecklistTemplate>({
        name: '',
        description: '',
        is_active: true,
        items: []
    });

    useEffect(() => {
        if (!isNew && id) {
            fetchTemplate(id);
        }
    }, [id, isNew]);

    const fetchTemplate = async (templateId: string) => {
        setLoading(true);
        try {
            const res = await api.get(`/checklist-templates/${templateId}`);
            // Ensure items have tempIds for React keys if they don't have unique IDs yet (though they should from DB)
            const data = res.data.data;
            data.items = data.items.map((item: any) => ({ ...item, tempId: item.id.toString() }));
            setTemplate(data);
        } catch (error) {
            console.error("Failed to fetch template", error);
            // Mock data for demo
            setTemplate({
                id: parseInt(templateId),
                name: 'Daily Machine Inspection',
                description: 'Standard daily checks for CNC machines',
                is_active: true,
                items: [
                    { id: 1, tempId: '1', text: 'Check coolant level', type: 'yes_no', is_mandatory: true, sequence_order: 1 },
                    { id: 2, tempId: '2', text: 'Inspect tool wear', type: 'photo', is_mandatory: true, sequence_order: 2 },
                    { id: 3, tempId: '3', text: 'Record spindle hours', type: 'number', is_mandatory: false, sequence_order: 3 },
                ]
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!template.name.trim()) {
            alert("Template name is required");
            return;
        }

        setSaving(true);
        try {
            const payload = {
                ...template,
                items: template.items.map((item, index) => ({
                    ...item,
                    sequence_order: index + 1
                }))
            };

            if (isNew) {
                await api.post('/checklist-templates', payload);
                alert("Template created successfully!");
            } else {
                await api.put(`/checklist-templates/${id}`, payload);
                alert("Template updated successfully!");
            }
            navigate('/manager/checklist-templates'); // Adjust route as needed
        } catch (error) {
            console.error("Failed to save template", error);
            alert("Failed to save template");
        } finally {
            setSaving(false);
        }
    };

    const handleAddItem = () => {
        const newItem: ChecklistItem = {
            tempId: Date.now().toString(),
            text: '',
            type: 'yes_no',
            is_mandatory: false,
            sequence_order: template.items.length + 1
        };
        setTemplate({ ...template, items: [...template.items, newItem] });
    };

    const handleRemoveItem = (index: number) => {
        const newItems = [...template.items];
        newItems.splice(index, 1);
        setTemplate({ ...template, items: newItems });
    };

    const handleMoveItem = (index: number, direction: 'up' | 'down') => {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === template.items.length - 1) return;

        const newItems = [...template.items];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        [newItems[index], newItems[targetIndex]] = [newItems[targetIndex], newItems[index]];
        setTemplate({ ...template, items: newItems });
    };

    const handleItemChange = (index: number, field: keyof ChecklistItem, value: any) => {
        const newItems = [...template.items];
        newItems[index] = { ...newItems[index], [field]: value };
        setTemplate({ ...template, items: newItems });
    };

    const getItemIcon = (type: string) => {
        switch (type) {
            case 'yes_no': return <CheckSquare size={16} />;
            case 'text': return <Type size={16} />;
            case 'photo': return <Camera size={16} />;
            case 'number': return <span className="font-mono font-bold text-xs">123</span>;
            default: return <CheckSquare size={16} />;
        }
    };

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sage-deep"></div>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-6rem)] flex flex-col gap-6 pb-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 rounded-full hover:bg-white/50 text-neutral-mid hover:text-neutral-dark transition-colors"
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-neutral-dark">
                            {isNew ? 'Create Template' : 'Edit Template'}
                        </h1>
                        <p className="text-neutral-mid">
                            {isNew ? 'Define a new checklist standard' : `Editing: ${template.name}`}
                        </p>
                    </div>
                </div>
                <GlassButton
                    variant="primary"
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 shadow-lg shadow-sage-warm/20"
                >
                    <Save size={20} />
                    {saving ? 'Saving...' : 'Save Template'}
                </GlassButton>
            </div>

            <div className="flex-1 flex gap-6 overflow-hidden">
                {/* Left: Template Details */}
                <GlassCard className="w-1/3 h-fit space-y-6 border-white/50">
                    <div>
                        <label className="block text-sm font-medium text-neutral-dark mb-1">Template Name</label>
                        <input
                            type="text"
                            value={template.name}
                            onChange={(e) => setTemplate({ ...template, name: e.target.value })}
                            className="w-full bg-white/50 border border-sage-warm/30 rounded-xl px-4 py-2 text-neutral-dark focus:outline-none focus:ring-2 focus:ring-sage-deep/50 font-bold text-lg"
                            placeholder="e.g. Daily Inspection"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-dark mb-1">Description</label>
                        <textarea
                            value={template.description}
                            onChange={(e) => setTemplate({ ...template, description: e.target.value })}
                            className="w-full bg-white/50 border border-sage-warm/30 rounded-xl px-4 py-2 text-neutral-dark focus:outline-none focus:ring-2 focus:ring-sage-deep/50 h-32 resize-none"
                            placeholder="Describe the purpose of this checklist..."
                        />
                    </div>
                    <div className="flex items-center gap-3 p-4 bg-white/40 rounded-xl border border-white/50">
                        <div className={`w-10 h-6 rounded-full p-1 transition-colors cursor-pointer ${template.is_active ? 'bg-sage-dark' : 'bg-neutral-300'}`}
                            onClick={() => setTemplate({ ...template, is_active: !template.is_active })}>
                            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${template.is_active ? 'translate-x-4' : ''}`} />
                        </div>
                        <span className="font-medium text-neutral-dark">
                            {template.is_active ? 'Active Template' : 'Inactive (Draft)'}
                        </span>
                    </div>
                </GlassCard>

                {/* Right: Checklist Items */}
                <GlassCard className="flex-1 flex flex-col p-0 overflow-hidden border-white/50 relative">
                    <div className="p-4 border-b border-sage-deep/10 bg-white/30 backdrop-blur-sm flex justify-between items-center">
                        <h2 className="font-bold text-neutral-dark flex items-center gap-2">
                            <CheckSquare size={20} className="text-sage-dark" />
                            Checklist Items ({template.items.length})
                        </h2>
                        <GlassButton
                            size="sm"
                            variant="secondary"
                            onClick={handleAddItem}
                            className="flex items-center gap-2"
                        >
                            <Plus size={16} /> Add Item
                        </GlassButton>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar bg-gradient-to-b from-transparent to-white/20">
                        {template.items.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-neutral-mid opacity-60">
                                <CheckSquare size={48} className="mb-4" />
                                <p>No items yet. Add one to get started.</p>
                            </div>
                        ) : (
                            template.items.map((item, index) => (
                                <div key={item.tempId || item.id} className="group flex items-start gap-3 p-4 bg-white/60 hover:bg-white/80 backdrop-blur-md rounded-xl border border-white/50 shadow-sm transition-all duration-200">
                                    {/* Drag Handle & Order */}
                                    <div className="flex flex-col items-center gap-1 mt-1 text-neutral-mid">
                                        <div className="cursor-grab active:cursor-grabbing opacity-50 hover:opacity-100">
                                            <GripVertical size={20} />
                                        </div>
                                        <span className="text-xs font-mono font-bold">{index + 1}</span>
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 space-y-3">
                                        <div className="flex gap-3">
                                            <div className="flex-1">
                                                <input
                                                    type="text"
                                                    value={item.text}
                                                    onChange={(e) => handleItemChange(index, 'text', e.target.value)}
                                                    className="w-full bg-transparent border-b border-transparent hover:border-sage-warm/50 focus:border-sage-deep/50 px-0 py-1 text-neutral-dark font-medium focus:outline-none transition-colors placeholder:text-neutral-mid/50"
                                                    placeholder="Enter checklist item text..."
                                                />
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => handleMoveItem(index, 'up')} disabled={index === 0} className="p-1 hover:bg-sage-warm/20 rounded text-neutral-mid hover:text-sage-dark disabled:opacity-30">
                                                        <ChevronUp size={14} />
                                                    </button>
                                                    <button onClick={() => handleMoveItem(index, 'down')} disabled={index === template.items.length - 1} className="p-1 hover:bg-sage-warm/20 rounded text-neutral-mid hover:text-sage-dark disabled:opacity-30">
                                                        <ChevronDown size={14} />
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={() => handleRemoveItem(index)}
                                                    className="p-2 hover:bg-red-50 text-neutral-mid hover:text-red-500 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-2 bg-white/40 px-2 py-1 rounded-lg border border-white/50">
                                                <span className="text-neutral-mid">{getItemIcon(item.type)}</span>
                                                <select
                                                    value={item.type}
                                                    onChange={(e) => handleItemChange(index, 'type', e.target.value)}
                                                    className="bg-transparent border-none text-sm font-medium text-neutral-dark focus:ring-0 cursor-pointer"
                                                >
                                                    <option value="yes_no">Yes / No</option>
                                                    <option value="text">Text Input</option>
                                                    <option value="photo">Photo Required</option>
                                                    <option value="number">Numeric Input</option>
                                                </select>
                                            </div>

                                            <label className="flex items-center gap-2 cursor-pointer select-none">
                                                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${item.is_mandatory ? 'bg-red-100 border-red-300' : 'bg-white border-neutral-300'}`}>
                                                    {item.is_mandatory && <div className="w-2 h-2 bg-red-500 rounded-sm" />}
                                                </div>
                                                <input
                                                    type="checkbox"
                                                    className="hidden"
                                                    checked={item.is_mandatory}
                                                    onChange={(e) => handleItemChange(index, 'is_mandatory', e.target.checked)}
                                                />
                                                <span className={`text-sm ${item.is_mandatory ? 'text-red-600 font-medium' : 'text-neutral-mid'}`}>
                                                    Mandatory
                                                </span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default ChecklistTemplateDetailPage;
