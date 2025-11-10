<script setup>
import { RouterLink, RouterView } from 'vue-router'
import { Location, Trophy, MagicStick } from '@element-plus/icons-vue'
</script>

<template>
  <div class="app-layout">
    <aside class="sidebar">
      <div class="logo">
        <h1>高校选择指南</h1>
      </div>
      <nav class="main-nav">
        <RouterLink to="/">
          <el-icon>
            <Location />
          </el-icon>
          <span>学校分布</span>
        </RouterLink>
        <RouterLink to="/ranking">
          <el-icon>
            <Trophy />
          </el-icon>
          <span>实力排名</span>
        </RouterLink>
        <RouterLink to="/recommend">
          <el-icon>
            <MagicStick />
          </el-icon>
          <span>智能推荐</span>
        </RouterLink>
      </nav>
    </aside>

    <main class="main-content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
}

.sidebar {
  width: 220px;
  flex-shrink: 0;
  background-color: #001529;
  color: white;
  display: flex;
  flex-direction: column;
}

.logo {
  padding: 16px;
  text-align: center;
  border-bottom: 1px solid #002140;
}

.logo h1 {
  margin: 0;
  font-size: 1.4rem;
}

.main-nav {
  display: flex;
  flex-direction: column;
  margin-top: 16px;
}

.main-nav a {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  color: rgba(255, 255, 255, 0.75);
  text-decoration: none;
  font-size: 1rem;
  transition: background-color 0.2s, color 0.2s;
}

.main-nav a:hover,
.main-nav a.router-link-exact-active {
  background-color: #1677ff;
  color: white;
}

.main-nav .el-icon {
  font-size: 1.2rem;
}

.main-content {
  flex-grow: 1;
  width: 0;
  padding: 20px;
  overflow-y: auto;
}
</style>
