export const API_ENDPOINTS = {

  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout'
  },

  USERS: {
    GET_ALL: '/users',
    SEARCH: '/users/search',
    GET_BY_ID: (id: number) => `/user/${id}`,
    CREATE: '/users',
    UPDATE: (id: number) => `/user/${id}`,
    DELETE: (id: number) => `/user/${id}`
  },

  ORGANIZATIONS: {
    GET_ALL: '/organizations',
    GET_BY_ID: (id: number) => `/organizations/${id}`
  }

};