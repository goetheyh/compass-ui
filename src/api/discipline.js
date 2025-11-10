import axios from 'axios'
const apiClient = axios.create({ baseURL: 'http://localhost:8080/api', timeout: 20000 })

export const getDisciplineNames = () => apiClient.get('/disciplines/names')
export const getRankByDisciplineName = (name) =>
  apiClient.get('/disciplines/rank', { params: { name } })
