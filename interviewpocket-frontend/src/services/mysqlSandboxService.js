import api from './api';

export const getMysqlChallengesApi = async () => {
  const response = await api.get('/mysql-sandbox/challenges');
  return response.data;
};

export const getMysqlSchemaApi = async () => {
  const response = await api.get('/mysql-sandbox/schema');
  return response.data;
};

export const executeMysqlQueryApi = async ({ challengeId = null, sql, mode = 'RUN' }) => {
  const response = await api.post('/mysql-sandbox/execute', {
    challengeId,
    sql,
    mode
  });
  return response.data;
};

export const resetMysqlSandboxApi = async () => {
  const response = await api.post('/mysql-sandbox/reset');
  return response.data;
};
