import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
};

export const attendanceApi = {
    clockIn: () => axios.post(`${API_URL}/attendance/clock-in`, {}, { headers: getAuthHeader() }),
    clockOut: () => axios.post(`${API_URL}/attendance/clock-out`, {}, { headers: getAuthHeader() }),
    getTodayStatus: () => axios.get(`${API_URL}/attendance/today`, { headers: getAuthHeader() }),
    getMyHistory: () => axios.get(`${API_URL}/attendance/my-history`, { headers: getAuthHeader() }),
    getAllAttendance: () => axios.get(`${API_URL}/attendance/all`, { headers: getAuthHeader() }),
};

export const breakApi = {
    startBreak: () => axios.post(`${API_URL}/breaks/start`, {}, { headers: getAuthHeader() }),
    endBreak: () => axios.post(`${API_URL}/breaks/end`, {}, { headers: getAuthHeader() }),
    getTodayBreaks: () => axios.get(`${API_URL}/breaks/today`, { headers: getAuthHeader() }),
};

export const taskApi = {
    createTask: (data) => axios.post(`${API_URL}/tasks`, data, { headers: getAuthHeader() }),
    getAllTasks: () => axios.get(`${API_URL}/tasks`, { headers: getAuthHeader() }),
    getMyTasks: () => axios.get(`${API_URL}/tasks/my`, { headers: getAuthHeader() }),
    submitTask: (id) => axios.post(`${API_URL}/tasks/${id}/submit`, {}, { headers: getAuthHeader() }),
    deleteTask: (id) => axios.delete(`${API_URL}/tasks/${id}`, { headers: getAuthHeader() }),
};

export const leaveApi = {
    applyLeave: (data) => axios.post(`${API_URL}/leave`, data, { headers: getAuthHeader() }),
    getMyLeave: () => axios.get(`${API_URL}/leave/my`, { headers: getAuthHeader() }),
    getAllLeave: () => axios.get(`${API_URL}/leave`, { headers: getAuthHeader() }),
    updateStatus: (id, status) => axios.patch(`${API_URL}/leave/${id}/status`, { status }, { headers: getAuthHeader() }),
};

export const shiftApi = {
    createShift: (data) => axios.post(`${API_URL}/shifts`, data, { headers: getAuthHeader() }),
    getAllShifts: () => axios.get(`${API_URL}/shifts`, { headers: getAuthHeader() }),
    updateShift: (id, data) => axios.put(`${API_URL}/shifts/${id}`, data, { headers: getAuthHeader() }),
    deleteShift: (id) => axios.delete(`${API_URL}/shifts/${id}`, { headers: getAuthHeader() }),
    assignShift: (data) => axios.post(`${API_URL}/shifts/assign`, data, { headers: getAuthHeader() }),
    getMyShifts: () => axios.get(`${API_URL}/shifts/my`, { headers: getAuthHeader() }),
    getAllAssignments: () => axios.get(`${API_URL}/shifts/all-assignments`, { headers: getAuthHeader() }),
    requestSwap: (data) => axios.post(`${API_URL}/shifts/swap-request`, data, { headers: getAuthHeader() }),
    getAllSwaps: () => axios.get(`${API_URL}/shifts/swaps`, { headers: getAuthHeader() }),
    updateSwapStatus: (id, status) => axios.patch(`${API_URL}/shifts/swaps/${id}/status`, { status }, { headers: getAuthHeader() }),
};

export const settingsApi = {
    getDefaultShift: () => axios.get(`${API_URL}/settings/default-shift`, { headers: getAuthHeader() }),
    updateDefaultShift: (data) => axios.put(`${API_URL}/settings/default-shift`, data, { headers: getAuthHeader() }),
};

export const dashboardApi = {
    getHRDashboard: () => axios.get(`${API_URL}/dashboard/hr`, { headers: getAuthHeader() }),
    getEmployeeDashboard: () => axios.get(`${API_URL}/dashboard/employee`, { headers: getAuthHeader() }),
};

export const profileApi = {
    getProfile: () => axios.get(`${API_URL}/profile`, { headers: getAuthHeader() }),
    updateProfile: (data) => axios.put(`${API_URL}/profile`, data, { headers: getAuthHeader() }),
    uploadAvatar: (formData) => axios.post(`${API_URL}/profile/upload`, formData, { 
        headers: { ...getAuthHeader(), 'Content-Type': 'multipart/form-data' } 
    }),
};

export const userApi = {
    getAllEmployees: () => axios.get(`${API_URL}/users`, { headers: getAuthHeader() }),
    createEmployee: (data) => axios.post(`${API_URL}/auth/register`, data, { headers: getAuthHeader() }),
    updateEmployee: (id, data) => axios.put(`${API_URL}/users/${id}`, data, { headers: getAuthHeader() }),
    deleteEmployee: (id) => axios.delete(`${API_URL}/users/${id}`, { headers: getAuthHeader() }),
};
