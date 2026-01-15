import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface GridColumn {
    key: string;
    label: string;
    type: 'READONLY' | 'TEXT' | 'NUMBER' | 'DROPDOWN' | 'BOOLEAN';
    options?: string[]; // For dropdowns
    width?: string;
}

interface GridSchema {
    type: 'FIXED_ROW' | 'DYNAMIC' | 'DYNAMIC_ROW';
    columns: GridColumn[];
    fixed_rows?: Record<string, any>[]; // Array of row objects with "row_id"
}

interface ChecksheetGridProps {
    fieldKey: string;
    schemaJson: string;
    value: any[]; // Array of row objects
    onChange: (newValue: any[]) => void;
    disabled?: boolean;
}

const ChecksheetGrid: React.FC<ChecksheetGridProps> = ({ fieldKey, schemaJson, value = [], onChange, disabled }) => {
    const [schema, setSchema] = useState<GridSchema | null>(null);

    useEffect(() => {
        try {
            const parsed = JSON.parse(schemaJson);
            setSchema(parsed);

            // Initialize fixed rows if value is empty
            if (parsed.type === 'FIXED_ROW' && (!value || value.length === 0) && parsed.fixed_rows) {
                onChange(parsed.fixed_rows);
            }
        } catch (e) {
            console.error("Invalid Grid Schema", e);
        }
    }, [schemaJson]);

    if (!schema) return <div className="text-red-500 text-sm">Invalid Grid Configuration</div>;

    const handleCellChange = (rowIndex: number, colKey: string, cellValue: any) => {
        if (disabled) return;
        const newValue = [...(value || [])];
        if (!newValue[rowIndex]) newValue[rowIndex] = {};

        newValue[rowIndex] = {
            ...newValue[rowIndex],
            [colKey]: cellValue
        };
        onChange(newValue);
    };

    const handleAddRow = () => {
        if (disabled) return;
        const newValue = [...(value || []), {}];
        onChange(newValue);
    };

    const handleRemoveRow = (index: number) => {
        if (disabled) return;
        const newValue = [...(value || [])];
        newValue.splice(index, 1);
        onChange(newValue);
    };

    // Helper to get row ID for fixed rows (to prevent index shifts if stored out of order)
    // For now, we assume fixed rows maintain index order, or use a hidden 'row_id'

    return (
        <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b">
                        <tr>
                            {schema.columns.map((col) => (
                                <th key={col.key} className="px-4 py-3 min-w-[100px]" style={{ width: col.width }}>
                                    {col.label}
                                </th>
                            ))}
                            {(schema.type === 'DYNAMIC' || schema.type === 'DYNAMIC_ROW') && !disabled && (
                                <th className="px-4 py-3 w-10"></th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {/* If Fixed Grid, use value (which should match fixed_rows) or fallback to fixed_rows length */}
                        {((value && value.length > 0) ? value : (schema.fixed_rows || []))
                            .map((row, rowIndex) => (
                                <tr key={rowIndex} className="hover:bg-slate-50/50">
                                    {schema.columns.map((col) => {
                                        const cellValue = value?.[rowIndex]?.[col.key] ?? (schema.fixed_rows?.[rowIndex]?.[col.key] || '');
                                        const isReadOnly = col.type === 'READONLY' || (schema.type === 'FIXED_ROW' && schema.fixed_rows?.[rowIndex]?.[col.key]);

                                        return (
                                            <td key={col.key} className="p-2">
                                                {isReadOnly ? (
                                                    <div className="px-2 py-1.5 text-slate-700 bg-slate-100/50 rounded border border-transparent">
                                                        {cellValue}
                                                    </div>
                                                ) : (
                                                    <>
                                                        {col.type === 'TEXT' && (
                                                            <input
                                                                type="text"
                                                                className="w-full px-2 py-1.5 border rounded focus:ring-1 focus:ring-brand-blue outline-none"
                                                                value={cellValue}
                                                                onChange={(e) => handleCellChange(rowIndex, col.key, e.target.value)}
                                                                disabled={disabled}
                                                            />
                                                        )}
                                                        {col.type === 'NUMBER' && (
                                                            <input
                                                                type="number"
                                                                className="w-full px-2 py-1.5 border rounded focus:ring-1 focus:ring-brand-blue outline-none"
                                                                value={cellValue}
                                                                onChange={(e) => handleCellChange(rowIndex, col.key, e.target.value)}
                                                                disabled={disabled}
                                                            />
                                                        )}
                                                        {col.type === 'DROPDOWN' && (
                                                            <select
                                                                className="w-full px-2 py-1.5 border rounded focus:ring-1 focus:ring-brand-blue outline-none bg-white"
                                                                value={cellValue}
                                                                onChange={(e) => handleCellChange(rowIndex, col.key, e.target.value)}
                                                                disabled={disabled}
                                                            >
                                                                <option value="">-</option>
                                                                {col.options?.map(opt => (
                                                                    <option key={opt} value={opt}>{opt}</option>
                                                                ))}
                                                            </select>
                                                        )}
                                                        {col.type === 'BOOLEAN' && (
                                                            <select
                                                                className="w-full px-2 py-1.5 border rounded focus:ring-1 focus:ring-brand-blue outline-none bg-white"
                                                                value={cellValue === true ? "YES" : cellValue === false ? "NO" : ""}
                                                                onChange={(e) => handleCellChange(rowIndex, col.key, e.target.value === "YES")}
                                                                disabled={disabled}
                                                            >
                                                                <option value="">-</option>
                                                                <option value="YES">YES</option>
                                                                <option value="NO">NO</option>
                                                            </select>
                                                        )}
                                                    </>
                                                )}
                                            </td>
                                        );
                                    })}
                                    {(schema.type === 'DYNAMIC' || schema.type === 'DYNAMIC_ROW') && !disabled && (
                                        <td className="p-2 text-center">
                                            <button
                                                onClick={() => handleRemoveRow(rowIndex)}
                                                className="text-slate-400 hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}

                        {/* Fallback for empty dynamic grid */}
                        {(schema.type === 'DYNAMIC' || schema.type === 'DYNAMIC_ROW') && (!value || value.length === 0) && (
                            <tr>
                                <td colSpan={schema.columns.length + 1} className="text-center py-4 text-slate-400 italic">
                                    No entries. Add a row to start.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {(schema.type === 'DYNAMIC' || schema.type === 'DYNAMIC_ROW') && !disabled && (
                <div className="bg-slate-50 border-t p-2 flex justify-center">
                    <button
                        onClick={handleAddRow}
                        className="flex items-center gap-2 text-sm font-semibold text-brand-blue hover:bg-white px-4 py-1.5 rounded-lg border border-transparent hover:border-brand-blue/20 transition-all shadow-sm"
                    >
                        <Plus size={16} /> Add Row
                    </button>
                </div>
            )}
        </div>
    );
};

export default ChecksheetGrid;
