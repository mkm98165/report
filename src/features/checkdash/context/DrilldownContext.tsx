import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

interface DrilldownState {
    level: number; // 0 = Dashboard, 1 = List/Details, 2 = Snapshot/DeepDive
    type?: string; // 'welder', 'section', 'question', 'checksheet'
    id?: string;   // ID or Key
    title?: string;
    payload?: any; // Data to pass
    breadcrumbs: { label: string; onClick: () => void }[];
}

interface DrilldownContextType {
    state: DrilldownState;
    goToLevel: (level: number, params?: Partial<DrilldownState>) => void;
    reset: () => void;
    openDrilldown: (type: string, id: string, title?: string, payload?: any) => void;
    openSnapshot: (checksheetId: number, payload?: any) => void;
}

const DrilldownContext = createContext<DrilldownContextType | undefined>(undefined);

export const DrilldownProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [searchParams, setSearchParams] = useSearchParams();

    // Initialize from URL
    const getInitialState = (): DrilldownState => {
        const view = searchParams.get('view');
        const level = parseInt(searchParams.get('level') || '0');
        return {
            level: view === 'drilldown' ? level : 0,
            type: searchParams.get('type') || undefined,
            id: searchParams.get('id') || undefined,
            title: searchParams.get('title') || undefined,
            breadcrumbs: []
        };
    };

    const [state, setState] = useState<DrilldownState>(getInitialState);

    // Sync state to URL
    useEffect(() => {
        const params = new URLSearchParams(searchParams);
        if (state.level > 0) {
            params.set('view', 'drilldown');
            params.set('level', state.level.toString());
            if (state.type) params.set('type', state.type);
            if (state.id) params.set('id', state.id);
            if (state.title) params.set('title', state.title);
        } else {
            params.delete('view');
            params.delete('level');
            params.delete('type');
            params.delete('id');
            params.delete('title');
        }
        setSearchParams(params, { replace: true });
    }, [state.level, state.type, state.id]); // Don't run on every render, just when logical state changes

    const goToLevel = (level: number, params?: Partial<DrilldownState>) => {
        setState(prev => ({ ...prev, level, ...params }));
    };

    const reset = () => {
        setState({ level: 0, breadcrumbs: [] });
    };

    const openDrilldown = (type: string, id: string, title?: string, payload?: any) => {
        setState({
            level: 1,
            type,
            id,
            title: title || `${type}: ${id}`,
            payload,
            breadcrumbs: [{ label: 'Dashboard', onClick: reset }]
        });
    };

    const openSnapshot = (checksheetId: number, payload?: any) => {
        setState(prev => ({
            level: 2,
            type: 'snapshot',
            id: checksheetId.toString(),
            title: `Checksheet #${checksheetId}`,
            payload,
            breadcrumbs: [
                { label: 'Dashboard', onClick: reset },
                // Back to L1 if it existed
                ...(prev.level === 1 ? [{
                    label: prev.title || 'Back',
                    onClick: () => goToLevel(1, { level: 1, type: prev.type, id: prev.id, title: prev.title, payload: prev.payload })
                }] : [])
            ]
        }));
    };

    return (
        <DrilldownContext.Provider value={{ state, goToLevel, reset, openDrilldown, openSnapshot }}>
            {children}
        </DrilldownContext.Provider>
    );
};

export const useDrilldown = () => {
    const context = useContext(DrilldownContext);
    if (!context) throw new Error("useDrilldown must be used within DrilldownProvider");
    return context;
};
