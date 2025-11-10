<template>
  <div class="chart-wrapper">
    <div ref="mapChart" style="width: 100%; height: 100%;"></div>
  </div>
</template>
<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import * as echarts from 'echarts';
import chinaJson from '@/assets/map/china.json';
const props = defineProps({ universities: { type: Array, required: true } });
const mapChart = ref(null);
let myChart = null;
echarts.registerMap('china', chinaJson);
const updateChart = () => {
  if (!myChart && mapChart.value) myChart = echarts.init(mapChart.value);
  if (!myChart) return;
  const heatData = props.universities.filter(u => u.longitude && u.latitude).map(u => [u.longitude, u.latitude, 1]);
  myChart.setOption({
    tooltip: { show: false },
    visualMap: {
      min: 0, max: 5, show: true, calculable: true,
      orient: 'vertical', left: '10px', top: 'bottom',
      inRange: { color: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffbf', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'].reverse() }
    },
    geo: { map: 'china', roam: true, label: { show: false }, itemStyle: { areaColor: '#f3f3f3', borderColor: '#ccc' } },
    series: [{ name: '高校热力', type: 'heatmap', coordinateSystem: 'geo', data: heatData, pointSize: 5, blurSize: 6 }]
  }, true);
};
const resizeChart = () => myChart?.resize();
onMounted(() => { updateChart(); window.addEventListener('resize', resizeChart); });
watch(() => props.universities, updateChart, { deep: true });
onUnmounted(() => { window.removeEventListener('resize', resizeChart); myChart?.dispose(); });
</script>
<style scoped>
.chart-wrapper {
  width: 100%;
  height: 100%;
}
</style>
