<template>
  <div class="component-container">
    <el-select v-model="selectedSchools" multiple filterable remote reserve-keyword placeholder="请搜索并选择2-4所大学进行对比"
      :remote-method="searchSchools" :loading="loading" @change="handleSelectionChange" :multiple-limit="4"
      class="selector" value-key="schoolName">
      <el-option v-for="item in schoolOptions" :key="item.schoolName" :label="item.schoolName" :value="item" />
    </el-select>

    <div ref="radarChart" class="chart-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { ElSelect, ElOption } from 'element-plus';
import * as echarts from 'echarts';
import { searchUniversities, getComparisonData } from '@/api/university.js';

const selectedSchools = ref([]);
const loading = ref(false);
const schoolOptions = ref([]);
const radarChart = ref(null);
let myChart = null;

const searchSchools = async (query) => {
  if (query) {
    loading.value = true;
    try {
      const res = await searchUniversities(query);
      schoolOptions.value = res.data;
    } finally {
      loading.value = false;
    }
  } else {
    schoolOptions.value = [];
  }
};

const handleSelectionChange = async (selectedItems) => {
  if (!myChart) return;
  if (selectedItems.length < 1) { myChart.clear(); return; }
  try {
    myChart.showLoading();
    const schoolNames = selectedItems.map(item => item.schoolName);
    const res = await getComparisonData(schoolNames);
    const comparisonData = res.data;
    myChart.hideLoading();

    const indicator = [
      { name: 'A+', max: 30 }, { name: 'A', max: 30 }, { name: 'A-', max: 30 },
      { name: 'B+', max: 40 }, { name: 'B', max: 40 }, { name: 'B-', max: 40 },
      { name: '总数', max: 80 }
    ];

    const seriesData = comparisonData.map(school => ({
      name: school.schoolName,
      value: [
        school.aplusCount || 0, school.acount || 0, school.aminusCount || 0,
        school.bplusCount || 0, school.bcount || 0, school.bminusCount || 0,
        school.totalCount || 0
      ]
    }));

    myChart.setOption({
      title: { text: '学科实力雷达图对比', left: 'center' },
      tooltip: { trigger: 'item' },
      legend: { data: schoolNames, top: 'bottom' },
      radar: { indicator: indicator, shape: 'circle', splitNumber: 5, axisName: { color: '#428BD4' } },
      series: [{ type: 'radar', data: seriesData, emphasis: { lineStyle: { width: 4 } } }]
    }, true);

  } catch (error) {
    myChart.hideLoading();
    console.error("获取对比数据失败:", error);
  }
};

const resizeChart = () => myChart?.resize();
onMounted(() => {
  if (radarChart.value) {
    myChart = echarts.init(radarChart.value);
    window.addEventListener('resize', resizeChart);
  }
});
onUnmounted(() => {
  window.removeEventListener('resize', resizeChart);
  myChart?.dispose();
});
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

.chart-container {
  flex-grow: 1;
  min-height: 0;
}
</style>
