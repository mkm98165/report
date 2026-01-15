import React, { useState, useEffect } from 'react';
import { Plus, Edit, Search, Shield, User as UserIcon, Check, X, Filter, ChevronDown, Lock, Mail, Briefcase } from 'lucide-react';
import api from '@/lib/httpClient';

interface User {
    id: number;
    username: string;
    full_name: string;
    email: string;
    role: string;
    role_id: number;
    work_area_id?: number;
    work_area_name?: string;
    work_line_id?: number;
    work_line_name?: string;
    is_active: boolean;
    last_login_at?: string;
}

interface Role {
    id: number;
    name: string;
    description: string;
}

interface WorkArea {
    id: number;
    name: string;
}

interface WorkLine {
    id: number;
    name: string;
    work_area_id: number;
}

const UserManagementPage: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [workAreas, setWorkAreas] = useState<WorkArea[]>([]);
    const [allWorkLines, setAllWorkLines] = useState<WorkLine[]>([]);
    const [filteredWorkLines, setFilteredWorkLines] = useState<WorkLine[]>([]);

    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        full_name: '',
        email: '',
        role: '', // Role Name
        work_area_id: '',
        work_line_id: '',
        is_active: true
    });

    const [editingUserId, setEditingUserId] = useState<number | null>(null);

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        // Filter Work Lines when Work Area changes
        if (formData.work_area_id) {
            const waId = parseInt(formData.work_area_id);
            setFilteredWorkLines(allWorkLines.filter(wl => wl.work_area_id === waId));
        } else {
            setFilteredWorkLines([]);
        }
    }, [formData.work_area_id, allWorkLines]);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const [usersRes, rolesRes, waRes, wlRes] = await Promise.all([
                api.get('/users'),
                api.get('/roles'),
                api.get('/work-areas'),
                api.get('/work-lines')
            ]);

            setUsers(usersRes.data.data.items);
            setRoles(rolesRes.data.data);
            setWorkAreas(waRes.data.data);
            setAllWorkLines(wlRes.data.data);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = () => {
        setEditingUserId(null);
        setFormData({
            username: '',
            password: '',
            full_name: '',
            email: '',
            role: '',
            work_area_id: '',
            work_line_id: '',
            is_active: true
        });
        setIsModalOpen(true);
    };

    const handleEditUser = (user: User) => {
        setEditingUserId(user.id);
        setFormData({
            username: user.username,
            password: '', // Don't pre-fill password
            full_name: user.full_name,
            email: user.email || '',
            role: user.role,
            work_area_id: user.work_area_id ? user.work_area_id.toString() : '',
            work_line_id: user.work_line_id ? user.work_line_id.toString() : '',
            is_active: user.is_active
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload: any = {
                ...formData,
                work_area_id: formData.work_area_id ? parseInt(formData.work_area_id) : null,
            };

            if (formData.work_line_id) {
                payload.work_line_id = parseInt(formData.work_line_id);
            } else {
                payload.work_line_id = null;
            }

            if (editingUserId) {
                if (!payload.password) delete payload.password;
                delete payload.username;
                await api.patch(`/users/${editingUserId}`, payload);
            } else {
                await api.post('/users', payload);
            }

            setIsModalOpen(false);
            fetchInitialData();
        } catch (error: any) {
            console.error("Failed to save user", error);
            alert(error.response?.data?.message || "Failed to save user");
        }
    };

    const filteredUsers = users.filter(u => {
        const matchesSearch =
            u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.full_name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter ? u.role === roleFilter : true;
        return matchesSearch && matchesRole;
    });

    return (
        <div className="relative min-h-screen pb-20 p-6 md:p-10 font-sans selection:bg-brand-green-light/30">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-[-1] bg-[#f2f4f6]">
                <div className="absolute top-[-10%] left-[-10%] w-[700px] h-[700px] bg-brand-green-light/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
                <div className="absolute bottom-[10%] right-[-5%] w-[600px] h-[600px] bg-brand-blue/20 rounded-full blur-[120px] mix-blend-multiply" />
            </div>

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">User Management</h1>
                    <p className="text-slate-500 mt-2 font-medium">Manage system access & roles</p>
                </div>

                <button
                    onClick={handleOpenModal}
                    className="group relative px-6 py-3.5 rounded-2xl bg-slate-900 text-white font-bold shadow-lg shadow-slate-900/20 hover:shadow-slate-900/40 hover:scale-105 transition-all duration-300 overflow-hidden whitespace-nowrap"
                >
                    <div className="absolute inset-0 bg-gradient-to-tr from-brand-green-light to-brand-green-dark opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <span className="relative flex items-center gap-2">
                        <Plus size={20} />
                        <span className="hidden sm:inline">Add User</span>
                    </span>
                </button>
            </div>

            {/* Filter Bar */}
            <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-2xl p-2 mb-8 shadow-sm flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full md:w-auto">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/50 border border-white/50 text-sm font-medium text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 focus:bg-white transition-all shadow-sm"
                    />
                </div>
                <div className="flex gap-2 overflow-x-auto no-scrollbar w-full md:w-auto items-center p-1">
                    <div className="flex items-center gap-2 px-3 py-2 text-slate-500 font-bold text-xs uppercase tracking-wider">
                        <Filter size={14} /> Role:
                    </div>
                    <button
                        onClick={() => setRoleFilter('')}
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${roleFilter === '' ? 'bg-white shadow-md text-brand-blue' : 'text-slate-500 hover:bg-white/50'}`}
                    >
                        All
                    </button>
                    {roles.map(r => (
                        <button
                            key={r.id}
                            onClick={() => setRoleFilter(r.name)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${roleFilter === r.name ? 'bg-white shadow-md text-brand-blue' : 'text-slate-500 hover:bg-white/50'}`}
                        >
                            {r.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Users Grid */}
            {loading ? (
                <div className="flex justify-center p-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-slate-200 border-t-brand-green-dark"></div>
                </div>
            ) : (
                <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2.5rem] shadow-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/50 text-slate-400 text-xs uppercase tracking-wider font-bold">
                                    <th className="p-6 pl-8">User</th>
                                    <th className="p-6">Role</th>
                                    <th className="p-6">Assignment</th>
                                    <th className="p-6">Status</th>
                                    <th className="p-6 text-right pr-8">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/50">
                                {filteredUsers.map(user => (
                                    <tr key={user.id} className="group hover:bg-white/40 transition-colors">
                                        <td className="p-6 pl-8">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-blue/10 to-white flex items-center justify-center text-sm font-bold text-brand-blue shadow-sm border border-white">
                                                    {user.username.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="text-slate-800 font-bold">{user.full_name}</div>
                                                    <div className="text-xs text-slate-500 font-mono">@{user.username}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border ${user.role === 'MANAGER' ? 'bg-brand-blue/10 text-brand-blue border-brand-blue/20' :
                                                user.role === 'SUPERVISOR' ? 'bg-brand-green-light/10 text-brand-green-dark border-brand-green-light/20' :
                                                    user.role === 'INSPECTOR' ? 'bg-teal-50 text-teal-700 border-teal-100' :
                                                        'bg-slate-50 text-slate-600 border-slate-200'
                                                }`}>
                                                {user.role === 'MANAGER' && <Shield size={12} />}
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-sm font-medium text-slate-700">{user.work_area_name || <span className="text-slate-400 italic">None</span>}</span>
                                                {user.work_line_name && (
                                                    <span className="text-xs text-slate-500 flex items-center gap-1">
                                                        <div className="w-1 h-1 rounded-full bg-slate-300" />
                                                        {user.work_line_name}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${user.is_active
                                                ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                                : 'bg-rose-50 text-rose-600 border-rose-100'
                                                }`}>
                                                {user.is_active ? <Check size={12} strokeWidth={3} /> : <X size={12} strokeWidth={3} />}
                                                {user.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="p-6 pr-8 text-right">
                                            <button
                                                onClick={() => handleEditUser(user)}
                                                className="p-2 text-slate-400 hover:text-brand-blue hover:bg-white rounded-xl transition-all shadow-sm border border-transparent hover:border-slate-100"
                                            >
                                                <Edit size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Glass Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div
                        className="absolute inset-0 bg-slate-900/20 backdrop-blur-md transition-opacity duration-500"
                        onClick={() => setIsModalOpen(false)}
                    />

                    <div className="relative w-full max-w-lg bg-white/85 backdrop-blur-2xl border border-white/40 rounded-[2.5rem] shadow-2xl shadow-slate-900/30 overflow-hidden transform transition-all duration-500 animate-in zoom-in-95 slide-in-from-bottom-10 max-h-[90vh] overflow-y-auto custom-scrollbar">

                        {/* Decorative Top Gradient */}
                        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-brand-blue/5 to-transparent pointer-events-none" />

                        <div className="relative p-8">
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h2 className="text-2xl font-extrabold text-slate-800">
                                        {editingUserId ? 'Edit User' : 'New User'}
                                    </h2>
                                    <p className="text-sm text-slate-500 font-medium">Configure account details</p>
                                </div>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Username</label>
                                            <div className="relative">
                                                <UserIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                                <input
                                                    type="text"
                                                    required
                                                    disabled={!!editingUserId}
                                                    value={formData.username}
                                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                                    className="w-full bg-white/50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 disabled:opacity-60 disabled:cursor-not-allowed"
                                                    placeholder="jdoe"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Password</label>
                                            <div className="relative">
                                                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                                <input
                                                    type="password"
                                                    required={!editingUserId}
                                                    value={formData.password}
                                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                    className="w-full bg-white/50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 placeholder:text-slate-400"
                                                    placeholder={editingUserId ? "Leave blank to keep" : "••••••••"}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Full Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.full_name}
                                            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                            className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20"
                                            placeholder="John Doe"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Role</label>
                                        <div className="relative">
                                            <Shield size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                            <select
                                                required
                                                value={formData.role}
                                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                                className="w-full bg-white/50 border border-slate-200 rounded-xl pl-10 pr-10 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 appearance-none cursor-pointer"
                                            >
                                                <option value="">Select Role</option>
                                                {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                                            </select>
                                            <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    {(formData.role === 'DEO' || formData.role === 'INSPECTOR') && (
                                        <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-4">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Work Area</label>
                                                <div className="relative">
                                                    <Briefcase size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                                    <select
                                                        required
                                                        value={formData.work_area_id}
                                                        onChange={(e) => setFormData({ ...formData, work_area_id: e.target.value, work_line_id: '' })}
                                                        className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-10 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 appearance-none cursor-pointer"
                                                    >
                                                        <option value="">Select Work Area</option>
                                                        {workAreas.map(wa => <option key={wa.id} value={wa.id}>{wa.name}</option>)}
                                                    </select>
                                                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                                </div>
                                            </div>

                                            {formData.role === 'DEO' && formData.work_area_id && (
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 ml-1">Work Line</label>
                                                    <div className="relative">
                                                        <Briefcase size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                                        <select
                                                            required
                                                            value={formData.work_line_id}
                                                            onChange={(e) => setFormData({ ...formData, work_line_id: e.target.value })}
                                                            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-10 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-green-light/20 appearance-none cursor-pointer"
                                                        >
                                                            <option value="">Select Work Line</option>
                                                            {filteredWorkLines.map(wl => <option key={wl.id} value={wl.id}>{wl.name}</option>)}
                                                        </select>
                                                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center justify-between p-4 bg-white/40 border border-white/60 rounded-2xl">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-slate-700">Account Status</span>
                                        <span className="text-xs text-slate-500">Enable or disable access</span>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={formData.is_active}
                                            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                        />
                                        <div className="w-14 h-8 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-green-light/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-brand-green-dark"></div>
                                    </label>
                                </div>

                                <div className="pt-2 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="flex-1 px-6 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-100 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-[2] px-6 py-4 rounded-2xl bg-slate-900 text-white font-bold shadow-lg shadow-brand-green-dark/20 hover:shadow-brand-green-dark/40 hover:scale-[1.02] transition-all duration-300"
                                    >
                                        Save User
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagementPage;