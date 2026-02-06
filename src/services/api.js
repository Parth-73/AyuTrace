const API_BASE_URL = 'http://localhost:3000/api';

// Get auth token from localStorage
const getAuthToken = () => localStorage.getItem('authToken') || localStorage.getItem('ayutrace_auth_token');

// API helper function
async function apiRequest(endpoint, options = {}) {
    try {
        const token = getAuthToken();
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        console.log('API Request:', `${API_BASE_URL}${endpoint}`, options);

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers,
        });

        const data = await response.json();
        console.log('API Response:', data);

        if (!response.ok) {
            throw new Error(data.error || 'API request failed');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Auth API
export const authAPI = {
    register: (userData) => apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
    }),

    login: async (credentials) => {
        const data = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        });
        if (data.token) {
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('ayutrace_auth_token', data.token); // Also store with new key for compatibility
            localStorage.setItem('user', JSON.stringify(data.user));
        }
        return data;
    },

    logout: () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('ayutrace_auth_token');
        localStorage.removeItem('user');
    },

    getCurrentUser: () => {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },
};

// Blockchain API
export const blockchainAPI = {
    addBlock: (blockData) => apiRequest('/blockchain/addBlock', {
        method: 'POST',
        body: JSON.stringify(blockData),
    }),

    getChain: (batchId) => apiRequest(`/blockchain/chain/${batchId}`),

    getAllBatches: () => apiRequest('/blockchain/batches'),
};
