<template>
  <div class="chart-wrapper">
    <div ref="barChart" style="width: 100%; height: 1200px;"></div>
  </div>
</template>
<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import * as echarts from 'echarts';
const props = defineProps({ data: { type: Array, required: true } });
const barChart = ref(null);
let myChart = null;
const updateChart = () => {
  if (!myChart && barChart.value) myChart = echarts.init(barChart.value);
  if (!myChart) return;
  const yAxisData = [...props.data].map(item => item.name).reverse();
  const seriesData = [...props.data].map(item => item.value).reverse();
  myChart.setOption({
    title: { text: '全国各省份高校数量排名', left: 'center' },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value', boundaryGap: [0, 0.01] },
    yAxis: { type: 'category', data: yAxisData },
    series: [{
      name: '高校数量', type: 'bar', data: seriesData,
      itemStyle: { color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [{ offset: 0, color: '#83bff6' }, { offset: 1, color: '#188df0' }]) }
    }]
  }, true);
};
const resizeChart = () => myChart?.resize();
onMounted(() => { updateChart(); window.addEventListener('resize', resizeChart); });
watch(() => props.data, updateChart, { deep: true });
onUnmounted(() => { window.removeEventListener('resize', resizeChart); myChart?.dispose(); });
</script>
<style scoped>
.chart-wrapper {
  width: 100%;
  height: 100%;
  overflow-y: auto;
}
</style>
