<template>
  <div class="view-container">
    <el-card class="chat-card">
      <template #header>
        <div class="card-header">
          <span>AI 志愿顾问</span>
          <span class="status-indicator" :class="status">{{ statusText }}</span>
        </div>
      </template>

      <div class="chat-history" ref="chatHistory">
        <!-- 欢迎语 -->
        <div class="message ai-message">
          <p>你好！我是你的AI志愿顾问。请在下方的输入框中，告诉我你的**省份、科类、预估高考分数或全省位次**，以及你的兴趣偏好，我会为你生成一份个性化的“冲稳保”择校建议。</p>
          <p>例如：“我是四川理科考生，预估位次在 5000 名左右，对计算机和电子信息类专业感兴趣，请帮我推荐一下。”</p>
        </div>
        <!-- 历史对话 -->
        <div v-for="(msg, index) in messages" :key="index" :class="msg.role === 'user' ? 'user-message' : 'ai-message'">
          <pre>{{ msg.content }}</pre>
        </div>
      </div>

      <div class="chat-input-area">
        <el-input v-model="userInput" placeholder="请在这里输入你的问题..." type="textarea" :rows="3"
          @keydown.enter.prevent="sendMessage" />
        <el-button type="primary" @click="sendMessage" :loading="loading" class="send-button">
          发送给 AI 顾问
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, nextTick } from 'vue';
import { ElCard, ElInput, ElButton } from 'element-plus';
import { askAI } from '@/api/recommend.js'; // 我们需要更新这个API文件

const userInput = ref('');
const messages = ref([]);
const loading = ref(false);
const status = ref('ready'); // ready, thinking, error
const statusText = ref('准备就绪');
const chatHistory = ref(null);

const sendMessage = async () => {
  if (!userInput.value.trim() || loading.value) return;

  const userQuery = userInput.value;
  messages.value.push({ role: 'user', content: userQuery });
  userInput.value = '';

  loading.value = true;
  status.value = 'thinking';
  statusText.value = 'AI 正在思考...';

  // 滚动到底部
  await nextTick();
  chatHistory.value.scrollTop = chatHistory.value.scrollHeight;

  try {
    const res = await askAI({ query: userQuery });
    messages.value.push({ role: 'ai', content: res.data.answer });
    status.value = 'ready';
    statusText.value = '准备就绪';
  } catch (error) {
    const errorMessage = error.response?.data?.answer || '与AI顾问的连接发生错误，请稍后再试。';
    messages.value.push({ role: 'ai', content: errorMessage });
    status.value = 'error';
    statusText.value = '连接错误';
  } finally {
    loading.value = false;
    await nextTick();
    chatHistory.value.scrollTop = chatHistory.value.scrollHeight;
  }
};
</script>

<style scoped>
.view-container {
  height: 100%;
  box-sizing: border-box;
}

.chat-card {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-indicator {
  font-size: 0.8em;
  padding: 2px 8px;
  border-radius: 4px;
  color: white;
}

.status-indicator.ready {
  background-color: #67c23a;
}

.status-indicator.thinking {
  background-color: #409eff;
}

.status-indicator.error {
  background-color: #f56c6c;
}

:deep(.el-card__body) {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  min-height: 0;
  padding: 0;
}

.chat-history {
  flex-grow: 1;
  overflow-y: auto;
  padding: 20px;
}

.message {
  margin-bottom: 20px;
  padding: 15px;
  border-radius: 8px;
  max-width: 80%;
  line-height: 1.7;
}

.ai-message {
  background-color: #f4f5f7;
}

.user-message {
  background-color: #d9f7be;
  margin-left: auto;
}

pre {
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: inherit;
  font-size: 1rem;
}

.chat-input-area {
  padding: 20px;
  border-top: 1px solid #e4e7ed;
}

.send-button {
  margin-top: 10px;
  width: 100%;
}
</style>
