<script setup>
import { ref, onMounted, computed, nextTick } from 'vue';
import { ElTabs, ElTabPane, ElRadioGroup, ElRadioButton, ElAutocomplete } from 'element-plus';
import { getAllUniversitiesForMap, searchUniversities } from '@/api/university.js';
import GeoScatterMap from '@/components/GeoScatterMap.vue';
import GeoHeatMap from '@/components/GeoHeatMap.vue';
import ProvinceBarChart from '@/components/ProvinceBarChart.vue';

const universities = ref([]);
const isLoading = ref(true);
const error = ref(null);
const activeTab = ref('scatter');
const filterType = ref('all');
const searchKeyword = ref('');
const geoScatterMapRef = ref(null);

const filteredUniversities = computed(() => {
  switch (filterType.value) {
    case '985': return universities.value.filter(u => u.is985);
    case '211': return universities.value.filter(u => u.is211);
    case 'dfc': return universities.value.filter(u => u.isDoubleFirstClass);
    default: return universities.value;
  }
});

const provinceData = computed(() => {
  if (!filteredUniversities.value.length) return [];
  const provinceCount = {};
  filteredUniversities.value.forEach(uni => {
    if (uni.provinceName) {
      const province = uni.provinceName.replace(/省|市|自治区|特别行政区|壮族|回族|维吾尔/g, '');
      provinceCount[province] = (provinceCount[province] || 0) + 1;
    }
  });
  return Object.entries(provinceCount).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
});

const querySearchAsync = async (queryString, cb) => {
  if (!queryString || queryString.trim() === '') { return cb([]); }
  try {
    const response = await searchUniversities(queryString);
    cb(response.data.map(uni => ({ ...uni, value: uni.schoolName })));
  } catch (e) {
    console.error("搜索建议获取失败:", e);
    cb([]);
  }
};

const handleSearchSelect = (item) => {
  if (item && geoScatterMapRef.value) {
    activeTab.value = 'scatter';
    nextTick(() => {
      geoScatterMapRef.value.flyTo(item.longitude, item.latitude, item.schoolName);
    });
  }
};

onMounted(async () => {
  try {
    const response = await getAllUniversitiesForMap();
    universities.value = response.data;
  } catch (err) {
    error.value = "数据加载失败，请确保后端服务已开启。";
    console.error(err);
  } finally {
    isLoading.value = false;
  }
});
</script>

<template>
  <div class="view-container">
    <div v-if="isLoading" class="status-container">正在加载全国高校数据...</div>
    <div v-else-if="error" class="status-container error">{{ error }}</div>

    <template v-else>
      <div class="top-controls">
        <el-autocomplete v-model="searchKeyword" :fetch-suggestions="querySearchAsync" placeholder="请输入大学名称搜索..."
          @select="handleSearchSelect" clearable class="search-input" fit-input-width value-key="schoolName" />
        <el-radio-group v-model="filterType" size="large">
          <el-radio-button label="all">全部高校</el-radio-button>
          <el-radio-button label="985">985 院校</el-radio-button>
          <el-radio-button label="211">211 院校</el-radio-button>
          <el-radio-button label="dfc">双一流院校</el-radio-button>
        </el-radio-group>
      </div>
      <el-tabs v-model="activeTab" class="view-tabs">
        <el-tab-pane label="地理分布图" name="scatter" lazy>
          <GeoScatterMap :universities="filteredUniversities" ref="geoScatterMapRef" />
        </el-tab-pane>
        <el-tab-pane label="热力密度图" name="heatmap" lazy>
          <GeoHeatMap :universities="filteredUniversities" />
        </el-tab-pane>
        <el-tab-pane label="各省数量排名" name="barchart" lazy>
          <ProvinceBarChart :data="provinceData" />
        </el-tab-pane>
      </el-tabs>
    </template>
  </div>
</template>

<style scoped>
.view-container {
  display: flex;
  flex-direction: column;
  background-color: #fff;
  padding: 24px;
  border-radius: 4px;
  height: 100%;
}

.status-container {
  flex-grow: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.error {
  color: red;
}

.top-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-shrink: 0;
}

.search-input {
  width: 350px;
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
