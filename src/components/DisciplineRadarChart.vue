<template>
  <div ref="radarChart" style="width: 100%; height: 100%; min-height: 350px;"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import * as echarts from 'echarts';

const props = defineProps({
  summary: {
    type: Object,
    required: true
  }
});

const radarChart = ref(null);
let myChart = null;

const indicator = [
  { name: 'A+学科', max: 25 }, { name: 'A学科', max: 25 }, { name: 'A-学科', max: 25 },
  { name: 'B+学科', max: 30 }, { name: 'B学科', max: 30 }, { name: 'B-学科', max: 30 },
];

const updateChart = () => {
  if (!myChart && radarChart.value) {
    myChart = echarts.init(radarChart.value);
  }
  if (!myChart) return;

  const schoolData = [
    props.summary.aPlusCount, props.summary.aCount, props.summary.aMinusCount,
    props.summary.bPlusCount, props.summary.bCount, props.summary.bMinusCount,
  ];

  myChart.setOption({
    tooltip: { trigger: 'item' },
    radar: {
      indicator: indicator,
      radius: '65%',
      center: ['50%', '55%']
    },
    series: [{
      type: 'radar',
      data: [{
        value: schoolData,
        name: props.summary.schoolName,
        areaStyle: {
          color: new echarts.graphic.RadialGradient(0.5, 0.5, 1, [
            { color: 'rgba(91, 155, 213, 0.2)', offset: 0 },
            { color: 'rgba(91, 155, 213, 0.8)', offset: 1 }
          ])
        },
      }]
    }]
  }, true);
};

const resizeChart = () => myChart?.resize();
onMounted(() => {
  updateChart();
  window.addEventListener('resize', resizeChart);
});
watch(() => props.summary, updateChart, { deep: true });
onUnmounted(() => {
  window.removeEventListener('resize', resizeChart);
  myChart?.dispose();
});
</script>
