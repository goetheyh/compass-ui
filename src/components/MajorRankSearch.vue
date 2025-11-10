<template>
  <div class="component-container">
    <el-select v-model="selectedMajor" filterable remote reserve-keyword placeholder="请输入专业(学科)名称进行搜索"
      :remote-method="searchMajors" :loading="loading" @change="handleMajorChange" class="selector">
      <el-option v-for="item in majorOptions" :key="item" :label="item" :value="item" />
    </el-select>

    <div v-if="rankingData.length > 0" class="table-container">
      <el-table :data="rankingData" stripe border height="100%">
        <el-table-column type="index" label="排名" width="80" align="center" />
        <el-table-column prop="schoolName" label="学校名称" sortable />
        <el-table-column prop="evaluationResult" label="评估结果" width="120" align="center" sortable />
      </el-table>
    </div>
    <div v-else class="placeholder">请在上方搜索并选择一个专业以查看排名。</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElSelect, ElOption, ElTable, ElTableColumn } from 'element-plus';
import { getDisciplineNames, getRankByDisciplineName } from '@/api/discipline.js';

const allMajors = ref([]);
const majorOptions = ref([]);
const selectedMajor = ref('');
const loading = ref(false);
const rankingData = ref([]);

onMounted(async () => {
  try {
    const res = await getDisciplineNames();
    allMajors.value = res.data;
  } catch (error) { console.error("获取专业列表失败:", error); }
});

const searchMajors = (query) => {
  if (query) {
    loading.value = true;
    setTimeout(() => {
      loading.value = false;
      majorOptions.value = allMajors.value.filter(item => item.toLowerCase().includes(query.toLowerCase()));
    }, 200);
  } else {
    majorOptions.value = [];
  }
};

const handleMajorChange = async (majorName) => {
  if (!majorName) { rankingData.value = []; return; }
  try {
    const res = await getRankByDisciplineName(majorName);
    const rankOrder = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-'];
    rankingData.value = res.data.sort((a, b) => rankOrder.indexOf(a.evaluationResult) - rankOrder.indexOf(b.evaluationResult));
  } catch (error) {
    console.error(`获取排名失败:`, error);
    rankingData.value = [];
  }
};
</script>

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

.table-container {
  flex-grow: 1;
  min-height: 0;
}

.placeholder {
  flex-grow: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #999;
}
</style>
