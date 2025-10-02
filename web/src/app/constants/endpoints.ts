import type { ProviderAdminAccount, System } from '~/types/providers';
import type { SupportedSymbol } from '~/types/symbol';
import type { User } from '~/types/user';

export const API_ENDPOINTS = {
  users: {
    create: '/users/auth/signup',
    login: '/users/auth/signin',
    getById: (id: User['id']) => `/users/${id}`,
    getAll: '/users',
    update: (id: User['id']) => `/users/${id}`,
    delete: (id: User['id']) => `/users/${id}`,
  },
  rithmic: {
    systems: {
      create: '/rithmic/systems',
      getById: (id: System['id']) => `/rithmic/systems/${id}`,
      getAll: '/rithmic/systems',
      update: (id: System['id']) => `/rithmic/systems/${id}`,
      delete: (id: System['id']) => `/rithmic/systems/${id}`,
    },
    adminAccounts: {
      create: '/rithmic/accounts',
      getById: (id: ProviderAdminAccount['id']) => `/rithmic/accounts/${id}`,
      getAll: '/rithmic/accounts',
      update: (id: ProviderAdminAccount['id']) => `/rithmic/accounts/${id}`,
      delete: (id: ProviderAdminAccount['id']) => `/rithmic/accounts/${id}`,
    },
  },
  supportedSymbols: {
    create: '/symbols',
    getById: (id: SupportedSymbol['id']) => `/symbols/${id}`,
    getAll: '/symbols?pageSize=100',
    update: (id: SupportedSymbol['id']) => `/symbols/${id}`,
    delete: (id: SupportedSymbol['id']) => `/symbols/${id}`,
  },
  userPreferences: {
    create: '/users/preferences',
    getByUserId: (id: User['id']) => `/users/${id}/preferences`,
    updateByUserId: (id: User['id']) => `/users/${id}/preferences`,
  },
};
