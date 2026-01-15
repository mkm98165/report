import http from '@/lib/httpClient';

const API_URL = '/checkdash';

export const getOverview = async (filters: any) => {
    const response = await http.get(`${API_URL}/overview`, { params: filters });
    return response.data;
};

export const getOccurrences = async (filters: any) => {
    const response = await http.get(`${API_URL}/occurrences`, { params: filters });
    return response.data;
};

export const getWelders = async (filters: any) => {
    const response = await http.get(`${API_URL}/welders`, { params: filters });
    return response.data;
};

export const getSections = async (filters: any) => {
    const response = await http.get(`${API_URL}/sections`, { params: filters });
    return response.data;
};

export const getNumericParams = async (filters: any) => {
    const response = await http.get(`${API_URL}/numeric/params`, { params: filters });
    return response.data;
};

export const getNumericScatter = async (key: string, filters: any) => {
    const response = await http.get(`${API_URL}/numeric/scatter`, {
        params: { ...filters, param_key: key }
    });
    return response.data;
};

export const getInsights = async (): Promise<any[]> => {
    const response = await http.get(`${API_URL}/insights`);
    return response.data;
};

export const getChecksheetSnapshot = async (id: number): Promise<any> => {
    const response = await http.get(`${API_URL}/checksheets/${id}/snapshot`);
    return response.data;
};

export const getExportUrl = (type: 'overview' | 'occurrences', filters: any) => {
    // Unused helper
    return '';
};

export const downloadExport = async (type: 'overview' | 'occurrences', filters: any) => {
    const response = await http.get(`${API_URL}/export/csv`, {
        params: { type, ...filters },
        responseType: 'blob'
    });

    // Create blob link to download
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `checkdash_${type}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
};
