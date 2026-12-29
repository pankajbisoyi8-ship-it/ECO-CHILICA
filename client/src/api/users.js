import { apiClient, isMockMode, mockDelay } from './client';
import initialUsers from '../mocks/users.json';

const USERS_KEY = 'ecowatch_mock_users';

const getUsersStore = () => {
  const data = localStorage.getItem(USERS_KEY);
  if (!data) {
    localStorage.setItem(USERS_KEY, JSON.stringify(initialUsers));
    return initialUsers;
  }
  try {
    return JSON.parse(data);
  } catch {
    return initialUsers;
  }
};

const saveUsersStore = (data) => localStorage.setItem(USERS_KEY, JSON.stringify(data));

export const getUsers = async () => {
  if (isMockMode) {
    await mockDelay(250);
    const users = getUsersStore();
    return { data: users, total: users.length };
  }
  return apiClient.get('/users');
};

export const createUser = async (userData) => {
  if (isMockMode) {
    await mockDelay(400);
    const users = getUsersStore();
    if (users.some((u) => u.email.toLowerCase() === userData.email.toLowerCase())) {
      throw { status: 409, message: 'A user with this email already exists' };
    }
    const newUser = {
      id: Date.now(),
      name: userData.name,
      email: userData.email,
      role: userData.role || 'verifier',
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    saveUsersStore(users);
    return { data: newUser };
  }
  return apiClient.post('/users', userData);
};

export const updateUser = async (id, userData) => {
  if (isMockMode) {
    await mockDelay(300);
    const users = getUsersStore();
    const idx = users.findIndex((u) => String(u.id) === String(id));
    if (idx === -1) throw { status: 404, message: 'User not found' };

    users[idx] = { ...users[idx], ...userData };
    saveUsersStore(users);
    return { data: users[idx] };
  }
  return apiClient.patch(`/users/${id}`, userData);
};
