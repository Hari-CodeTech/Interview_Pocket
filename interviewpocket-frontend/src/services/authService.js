import api from './api';

/**
 * Real Spring Boot Authentication APIs
 */

export const loginApi = async ({ email, password }) => {
  const response = await api.post('/auth/login', {
    email: email?.trim(),
    username: email?.trim(),
    password
  });
  return response.data;
};

export const registerApi = async ({ fullName, email, password, verificationToken }) => {
  const response = await api.post('/auth/register', {
    fullName: fullName?.trim(),
    email: email?.trim(),
    password,
    verificationToken
  });
  return response.data;
};

export const sendOtpApi = async (email) => {
  const response = await api.post('/auth/send-otp', {
    email: email?.trim()
  });
  return response.data;
};

export const verifyOtpApi = async ({ email, otp }) => {
  const response = await api.post('/auth/verify-otp', {
    email: email?.trim(),
    otp: otp?.trim()
  });
  return response.data;
};

export const verifyLoginOtpApi = async ({ twoStepToken, otp }) => {
  const response = await api.post('/auth/verify-login-otp', {
    twoStepToken,
    otp: otp?.trim()
  });
  return response.data;
};

export const resendLoginOtpApi = async (twoStepToken) => {
  const response = await api.post('/auth/resend-login-otp', {
    twoStepToken
  });
  return response.data;
};

export const getGoogleStatusApi = async () => {
  const response = await api.get('/auth/google-status');
  return response.data;
};

export const googleAuthApi = async ({ idToken, setupToken, password }) => {
  const response = await api.post('/auth/google', {
    idToken,
    setupToken,
    password
  });
  return response.data;
};

export const getMeApi = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};
