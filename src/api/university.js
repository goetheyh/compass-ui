import axios from 'axios'
const apiClient = axios.create({ baseURL: 'http://localhost:8080/api', timeout: 20000 })

export const getAllUniversitiesForMap = () => apiClient.get('/universities/all')
export const getUniversityDetailByName = (schoolName) =>
  apiClient.get(`/universities/detail/${encodeURIComponent(schoolName)}`)
export const searchUniversities = (keyword) =>
  apiClient.get('/universities/search', { params: { name: keyword } })

// 【新增】根据多个学校名称获取对比数据
export const getComparisonData = (schoolNames) => {
  return apiClient.get('/universities/compare', {
    params: { names: schoolNames.join(',') },
  })
}
