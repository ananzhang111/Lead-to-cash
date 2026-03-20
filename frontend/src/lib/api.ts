// Use environment variable for API URL, fallback to relative path for production
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace('3002', '3001') : 'http://localhost:3001');

// Log API base URL for debugging
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log('[API] Using base URL:', API_BASE_URL);
}

const getHeaders = (isMultipart = false) => {
    const headers: any = {};
    if (!isMultipart) {
        headers["Content-Type"] = "application/json";
    }
    if (typeof window !== "undefined") {
        const token = localStorage.getItem("token");
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }
    }
    return headers;
};

const handleResponse = async (res: Response) => {
    if (res.status === 401) {
        if (typeof window !== "undefined" && !window.location.pathname.includes('/login')) {
            window.location.href = '/login';
        }
        throw new Error("Unauthorized");
    }

    const rawBody = await res.text();
    const hasBody = rawBody.trim().length > 0;
    let parsedBody: any = null;

    if (hasBody) {
        try {
            parsedBody = JSON.parse(rawBody);
        } catch {
            parsedBody = null;
        }
    }

    if (!res.ok) {
        const errorMessage =
            (parsedBody && typeof parsedBody === "object" && parsedBody.message) ||
            rawBody ||
            res.statusText ||
            `Request failed: ${res.status}`;
        // Don't log 401 errors as they're handled by redirect
        if (res.status !== 401) {
            console.error(`API Error:`, res.status, errorMessage);
        }
        throw new Error(errorMessage);
    }

    if (!hasBody) {
        return null;
    }

    return parsedBody ?? rawBody;
};

export const api = {
    get: async (endpoint: string) => {
        try {
            const url = `${API_BASE_URL}${endpoint}`;
            const res = await fetch(url, {
                headers: getHeaders(),
            });
            return handleResponse(res);
        } catch (error) {
            console.error(`[API] GET ${endpoint} failed:`, error);
            throw error;
        }
    },
    post: async (endpoint: string, data: any) => {
        try {
            const url = `${API_BASE_URL}${endpoint}`;
            const res = await fetch(url, {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify(data),
            });
            return handleResponse(res);
        } catch (error) {
            console.error(`[API] POST ${endpoint} failed:`, error);
            throw error;
        }
    },
    patch: async (endpoint: string, data: any) => {
        try {
            const url = `${API_BASE_URL}${endpoint}`;
            const res = await fetch(url, {
                method: "PATCH",
                headers: getHeaders(),
                body: JSON.stringify(data),
            });
            return handleResponse(res);
        } catch (error) {
            console.error(`[API] PATCH ${endpoint} failed:`, error);
            throw error;
        }
    },
    upload: async (endpoint: string, formData: FormData) => {
        const res = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: "POST",
            headers: getHeaders(true),
            body: formData,
        });
        return handleResponse(res);
    },
    uploadWithProgress: (
        endpoint: string,
        formData: FormData,
        onProgress: (progress: number) => void
    ): Promise<any> => {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open("POST", `${API_BASE_URL}${endpoint}`);

            const headers = getHeaders(true);
            Object.keys(headers).forEach(key => {
                xhr.setRequestHeader(key, headers[key]);
            });

            xhr.upload.onprogress = (event) => {
                if (event.lengthComputable) {
                    const percentComplete = (event.loaded / event.total) * 100;
                    onProgress(percentComplete);
                }
            };

            xhr.onload = async () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    try {
                        const response = JSON.parse(xhr.responseText);
                        resolve(response);
                    } catch (e) {
                        resolve(xhr.responseText);
                    }
                } else {
                    let errorMessage = xhr.statusText;
                    try {
                        const errorData = JSON.parse(xhr.responseText);
                        errorMessage = errorData.message || JSON.stringify(errorData);
                    } catch (e) {
                        // ignore
                    }
                    if (xhr.status === 401) {
                        if (typeof window !== "undefined" && !window.location.pathname.includes('/login')) {
                            window.location.href = '/login';
                        }
                    }
                    reject(new Error(errorMessage));
                }
            };

            xhr.onerror = () => {
                reject(new Error("Network Error"));
            };

            xhr.send(formData);
        });
    },
    delete: async (endpoint: string) => {
        const res = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: "DELETE",
            headers: getHeaders(),
        });
        return handleResponse(res);
    }
};
