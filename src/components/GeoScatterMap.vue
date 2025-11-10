<template>
  <div class="chart-wrapper">
    <div ref="mapChart" style="width: 100%; height: 100%;"></div>

    <el-dialog v-model="dialogVisible" :title="selectedSchoolName" width="60%" top="5vh" custom-class="school-dialog"
      @closed="onDialogClosed">
      <div v-loading="detailLoading" element-loading-text="正在加载详细信息..." class="dialog-body-wrapper">
        <div v-if="detailError" style="color: red; text-align: center; padding: 20px;">{{ detailError }}</div>
        <div v-else-if="selectedSchoolDetail.schoolName" class="dialog-content">
          <div class="header-info">
            <div class="tags">
              <el-tag v-if="selectedSchoolDetail.is985" type="danger" effect="dark">985</el-tag>
              <el-tag v-if="selectedSchoolDetail.is211" type="success" effect="dark">211</el-tag>
              <el-tag v-if="selectedSchoolDetail.isDoubleFirstClass" type="warning" effect="dark">双一流</el-tag>
            </div>
          </div>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="所在地">{{ selectedSchoolDetail.provinceName }} - {{ selectedSchoolDetail.cityName
              }}</el-descriptions-item>
            <el-descriptions-item label="办学层次">{{ selectedSchoolDetail.levelName }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ selectedSchoolDetail.createDate || 'N/A' }}</el-descriptions-item>
            <el-descriptions-item label="重点学科数">{{ summaryData.totalCount || 'N/A' }}</el-descriptions-item>
          </el-descriptions>

          <div class="summary-chart-container">
            <div ref="summaryChart" style="width: 100%; height: 250px;"></div>
          </div>

          <el-descriptions direction="vertical" :column="1" border class="introduction">
            <el-descriptions-item label="学校简介">
              <p>{{ selectedSchoolDetail.introduction || '暂无简介' }}</p>
            </el-descriptions-item>
          </el-descriptions>

        </div>
      </div>
      <template #footer>
        <span class="dialog-footer"><el-button @click="dialogVisible = false">关闭</el-button></span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick, defineExpose } from 'vue';
import * as echarts from 'echarts';
import chinaJson from '@/assets/map/china.json';
import { ElDialog, ElButton, ElDescriptions, ElDescriptionsItem, ElTag, vLoading } from 'element-plus';
import { getUniversityDetailByName, getComparisonData } from '@/api/university.js';

const props = defineProps({ universities: { type: Array, required: true } });
const mapChart = ref(null);
let myChart = null;

const dialogVisible = ref(false);
const selectedSchoolName = ref('');
const selectedSchoolDetail = ref({});
const detailLoading = ref(false);
const detailError = ref(null);

const summaryChart = ref(null);
let summaryChartInstance = null;
const summaryData = ref({});

echarts.registerMap('china', chinaJson);

const openDetailDialog = async (schoolName) => {
  selectedSchoolName.value = schoolName;
  dialogVisible.value = true;
  detailLoading.value = true;
  detailError.value = null;
  selectedSchoolDetail.value = {};
  summaryData.value = {};

  try {
    const [detailRes, summaryRes] = await Promise.all([
      getUniversityDetailByName(schoolName),
      getComparisonData([schoolName])
    ]);

    selectedSchoolDetail.value = detailRes.data;
    if (summaryRes.data && summaryRes.data.length > 0) {
      summaryData.value = summaryRes.data[0];
    }

    await nextTick();
    renderSummaryChart();

  } catch (error) {
    detailError.value = "获取学校详细信息失败。";
    console.error(error);
  } finally {
    detailLoading.value = false;
  }
};

const renderSummaryChart = () => {
  if (!summaryChart.value) return;

  if (!summaryChartInstance || summaryChartInstance.isDisposed()) {
    summaryChartInstance = echarts.init(summaryChart.value);
  }

  const data = summaryData.value;
  const option = {
    title: { text: '学科评估结果分布 (A/B级)', textStyle: { fontSize: 14 }, left: 'center' },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { top: 40, left: 30, right: 30, bottom: 30 },
    xAxis: { type: 'category', data: ['A+', 'A', 'A-', 'B+', 'B', 'B-'] },
    yAxis: { type: 'value' },
    series: [{
      name: '学科数量', type: 'bar',
      data: [
        data.aplusCount || 0, data.acount || 0, data.aminusCount || 0,
        data.bplusCount || 0, data.bcount || 0, data.bminusCount || 0
      ],
      itemStyle: { color: '#5470c6' }
    }]
  };
  summaryChartInstance.setOption(option, true);
};

const onDialogClosed = () => {
  if (summaryChartInstance) {
    summaryChartInstance.dispose();
    summaryChartInstance = null;
  }
};

const flyTo = (lng, lat, name) => {
  if (myChart) {
    myChart.setOption({ geo: { center: [lng, lat], zoom: 14 } });
    const baseSeries = getBaseSeries();
    myChart.setOption({
      series: [...baseSeries, {
        name: 'highlight', type: 'effectScatter', coordinateSystem: 'geo',
        data: [{ name: name, value: [lng, lat] }],
        symbolSize: 20, showEffectOn: 'render', rippleEffect: { brushType: 'stroke', scale: 4 },
        itemStyle: { color: '#ffd700', shadowBlur: 20, shadowColor: '#000' },
        zlevel: 1
      }]
    });
  }
};

defineExpose({ flyTo });

const getBaseSeries = () => {
  const data985 = props.universities.filter(u => u.is985 && u.longitude).map(u => ({ name: u.schoolName, value: [u.longitude, u.latitude] }));
  const data211 = props.universities.filter(u => u.is211 && !u.is985 && u.longitude).map(u => ({ name: u.schoolName, value: [u.longitude, u.latitude] }));
  const dataDfc = props.universities.filter(u => u.isDoubleFirstClass && !u.is211 && u.longitude).map(u => ({ name: u.schoolName, value: [u.longitude, u.latitude] }));
  const dataOther = props.universities.filter(u => !u.is211 && !u.isDoubleFirstClass && u.longitude).map(u => ({ name: u.schoolName, value: [u.longitude, u.latitude] }));
  return [
    { name: '985院校', type: 'scatter', coordinateSystem: 'geo', data: data985, symbolSize: 10, itemStyle: { color: '#c23531' } },
    { name: '211院校', type: 'scatter', coordinateSystem: 'geo', data: data211, symbolSize: 8, itemStyle: { color: '#2f4554' } },
    { name: '双一流院校', type: 'scatter', coordinateSystem: 'geo', data: dataDfc, symbolSize: 6, itemStyle: { color: '#61a0a8' } },
    { name: '普通院校', type: 'scatter', coordinateSystem: 'geo', data: dataOther, symbolSize: 4, itemStyle: { color: '#d48265', opacity: 0.6 } },
  ];
};

const initChart = () => {
  if (mapChart.value && !myChart) {
    myChart = echarts.init(mapChart.value);
    myChart.on('click', (params) => { if (params.name) { openDetailDialog(params.name); } });
  }
};

const updateChart = () => {
  if (!myChart) return;
  myChart.setOption({
    geo: { map: 'china', roam: true, label: { show: false }, itemStyle: { areaColor: '#f3f3f3', borderColor: '#ccc' }, emphasis: { itemStyle: { areaColor: '#a9d4ff' } } },
    tooltip: { trigger: 'item', formatter: '{b}' },
    legend: { data: ['985院校', '211院校', '双一流院校', '普通院校'], orient: 'vertical', left: '10px', top: 'bottom', textStyle: { color: '#333' } },
    series: getBaseSeries()
  }, true);
};

const resizeChart = () => {
  myChart?.resize();
  summaryChartInstance?.resize();
};

onMounted(async () => {
  await nextTick();
  initChart();
  updateChart();
  window.addEventListener('resize', resizeChart);
});

watch(() => props.universities, async (newVal) => {
  if (newVal) {
    await nextTick();
    if (!myChart) initChart();
    updateChart();
    resizeChart();
  }
}, { deep: true, immediate: true });

onUnmounted(() => {
  window.removeEventListener('resize', resizeChart);
  myChart?.dispose();
  if (summaryChartInstance) {
    summaryChartInstance.dispose();
  }
});
</script>

<style>
.school-dialog {
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}

.school-dialog .el-dialog__body {
  overflow-y: auto;
}
</style>

<style scoped>
.chart-wrapper {
  width: 100%;
  height: 100%;
}

.dialog-body-wrapper {
  min-height: 400px;
}

.dialog-content {
  padding: 10px;
}

.header-info {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.tags {
  display: flex;
  gap: 10px;
}

.introduction {
  margin-top: 20px;
}

.introduction p {
  line-height: 1.8;
  text-indent: 2em;
  margin: 0;
}

.summary-chart-container {
  margin-top: 20px;
}
</style>
