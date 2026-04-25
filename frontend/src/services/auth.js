import api from './api'

export const login = async (data) => {
  const res = await api.post('/auth/login', data)
  if (res.data.email) {
    localStorage.setItem('user_email', res.data.email)
  }
  return res
}

export const register = (data) => api.post('/auth/register', data)

export const logout = () => {
  localStorage.clear()
  window.location.href = '/login'
}

export const isAuth = () => !!localStorage.getItem('access_token')
