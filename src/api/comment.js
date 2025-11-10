import axios from 'axios'
const apiClient = axios.create({ baseURL: 'http://localhost:8080/api', timeout: 30000 })

// 获取词云数据
export const getWordCloudData = (schoolName) =>
  apiClient.get('/comments/wordcloud', { params: { schoolName } })

// 【新增】根据学校和关键词搜索评论
export const searchCommentsByKeyword = (schoolName, keyword) => {
  return apiClient.get('/comments/search', {
    params: { schoolName, keyword },
  })
}
