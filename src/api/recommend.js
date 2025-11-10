import axios from 'axios'
const apiClient = axios.create({ baseURL: 'http://localhost:8080/api', timeout: 120000 }) // AI 请求可能非常耗时，延长到2分钟

// 提交问题给 AI 顾问
export const askAI = (payload) => {
  return apiClient.post('/recommend/ask', payload)
}
