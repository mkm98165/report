import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUser } from '@/lib/storage';
import { UserRole } from '@/config/roles';
import { Badge } from '@/components/ui/Badge';

// Mock roles for demonstration if the user object doesn't have a list of roles
// In a real app, this would come from the user object
const AVAILABLE_ROLES = [
    { id: UserRole.OPERATOR, label: 'Operator' },
    { id: UserRole.INSPECTOR, label: 'Inspector' },
    { id: UserRole.SUPERVISOR, label: 'Supervisor' },
    { id: UserRole.MANAGER, label: 'Manager' },
    { id: UserRole.ADMIN, label: 'Admin' },
];

export const RoleSwitcher: React.FC = () => {
    const user = getUser();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleRoleSwitch = (role: string) => {
        // In a real app, this would likely involve an API call to switch context
        // For now, we'll just simulate a switch by navigating (and maybe updating local storage if we were fully implementing it)
        console.log(`Switching to role: ${role}`);
        setIsOpen(false);

        // Simulate navigation based on role
        switch (role) {
            case UserRole.OPERATOR:
                navigate('/operator/dashboard');
                break;
            case UserRole.INSPECTOR:
                navigate('/inspector/dashboard'); // Assuming this route exists
                break;
            case UserRole.SUPERVISOR:
                navigate('/supervisor/dashboard');
                break;
            case UserRole.MANAGER:
                navigate('/manager/dashboard');
                break;
            case UserRole.ADMIN:
                navigate('/admin/jobs');
                break;
        }
    };

    if (!user) return null;

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-sage-deep/10 hover:bg-sage-deep/20 transition-colors border border-sage-deep/20"
            >
                <span className="text-xs font-bold text-sage-dark uppercase tracking-wider">
                    {user.role}
                </span>
                <svg className={`w-3 h-3 text-sage-dark transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-sage-warm/20 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-2 border-b border-sage-warm/10 mb-1">
                        <p className="text-xs font-semibold text-neutral-mid uppercase">Switch Role</p>
                    </div>
                    {AVAILABLE_ROLES.map((role) => (
                        <button
                            key={role.id}
                            onClick={() => handleRoleSwitch(role.id)}
                            className={`w-full text-left px-4 py-2 text-sm hover:bg-mint-soft/30 transition-colors flex items-center justify-between ${user.role === role.id ? 'text-sage-dark font-medium bg-mint-soft/10' : 'text-neutral-dark'}`}
                        >
                            {role.label}
                            {user.role === role.id && (
                                <span className="w-2 h-2 rounded-full bg-sage-deep"></span>
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};
