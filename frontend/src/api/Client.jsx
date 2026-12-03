import axios from 'axios'

export const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
    headers: {
        'Content-Type': 'application/json',
    },
})

apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('jwt')
    const accountId = localStorage.getItem('accountId')
    const userId = localStorage.getItem('userId')
    const role = localStorage.getItem('role')

    if (token) config.headers.Authorization = `Bearer ${token}`
    if (accountId) config.headers['X-Account-Id'] = accountId
    if (userId) config.headers['X-User-Id'] = userId
    if (role) config.headers['X-User-Role'] = role

    return config
})

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error.response?.status === 401
            && error.response?.data?.error?.code !== 'INCORRECT_CURRENT_PASSWORD'
        ) {
            ;['jwt', 'role', 'userId', 'accountId'].forEach((key) => localStorage.removeItem(key))
            if (!error.config?.url?.endsWith('/api/v1/auth/login')) {
                window.location.replace('/')
            }
        }
        return Promise.reject(error)
    }
)

export async function apiFetch(url, options = {}) {
    const { body, headers, method = 'GET', ...config } = options
    let data = body
    if (typeof body === 'string') {
        try {
            data = JSON.parse(body)
        } catch {
            data = body
        }
    }

    const response = await apiClient.request({
        url,
        method,
        data,
        headers,
        ...config,
    })

    return {
        ok: true,
        status: response.status,
        json: async () => response.data,
    }
}

export async function apiJson(url, options = {}) {
    try {
        const response = await apiClient.request({
            url,
            method: options.method || 'GET',
            data: options.body
                ? (typeof options.body === 'string' ? JSON.parse(options.body) : options.body)
                : undefined,
            headers: options.headers,
        })
        return response.data
    } catch (error) {
        const message = error.response?.data?.error?.message
        throw new Error(
            message || `Request failed (${error.response?.status || 'network error'})`,
            { cause: error }
        )
    }
}