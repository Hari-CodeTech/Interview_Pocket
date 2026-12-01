import api from './api';

const AI_START_TIMEOUT_MS = 180000;
const AI_TURN_TIMEOUT_MS = 180000;
const AI_EVALUATION_TIMEOUT_MS = 240000;
const inFlightReportRequests = new Map();

/**
 * Checks local Ollama inference engine availability and model configuration.
 */
export const getOllamaStatusApi = async () => {
  try {
    const response = await api.get('/mock-interviews/status');
    return response.data;
  } catch (error) {
    console.warn('Ollama status check failed:', error);
    return {
      online: false,
      baseUrl: 'http://localhost:11434',
      configuredModel: 'llama3.2',
      availableModels: [],
      message: 'Ollama is offline or unreachable.',
      hardwareReady: false
    };
  }
};

/**
 * Starts a new mock interview session for the authenticated student.
 */
export const startMockInterviewApi = async (config) => {
  const response = await api.post('/mock-interviews/start', config, {
    timeout: AI_START_TIMEOUT_MS
  });
  return response.data;
};

/**
 * Retrieves interview session details including question list and current question.
 */
export const getMockInterviewApi = async (id) => {
  const response = await api.get(`/mock-interviews/${id}`);
  return response.data;
};

/**
 * Submits an answer (text or voice transcript) for a question.
 */
export const submitAnswerApi = async (id, answerData) => {
  const response = await api.post(`/mock-interviews/${id}/answers`, answerData, {
    timeout: AI_TURN_TIMEOUT_MS
  });
  return response.data;
};

/**
 * Updates interview status (e.g. PAUSED, IN_PROGRESS, COMPLETED, TERMINATED).
 */
export const updateInterviewStatusApi = async (id, status) => {
  const response = await api.put(`/mock-interviews/${id}/status`, { status });
  return response.data;
};

/**
 * Retrieves the authenticated student's mock interview history.
 */
export const getInterviewHistoryApi = async () => {
  const response = await api.get('/mock-interviews/history');
  return response.data;
};

/**
 * Generates or retrieves the stored detailed evaluation report for an interview.
 */
export const getInterviewReportApi = async (id) => {
  const key = String(id);
  if (inFlightReportRequests.has(key)) {
    return inFlightReportRequests.get(key);
  }
  const req = api.get(`/mock-interviews/${id}/report`, {
    timeout: AI_EVALUATION_TIMEOUT_MS
  }).then((res) => res.data)
    .finally(() => {
      inFlightReportRequests.delete(key);
    });
  inFlightReportRequests.set(key, req);
  return req;
};

/**
 * Forces a fresh re-evaluation of the completed interview session.
 */
export const reEvaluateInterviewApi = async (id) => {
  const response = await api.post(`/mock-interviews/${id}/evaluate`, {}, {
    timeout: AI_EVALUATION_TIMEOUT_MS
  });
  return response.data;
};

/**
 * Retrieves aggregated mock interview performance analytics for the authenticated student.
 */
export const getInterviewAnalyticsApi = async () => {
  const response = await api.get('/mock-interviews/analytics');
  return response.data;
};
