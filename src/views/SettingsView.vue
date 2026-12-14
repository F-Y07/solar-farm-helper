<script setup>
import { ref, computed } from 'vue'
import { regions } from '../data/localAdvice'
import { getSettings, saveSettings } from '../lib/settings'
import { isSupabaseConfigured } from '../lib/supabase'

const settings = ref(getSettings())
const deviceId = localStorage.getItem('solar_farm_device_id') || '未初始化'

function update(patch) {
  settings.value = saveSettings(patch)
}

const backendStatus = computed(() =>
  isSupabaseConfigured ? '✅ Supabase 已连接（云端同步）' : '⚠️ 未配置 Supabase（本地存储演示）'
)
</script>

<template>
  <div class="page settings-page">
    <h1 class="page-title">设置</h1>
    <p class="page-sub">个性化你的节气农事助手</p>

    <div class="card">
      <h3>📍 农事区域</h3>
      <p class="muted" style="margin:6px 0 12px;">区域决定「本地农事提醒」的推荐内容</p>
      <div class="region-grid">
        <button v-for="r in regions" :key="r.id" class="region-item"
          :class="{active: settings.region===r.id}" @click="update({region:r.id})">
          <span>{{ r.emoji }}</span>
          <strong>{{ r.name }}</strong>
          <small>{{ r.desc }}</small>
        </button>
      </div>
    </div>

    <div class="card">
      <h3>🤖 识物引擎</h3>
      <p class="muted" style="margin:6px 0 12px;">默认使用离线本地识别，无需联网也能演示</p>
      <label class="switch-row">
        <span>启用视觉大模型（需部署 Supabase Edge Function）</span>
        <input type="checkbox" :checked="settings.useRemoteAI" @change="update({useRemoteAI:$event.target.checked})" />
      </label>
      <p class="hint">关闭时识物基于图像颜色特征匹配本地知识库；开启后优先调用云端 AI，失败自动降级。</p>
    </div>

    <div class="card">
      <h3>🔧 运行状态</h3>
      <div class="status-row"><span>后端数据源</span><strong>{{ backendStatus }}</strong></div>
      <div class="status-row"><span>设备标识</span><strong class="mono">{{ deviceId }}</strong></div>
      <div class="status-row"><span>应用版本</span><strong>v1.1.0</strong></div>
    </div>

    <div class="about">
      <p>节气农事助手 · 课程考核作品</p>
      <p>Vue3 + Supabase · 数据仅用于学习演示</p>
    </div>
  </div>
</template>

<style scoped>
.card h3 { font-size: 16px; }
.region-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 9px; }
.region-item { border: 1px solid var(--line); border-radius: 12px; background: #fff; padding: 11px; text-align: left; cursor: pointer; display: flex; flex-direction: column; gap: 3px; }
.region-item.active { border-color: var(--primary); background: var(--primary-light); }
.region-item span { font-size: 22px; }
.region-item strong { font-size: 14px; }
.region-item small { font-size: 10px; color: var(--text-sub); }
.switch-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 14px; }
.switch-row input { width: 20px; height: 20px; accent-color: var(--primary); }
.hint { margin-top: 10px; font-size: 11px; line-height: 1.6; color: var(--text-sub); }
.status-row { display: flex; justify-content: space-between; gap: 12px; padding: 9px 0; border-bottom: 1px solid var(--line); font-size: 13px; }
.status-row:last-child { border: none; }
.mono { font-family: monospace; font-size: 11px; }
.about { text-align: center; color: var(--text-sub); font-size: 11px; line-height: 1.8; margin: 24px 0 10px; }
</style>
