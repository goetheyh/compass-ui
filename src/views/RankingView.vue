<template>
  <div class="view-container">
    <el-tabs v-model="activeTab" class="view-tabs">
      <el-tab-pane label="专业排名查询" name="major-rank" lazy>
        <MajorRankSearch />
      </el-tab-pane>
      <el-tab-pane label="口碑舆情分析" name="comment-analysis" lazy>
        <CommentAnalysis />
      </el-tab-pane>
      <el-tab-pane label="院校实力对比" name="school-compare" lazy>
        <SchoolCompare />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { ElTabs, ElTabPane } from 'element-plus';
import MajorRankSearch from '@/components/MajorRankSearch.vue';
import CommentAnalysis from '@/components/CommentAnalysis.vue';
import SchoolCompare from '@/components/SchoolCompare.vue';

const activeTab = ref('major-rank');
</script>

<style scoped>
.view-container {
  display: flex;
  flex-direction: column;
  background-color: #fff;
  padding: 24px;
  border-radius: 4px;
  height: 100%;
}

.view-tabs {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.view-tabs :deep(.el-tabs__content) {
  flex: 1;
  height: 0;
}

.view-tabs :deep(.el-tab-pane) {
  height: 100%;
  width: 100%;
}
</style>
