<template>
  <el-dialog :model-value="visible" :title="`${schoolName} - AI分析报告`" width="60%" @update:model-value="$emit('close')">
    <div v-loading="loading" class="summary-content">
      <pre v-if="summary">{{ summary }}</pre>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue';
import { ElDialog, vLoading } from 'element-plus';
import { getAiSummary } from '@/api/recommend.js';

const props = defineProps({
  visible: { type: Boolean, required: true },
  schoolName: { type: String, required: true }
});
defineEmits(['close']);

const loading = ref(false);
const summary = ref('');

watch(() => props.visible, async (newVal) => {
  if (newVal && props.schoolName) {
    loading.value = true;
    summary.value = '';
    try {
      const res = await getAiSummary(props.schoolName);
      summary.value = res.data.summary;
    } catch (error) {
      summary.value = "生成AI报告失败，请稍后再试。";
    } finally {
      loading.value = false;
    }
  }
});
</script>

<style scoped>
.summary-content {
  min-height: 300px;
  background-color: #f9f9f9;
  border-radius: 4px;
  padding: 20px;
}

pre {
  white-space: pre-wrap;
  /* 保留换行和空格 */
  word-wrap: break-word;
  font-family: inherit;
  font-size: 1rem;
  line-height: 1.8;
}

pre strong {
  color: #409EFF;
}
</style>
