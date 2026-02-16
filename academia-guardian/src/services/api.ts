import axios from 'axios';

const API_BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

// Utility to get auth header
function getAuthHeader() {
  const token = localStorage.getItem('authToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const apiClient = {
  // Students
  getAllStudents: async () => {
    const response = await axios.get(`${API_BASE}/api/students`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  getStudentsByDepartment: async (department) => {
    const response = await axios.get(`${API_BASE}/api/students/department/${department}`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  getStudentsByFaculty: async (facultyId) => {
    const response = await axios.get(`${API_BASE}/api/faculty/${facultyId}/students`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  // Faculty
  getAllFaculty: async () => {
    const response = await axios.get(`${API_BASE}/api/faculty`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  getFacultyByDepartment: async (department) => {
    const response = await axios.get(`${API_BASE}/api/faculty/department/${department}`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  // Admin
  getAllAdmins: async () => {
    const response = await axios.get(`${API_BASE}/api/admins`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  // Assignments
  assignStudentToFaculty: async (studentId, facultyId) => {
    const response = await axios.post(
      `${API_BASE}/api/admin/assign-student`,
      { studentId, facultyId },
      { headers: getAuthHeader() }
    );
    return response.data;
  },

  removeStudentFromFaculty: async (studentId) => {
    const response = await axios.post(
      `${API_BASE}/api/admin/remove-student`,
      { studentId },
      { headers: getAuthHeader() }
    );
    return response.data;
  },

  // Current user profiles
  getCurrentStudentProfile: async () => {
    const response = await axios.get(`${API_BASE}/api/me/student`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  getCurrentFacultyProfile: async () => {
    const response = await axios.get(`${API_BASE}/api/me/faculty`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  // Activity logs (admin-only)
  getActivityLogs: async () => {
    const response = await axios.get(`${API_BASE}/api/activity/logs`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },
};
