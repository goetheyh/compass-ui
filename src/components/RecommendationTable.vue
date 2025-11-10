<template>
  <el-table :data="data" stripe border>
    <el-table-column prop="schoolName" label="院校名称" />
    <el-table-column prop="majorName" label="推荐专业" />
    <el-table-column prop="year" label="参考年份" width="120" />
    <el-table-column prop="minRank" label="最低位次" width="120" />
    <el-table-column label="操作" width="150" align="center">
      <template #default="scope">
        <el-button size="small" type="primary" @click="$emit('showAiSummary', scope.row.schoolName)">AI分析报告</el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup>
import { ElTable, ElTableColumn, ElButton } from 'element-plus';
defineProps({
  data: { type: Array, required: true }
});
defineEmits(['showAiSummary']);
</script>
