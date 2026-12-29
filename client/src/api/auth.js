import { apiClient, isMockMode, mockDelay } from './client';
import usersMock from '../mocks/users.json';

export const login = async (email, password) => {
  if (isMockMode) {
    await mockDelay(400);
    const user = usersMock.find(
      (u) => u.email.toLowerCase() === email.toLowerCase().trim() && u.isActive
    );

    // Accept mock password or any demo password >= 6 chars for testing
    if (user && (password === 'admin123' || password === 'verifier123' || password.length >= 6)) {
      const token = `mock_jwt_token_${user.id}_${Date.now()}`;
      localStorage.setItem('ecowatch_token', token);
      localStorage.setItem('ecowatch_user', JSON.stringify(user));
      return { token, user };
    }

    throw { status: 401, message: 'Invalid email or password' };
  }

  const res = await apiClient.post('/auth/login', { email, password });
  const { token, user } = res.data || res;
  localStorage.setItem('ecowatch_token', token);
  localStorage.setItem('ecowatch_user', JSON.stringify(user));
  return { token, user };
};

export const getCurrentUser = async () => {
  const token = localStorage.getItem('ecowatch_token');
  if (!token) return null;

  if (isMockMode) {
    await mockDelay(150);
    const stored = localStorage.getItem('ecowatch_user');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return usersMock[0];
      }
    }
    return usersMock[0];
  }

  const res = await apiClient.get('/auth/me');
  return res.data || res;
};

export const logout = async () => {
  if (isMockMode) {
    await mockDelay(100);
  } else {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    }
  }
  localStorage.removeItem('ecowatch_token');
  localStorage.removeItem('ecowatch_user');
};
