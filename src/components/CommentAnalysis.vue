<template>
  <div class="component-container">
    <el-autocomplete v-model="selectedSchoolName" :fetch-suggestions="searchSchoolsAsync" placeholder="请先搜索并选择一所大学"
      @select="handleSchoolSelect" clearable class="selector" fit-input-width value-key="value" />
    <div ref="wordCloudChart" class="chart-container"></div>
    <el-dialog v-model="dialogVisible" :title="`关于“${selectedKeyword}”的评论`" width="70%" top="5vh"
      custom-class="comment-dialog">
      <div v-loading="commentsLoading" class="comments-wrapper">
        <div v-if="relatedComments.length === 0" class="no-comments">暂无相关评论</div>
        <ul v-else class="comment-list">
          <li v-for="comment in relatedComments" :key="comment.id" class="comment-item">
            <div class="comment-header"><span class="author">{{ comment.authorName }}</span><span class="vote-count">{{
              comment.voteupCount }} 赞同</span></div>
            <p class="comment-content" v-html="highlightKeyword(comment.content, selectedKeyword)"></p>
          </li>
        </ul>
      </div>
    </el-dialog>
  </div>
</template>
<script setup>
import { ref, onUnmounted } from 'vue';
import { ElAutocomplete, ElDialog } from 'element-plus';
import * as echarts from 'echarts';
import 'echarts-wordcloud';
import { searchUniversities } from '@/api/university.js';
import { getWordCloudData, searchCommentsByKeyword } from '@/api/comment.js';

let myChart = null;
const selectedSchoolName = ref('');
const wordCloudChart = ref(null);
const dialogVisible = ref(false);
const commentsLoading = ref(false);
const selectedKeyword = ref('');
const relatedComments = ref([]);

const searchSchoolsAsync = async (queryString, cb) => {
  if (queryString) {
    try {
      const res = await searchUniversities(queryString);
      cb(res.data.map(uni => ({ value: uni.schoolName })));
    } catch (error) { cb([]); }
  } else { cb([]); }
};

const handleSchoolSelect = async (item) => {
  if (!item || !item.value) return;
  if (!myChart && wordCloudChart.value) {
    myChart = echarts.init(wordCloudChart.value);
    myChart.on('click', async (params) => {
      if (params.data && params.data.name) {
        selectedKeyword.value = params.data.name;
        dialogVisible.value = true;
        commentsLoading.value = true;
        try {
          const res = await searchCommentsByKeyword(selectedSchoolName.value, params.data.name);
          relatedComments.value = res.data;
        } finally {
          commentsLoading.value = false;
        }
      }
    });
  }
  if (!myChart) return;
  myChart.showLoading();
  try {
    const res = await getWordCloudData(item.value);
    myChart.hideLoading();
    myChart.setOption({
      tooltip: { show: true, formatter: '{b}: {c}' },
      series: [{
        type: 'wordCloud', shape: 'circle', data: res.data, sizeRange: [12, 60],
        rotationRange: [-90, 90],
        textStyle: { color: () => `rgb(${Math.round(Math.random() * 180)}, ${Math.round(Math.random() * 180)}, ${Math.round(Math.random() * 180)})` },
        emphasis: { focus: 'self', textStyle: { textShadowBlur: 10, textShadowColor: '#333' } }
      }]
    });
  } catch (error) {
    myChart.hideLoading();
    myChart.setOption({ title: { text: '数据加载失败', left: 'center', top: 'center' } });
  }
};

const highlightKeyword = (content, keyword) => {
  if (!keyword || !content) return content;
  const regex = new RegExp(keyword, 'gi');
  return content.replace(regex, `<strong class="highlight">${keyword}</strong>`);
};

onUnmounted(() => { myChart?.dispose(); });
</script>
<style>
.comment-dialog .el-dialog__body {
  padding-top: 10px;
}
</style>
<style scoped>
.component-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.selector {
  margin-bottom: 20px;
  flex-shrink: 0;
  width: 100%;
}

.chart-container {
  flex-grow: 1;
  min-height: 0;
}

.comments-wrapper {
  min-height: 400px;
  max-height: 60vh;
  overflow-y: auto;
}

.comment-list {
  list-style: none;
  padding: 0;
}

.comment-item {
  border-bottom: 1px solid #eee;
  padding: 15px 5px;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  color: #888;
  font-size: 0.9em;
}

.author {
  font-weight: bold;
  color: #555;
}

.comment-content {
  line-height: 1.8;
  color: #333;
  white-space: pre-wrap;
}

:deep(.highlight) {
  color: #c23531;
  background-color: #fff1f0;
  padding: 2px 4px;
  border-radius: 3px;
}
</style>
