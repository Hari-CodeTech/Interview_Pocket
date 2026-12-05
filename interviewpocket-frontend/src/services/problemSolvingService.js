import api from './api';

export const getPsCategoriesApi = async () => (await api.get('/problem-solving/categories')).data;

export const getPsDashboardApi = async () => (await api.get('/problem-solving/dashboard')).data;

export const getPsProblemsApi = async (params = {}) =>
  (await api.get('/problem-solving/problems', { params })).data;

export const getPsProblemDetailApi = async (slug) =>
  (await api.get(`/problem-solving/problems/${slug}`)).data;

export const getPsHintsApi = async (slug, level = 1) =>
  (await api.get(`/problem-solving/problems/${slug}/hints`, { params: { level } })).data;

export const getPsSolutionApi = async (slug) =>
  (await api.get(`/problem-solving/problems/${slug}/solution`)).data;

export const runPsCodeApi = async (slug, { language, code, customInput = '' }) =>
  (await api.post(
    `/problem-solving/problems/${slug}/run`,
    { language, code, customInput },
    { timeout: 180000 }
  )).data;

export const submitPsCodeApi = async (slug, { language, code, assessmentId = null }) =>
  (await api.post(
    `/problem-solving/problems/${slug}/submit`,
    { language, code, assessmentId },
    { timeout: 240000 }
  )).data;

export const getPsProblemSubmissionsApi = async (slug) =>
  (await api.get(`/problem-solving/problems/${slug}/submissions`)).data;

export const getPsAllSubmissionsApi = async () =>
  (await api.get('/problem-solving/submissions')).data;

export const getPsBookmarksApi = async () =>
  (await api.get('/problem-solving/bookmarks')).data;

export const addPsBookmarkApi = async (problemId) =>
  (await api.post(`/problem-solving/bookmarks/${problemId}`)).data;

export const removePsBookmarkApi = async (problemId) =>
  (await api.delete(`/problem-solving/bookmarks/${problemId}`)).data;

export const getPsDailyChallengeApi = async () =>
  (await api.get('/problem-solving/daily-challenge')).data;

export const startPsAssessmentApi = async (payload) =>
  (await api.post('/problem-solving/assessments/start', payload)).data;

export const getPsAssessmentsApi = async () =>
  (await api.get('/problem-solving/assessments')).data;

export const getPsAssessmentDetailApi = async (id) =>
  (await api.get(`/problem-solving/assessments/${id}`)).data;

export const finishPsAssessmentApi = async (id) =>
  (await api.post(`/problem-solving/assessments/${id}/finish`)).data;

// Admin Problem Solving APIs
export const getAdminPsAnalyticsApi = async () =>
  (await api.get('/admin/problem-solving/analytics')).data;

export const getAdminPsCategoriesApi = async () =>
  (await api.get('/admin/problem-solving/categories')).data;

export const createAdminPsCategoryApi = async (data) =>
  (await api.post('/admin/problem-solving/categories', data)).data;

export const updateAdminPsCategoryApi = async (id, data) =>
  (await api.put(`/admin/problem-solving/categories/${id}`, data)).data;

export const deleteAdminPsCategoryApi = async (id) =>
  (await api.delete(`/admin/problem-solving/categories/${id}`)).data;

export const getAdminPsProblemsApi = async () =>
  (await api.get('/admin/problem-solving/problems')).data;

export const getAdminPsProblemDetailApi = async (id) =>
  (await api.get(`/admin/problem-solving/problems/${id}`)).data;

export const createAdminPsProblemApi = async (data) =>
  (await api.post('/admin/problem-solving/problems', data)).data;

export const updateAdminPsProblemApi = async (id, data) =>
  (await api.put(`/admin/problem-solving/problems/${id}`, data)).data;

export const deleteAdminPsProblemApi = async (id) =>
  (await api.delete(`/admin/problem-solving/problems/${id}`)).data;
