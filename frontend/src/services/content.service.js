import api from './api';

// Author
export const createContent = (data) => api.post('/content', data);
export const getMyContent = () => api.get('/content/my');
export const updateContent = (id, data) => api.put(`/content/${id}`, data);
export const submitContent = (id) => api.put(`/content/${id}/submit`);
export const deleteContent = (id) => api.delete(`/content/${id}`);
export const getContentById = (id) => api.get(`/content/${id}`);

// Editor
export const getAllContent = (status) =>
  api.get('/content/all', { params: status ? { status } : {} });
export const publishContent = (id) => api.put(`/content/${id}/publish`);
export const rejectContent = (id, reason) => api.put(`/content/${id}/reject`, { reason });
