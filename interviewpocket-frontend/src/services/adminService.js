import api from './api';

export const getAdminOverviewApi = async () => (await api.get('/admin/overview')).data;

// Subjects
export const getAdminSubjectsApi = async () => (await api.get('/admin/subjects')).data;
export const createAdminSubjectApi = async (data) => (await api.post('/admin/subjects', data)).data;
export const updateAdminSubjectApi = async (id, data) => (await api.put(`/admin/subjects/${id}`, data)).data;
export const deleteAdminSubjectApi = async (id) => (await api.delete(`/admin/subjects/${id}`)).data;

// Modules
export const getAdminModulesApi = async (subjectId) =>
  (await api.get('/admin/modules', { params: subjectId ? { subjectId } : {} })).data;
export const createAdminModuleApi = async (data) => (await api.post('/admin/modules', data)).data;
export const updateAdminModuleApi = async (id, data) => (await api.put(`/admin/modules/${id}`, data)).data;
export const deleteAdminModuleApi = async (id) => (await api.delete(`/admin/modules/${id}`)).data;

// Topics
export const getAdminTopicsApi = async ({ subjectId, moduleId } = {}) =>
  (await api.get('/admin/topics', { params: { ...(subjectId ? { subjectId } : {}), ...(moduleId ? { moduleId } : {}) } })).data;
export const createAdminTopicApi = async (data) => (await api.post('/admin/topics', data)).data;
export const updateAdminTopicApi = async (id, data) => (await api.put(`/admin/topics/${id}`, data)).data;
export const deleteAdminTopicApi = async (id) => (await api.delete(`/admin/topics/${id}`)).data;

// Notes & RAG
export const getAdminNoteByTopicApi = async (topicId) => (await api.get(`/admin/notes/topic/${topicId}`)).data;
export const saveAdminNoteByTopicApi = async (topicId, data) => (await api.put(`/admin/notes/topic/${topicId}`, data)).data;
export const ingestAdminTopicRagApi = async (topicId) => (await api.post(`/admin/rag/ingest/${topicId}`)).data;

// Interview Questions
export const getAdminQuestionsApi = async ({ subjectId, topicId, status } = {}) =>
  (await api.get('/admin/questions', {
    params: {
      ...(subjectId ? { subjectId } : {}),
      ...(topicId ? { topicId } : {}),
      ...(status ? { status } : {})
    }
  })).data;
export const createAdminQuestionApi = async (data) => (await api.post('/admin/questions', data)).data;
export const updateAdminQuestionApi = async (id, data) => (await api.put(`/admin/questions/${id}`, data)).data;
export const updateAdminQuestionStatusApi = async (id, status, reason = '') =>
  (await api.patch(`/admin/questions/${id}/status`, { status, reason })).data;
export const deleteAdminQuestionApi = async (id) => (await api.delete(`/admin/questions/${id}`)).data;

// Quiz MCQs
export const getAdminMcqsApi = async ({ subjectId, topicId, status } = {}) =>
  (await api.get('/admin/mcqs', {
    params: {
      ...(subjectId ? { subjectId } : {}),
      ...(topicId ? { topicId } : {}),
      ...(status ? { status } : {})
    }
  })).data;
export const createAdminMcqApi = async (data) => (await api.post('/admin/mcqs', data)).data;
export const updateAdminMcqApi = async (id, data) => (await api.put(`/admin/mcqs/${id}`, data)).data;
export const updateAdminMcqStatusApi = async (id, status, reason = '') =>
  (await api.patch(`/admin/mcqs/${id}/status`, { status, reason })).data;
export const deleteAdminMcqApi = async (id) => (await api.delete(`/admin/mcqs/${id}`)).data;

// MySQL Query Box Challenges
export const getAdminQueryChallengesApi = async () => (await api.get('/admin/query-challenges')).data;
export const createAdminQueryChallengeApi = async (data) => (await api.post('/admin/query-challenges', data)).data;
export const updateAdminQueryChallengeApi = async (id, data) => (await api.put(`/admin/query-challenges/${id}`, data)).data;
export const deleteAdminQueryChallengeApi = async (id) => (await api.delete(`/admin/query-challenges/${id}`)).data;

// Users & Roles
export const getAdminUsersApi = async () => (await api.get('/admin/users')).data;
export const updateAdminUserRoleApi = async (id, role) =>
  (await api.patch(`/admin/users/${id}/role`, { role })).data;
