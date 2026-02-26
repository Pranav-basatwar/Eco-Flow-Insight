// API client for EcoFlow Insight backend

const API_BASE_URL = "http://localhost:8000/api";

// ============ Token Management ============

export const getToken = (): string | null => {
    return localStorage.getItem("authToken");
};

export const setToken = (token: string): void => {
    localStorage.setItem("authToken", token);
};

export const removeToken = (): void => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
};

export const getUser = () => {
    const user = localStorage.getItem("authUser");
    return user ? JSON.parse(user) : null;
};

export const setUser = (user: any): void => {
    localStorage.setItem("authUser", JSON.stringify(user));
};

export const isAuthenticated = (): boolean => {
    return !!getToken();
};

// ============ Fetch Wrapper ============

async function apiFetch(
    endpoint: string,
    options: RequestInit = {}
): Promise<any> {
    const token = getToken();
    const headers: Record<string, string> = {
        ...(options.headers as Record<string, string>),
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    // Don't set Content-Type for FormData (browser sets it with boundary)
    if (!(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const error = await response
            .json()
            .catch(() => ({ detail: "Request failed" }));
        throw new Error(error.detail || `HTTP ${response.status}`);
    }

    // Handle CSV downloads
    if (response.headers.get("content-type")?.includes("text/csv")) {
        return response.blob();
    }

    return response.json();
}

// ============ Auth API ============

export const authApi = {
    login: (username: string, password: string) =>
        apiFetch("/auth/login", {
            method: "POST",
            body: JSON.stringify({ username, password }),
        }),

    register: (username: string, password: string) =>
        apiFetch("/auth/register", {
            method: "POST",
            body: JSON.stringify({ username, password }),
        }),
};

// ============ Dataset API ============

export const datasetApi = {
    upload: (file: File) => {
        const formData = new FormData();
        formData.append("file", file);
        return apiFetch("/datasets/upload", {
            method: "POST",
            body: formData,
        });
    },

    list: () => apiFetch("/datasets/"),

    delete: (id: number) =>
        apiFetch(`/datasets/${id}`, { method: "DELETE" }),
};

// ============ Training API ============

export const trainingApi = {
    start: (datasetIds: number[], models: string[]) =>
        apiFetch("/train/", {
            method: "POST",
            body: JSON.stringify({ dataset_ids: datasetIds, models }),
        }),

    getLatestResults: () => apiFetch("/train/results"),

    getRunResults: (runId: number) => apiFetch(`/train/results/${runId}`),
};

// ============ Analysis API ============

export const analysisApi = {
    getForecast: (runId?: number) =>
        apiFetch(`/analysis/forecast${runId ? `?run_id=${runId}` : ""}`),

    getAnomalies: (runId?: number) =>
        apiFetch(`/analysis/anomalies${runId ? `?run_id=${runId}` : ""}`),

    getMetrics: (runId?: number) =>
        apiFetch(`/analysis/metrics${runId ? `?run_id=${runId}` : ""}`),

    getDashboard: () => apiFetch("/analysis/dashboard"),

    downloadReport: async (runId?: number) => {
        const blob = await apiFetch(
            `/analysis/report${runId ? `?run_id=${runId}` : ""}`
        );
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `anomalies-report.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    },
};

// ============ Settings API ============

export const settingsApi = {
    getThresholds: () => apiFetch("/settings/thresholds"),

    updateThresholds: (thresholds: {
        tds: number;
        tss: number;
        ph_min: number;
        ph_max: number;
    }) =>
        apiFetch("/settings/thresholds", {
            method: "PUT",
            body: JSON.stringify(thresholds),
        }),
};
