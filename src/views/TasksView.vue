<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { solarTerms, currentTermIndex } from '../data/terms'
import { regions, suggestTasks, regionTip } from '../data/localAdvice'
import { getSettings, saveSettings } from '../lib/settings'

const route = useRoute()
const settings = ref(getSettings())
const currentTerm = solarTerms[currentTermIndex()]

const tasks = ref([])
const form = ref({ title: '', term: '', due_date: '', note: '' })
const saving = ref(false)
const toast = ref('')

const LOCAL_KEY = 'farm_tasks_local'
const DEVICE_KEY = 'solar_farm_device_id'

function getDeviceId() {
  let id = localStorage.getItem(DEVICE_KEY)
  if (!id) {
    id = 'dev-' + Math.random().toString(36).slice(2, 10)
    localStorage.setItem(DEVICE_KEY, id)
  }
  return id
}
const deviceId = getDeviceId()

function showToast(msg) {
  toast.value = msg
  setTimeout(() => (toast.value = ''), 2200)
}

function scoped(query) {
  return isSupabaseConfigured && supabase ? query.eq('device_id', deviceId) : query
}

async function load() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await scoped(
      supabase.from('farm_tasks').select('*').order('created_at', { ascending: false })
    )
    if (!error && data) { tasks.value = data; return }
  }
  tasks.value = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')
}

function persistLocal() {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(tasks.value))
}

function withDevice(payload) {
  return isSupabaseConfigured && supabase ? { ...payload, device_id: deviceId } : payload
}

async function addTask(payload = form.value, reset = true) {
  const title = (payload.title || '').trim()
  if (!title) return
  saving.value = true
  const body = withDevice({
    title,
    term: payload.term || '',
    due_date: payload.due_date || null,
    note: payload.note || '',
    done: false,
  })
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('farm_tasks').insert(body).select()
    if (!error && data) tasks.value.unshift(data[0])
    else showToast('云端保存失败，已存到本地')
  } else {
    tasks.value.unshift({ id: Date.now(), ...body })
    persistLocal()
  }
  if (reset) form.value = { title: '', term: '', due_date: '', note: '' }
  saving.value = false
  showToast('已添加农事提醒')
}

async function addSuggestions() {
  const items = suggestTasks(settings.value.region, currentTerm)
  const existing = new Set(tasks.value.map((t) => t.title))
  const fresh = items.filter((i) => !existing.has(i.title))
  if (!fresh.length) { showToast('这些提醒已经在列表里了'); return }
  for (const item of fresh) await addTask(item, false)
  showToast(`已生成 ${fresh.length} 条本地农事提醒`)
}

async function toggleTask(t) {
  const done = !t.done
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('farm_tasks').update({ done }).eq('id', t.id)
    if (!error) t.done = done
  } else {
    t.done = done
    persistLocal()
  }
}

async function removeTask(t) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('farm_tasks').delete().eq('id', t.id)
    if (!error) tasks.value = tasks.value.filter((x) => x.id !== t.id)
  } else {
    tasks.value = tasks.value.filter((x) => x.id !== t.id)
    persistLocal()
  }
}

function changeRegion(e) {
  settings.value = saveSettings({ region: e.target.value })
}

// 到期状态：逾期 / 今天 / 剩余天数
function dueInfo(date) {
  if (!date) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const d = new Date(date + 'T00:00:00')
  const diff = Math.round((d - today) / 86400000)
  if (diff < 0) return { text: `逾期 ${-diff} 天`, cls: 'overdue' }
  if (diff === 0) return { text: '今天到期', cls: 'today' }
  return { text: `剩 ${diff} 天`, cls: 'soon' }
}

const doneCount = computed(() => tasks.value.filter((t) => t.done).length)
const progress = computed(() => tasks.value.length ? Math.round(doneCount.value / tasks.value.length * 100) : 0)
const suggestions = computed(() => suggestTasks(settings.value.region, currentTerm))
const regionName = computed(() => regions.find((r) => r.id === settings.value.region)?.name || '华东')

watch(() => route.query.add, (v) => {
  if (v) {
    form.value.title = String(v)
    form.value.term = String(route.query.term || '')
    showToast('已带入农谚对应的农事建议')
  }
}, { immediate: true })

onMounted(load)
</script>

<template>
  <div class="page task-page">
    <h1 class="page-title">农事提醒</h1>
    <p class="page-sub">{{ regionTip(settings.region, currentTerm.season) }}</p>

    <!-- 进度 + 地域 -->
    <div class="card top-card">
      <div class="row">
        <div class="progress-ring" :style="{ '--p': progress + '%' }">
          <span>{{ progress }}%</span>
        </div>
        <div style="flex:1;">
          <strong>本季农事进度</strong>
          <p class="muted" style="margin-top:4px;">已完成 {{ doneCount }} / {{ tasks.length }} 项</p>
        </div>
      </div>
      <div class="region-row">
        <span>📍 我的区域</span>
        <select :value="settings.region" @change="changeRegion" class="region-select">
          <option v-for="r in regions" :key="r.id" :value="r.id">{{ r.emoji }} {{ r.name }}</option>
        </select>
      </div>
    </div>

    <!-- 本地建议 -->
    <div class="card suggest-card">
      <div class="row">
        <strong>🌾 {{ regionName }} · {{ currentTerm.name }}建议</strong>
        <span class="spacer"></span>
        <button class="gen-btn" @click="addSuggestions">一键导入</button>
      </div>
      <ul>
        <li v-for="s in suggestions" :key="s.id">{{ s.title }}</li>
      </ul>
    </div>

    <!-- 新增表单 -->
    <div class="card">
      <input class="input" v-model="form.title" placeholder="农事事项，如：给油菜追肥" />
      <div class="row">
        <select class="select" v-model="form.term">
          <option value="">关联节气（可选）</option>
          <option v-for="t in solarTerms" :key="t.name" :value="t.name">{{ t.name }}</option>
        </select>
        <input class="input" type="date" v-model="form.due_date" style="margin-bottom:0;" />
      </div>
      <textarea class="textarea" v-model="form.note" placeholder="备注（可选）"></textarea>
      <button class="btn" :disabled="saving" @click="addTask()">添加提醒</button>
    </div>

    <p v-if="!tasks.length" class="empty">还没有农事提醒，试试上面的「一键导入」</p>

    <div v-for="t in tasks" :key="t.id" class="card task-card" :class="{ done: t.done }">
      <div class="row">
        <input type="checkbox" :checked="t.done" @change="toggleTask(t)" />
        <div style="flex:1;">
          <div class="task-title">{{ t.title }}</div>
          <div class="muted" style="margin-top:5px;">
            <span v-if="t.term" class="tag" style="margin-right:6px;">{{ t.term }}</span>
            <span v-if="t.due_date" class="due" :class="dueInfo(t.due_date)?.cls">
              📅 {{ t.due_date }} · {{ dueInfo(t.due_date)?.text }}
            </span>
          </div>
          <p v-if="t.note" class="muted" style="margin-top:5px; line-height:1.6;">{{ t.note }}</p>
        </div>
        <button class="btn danger" @click="removeTask(t)">删除</button>
      </div>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.top-card { padding: 16px; }
.progress-ring {
  width: 62px; height: 62px; border-radius: 50%; flex-shrink: 0;
  background: conic-gradient(var(--primary) var(--p), #e8ece6 0);
  display: grid; place-items: center;
}
.progress-ring::before { content: ''; position: absolute; width: 48px; height: 48px; border-radius: 50%; background: #fff; }
.progress-ring span { position: relative; font-size: 14px; font-weight: 700; color: var(--primary); }
.region-row { display: flex; align-items: center; justify-content: space-between; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--line); font-size: 14px; }
.region-select { border: 1px solid var(--line); border-radius: 8px; padding: 6px 10px; background: #fff; font-size: 14px; }
.suggest-card { background: linear-gradient(135deg, #f6fbf3, #fff); border: 1px dashed #b9d5b3; }
.suggest-card ul { margin: 10px 0 0 18px; font-size: 13px; line-height: 1.9; color: var(--text-sub); }
.gen-btn { border: none; background: var(--primary); color: #fff; border-radius: 999px; padding: 6px 14px; font-size: 12px; cursor: pointer; }
.task-card.done { opacity: .65; }
.task-title { font-weight: 600; line-height: 1.5; }
.task-card.done .task-title { text-decoration: line-through; }
.due { font-size: 12px; }
.due.overdue { color: #c62828; font-weight: 700; }
.due.today { color: #d2691e; font-weight: 700; }
.due.soon { color: var(--text-sub); }
.toast { position: fixed; bottom: 90px; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,.78); color: #fff; padding: 10px 18px; border-radius: 999px; font-size: 13px; z-index: 30; }
</style>
