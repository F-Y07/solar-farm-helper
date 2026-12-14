<script setup>
import { ref, computed, onMounted } from 'vue'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { recognizeImage, recognizeSample } from '../lib/identify'
import { knowledgeBase, samples, categories } from '../data/identifyKnowledge'
import { getSettings } from '../lib/settings'

const tab = ref('recognize')
const records = ref([])
const form = ref({ category: '作物', name: '', note: '' })
const photoPreview = ref('')
const photoFile = ref(null)
const result = ref(null)
const analyzing = ref(false)
const saving = ref(false)
const toast = ref('')
const keyword = ref('')
const activeCategory = ref('全部')
const settings = ref(getSettings())

const LOCAL_KEY = 'identify_records_local'
const DEVICE_KEY = 'solar_farm_device_id'
let deviceId = localStorage.getItem(DEVICE_KEY)
if (!deviceId) {
  deviceId = 'dev-' + Math.random().toString(36).slice(2, 10)
  localStorage.setItem(DEVICE_KEY, deviceId)
}

function showToast(msg) {
  toast.value = msg
  setTimeout(() => (toast.value = ''), 2200)
}

async function load() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('identify_records').select('*')
      .eq('device_id', deviceId)
      .order('created_at', { ascending: false })
    if (!error && data) { records.value = data; return }
  }
  records.value = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')
}

function persistLocal() {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(records.value))
}

function onPickPhoto(e) {
  const file = e.target.files && e.target.files[0]
  if (!file) return
  photoFile.value = file
  result.value = null
  const reader = new FileReader()
  reader.onload = () => (photoPreview.value = reader.result)
  reader.readAsDataURL(file)
}

async function analyze() {
  if (!photoFile.value) { showToast('请先选择一张图片'); return }
  analyzing.value = true
  result.value = null
  result.value = await recognizeImage(photoFile.value, { useRemoteAI: settings.value.useRemoteAI })
  analyzing.value = false
  if (result.value) {
    form.value.category = result.value.category
    form.value.name = result.value.name
    form.value.note = result.value.feature
    showToast('识别完成，可保存为田间记录')
  } else {
    showToast('识别失败，请换一张图片')
  }
}

function analyzeSample(id) {
  analyzing.value = true
  result.value = null
  setTimeout(() => {
    result.value = recognizeSample(id)
    form.value.category = result.value.category
    form.value.name = result.value.name
    form.value.note = result.value.feature
    photoPreview.value = ''
    photoFile.value = null
    analyzing.value = false
    tab.value = 'recognize'
    showToast('识别完成，可保存为田间记录')
  }, 800)
}

async function saveRecord() {
  if (!form.value.name.trim()) return
  saving.value = true
  const payload = {
    category: form.value.category,
    name: form.value.name,
    note: form.value.note,
    image_url: photoPreview.value || '',
    device_id: deviceId,
    confidence: result.value?.confidence || null,
    engine: result.value?.engine || '手动录入',
  }
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('identify_records').insert(payload).select()
    if (!error && data) records.value.unshift(data[0])
    else { records.value.unshift({ id: Date.now(), ...payload }); persistLocal(); showToast('云端保存失败，已存本地') }
  } else {
    records.value.unshift({ id: Date.now(), ...payload })
    persistLocal()
  }
  form.value = { category: '作物', name: '', note: '' }
  photoPreview.value = ''
  photoFile.value = null
  result.value = null
  saving.value = false
  showToast('已存入田间图鉴')
}

async function removeRecord(r) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('identify_records').delete().eq('id', r.id)
    if (!error) records.value = records.value.filter((x) => x.id !== r.id)
  } else {
    records.value = records.value.filter((x) => x.id !== r.id)
    persistLocal()
  }
}

const filteredKB = computed(() =>
  knowledgeBase.filter((k) => {
    const okCat = activeCategory.value === '全部' || k.category === activeCategory.value
    const okKey = !keyword.value.trim() || [k.name, k.feature, k.advice].join('').includes(keyword.value.trim())
    return okCat && okKey
  })
)

onMounted(load)
</script>

<template>
  <div class="page identify-page">
    <h1 class="page-title">AI 识物</h1>
    <p class="page-sub">拍图识别作物与天气，沉淀你的田间图鉴</p>

    <div class="mode-tabs">
      <button v-for="m in [{id:'recognize',label:'智能识别'},{id:'gallery',label:'图鉴库'},{id:'records',label:`我的记录 ${records.length}`}]"
        :key="m.id" class="mode-tab" :class="{active: tab===m.id}" @click="tab=m.id">{{ m.label }}</button>
    </div>

    <!-- 识别 -->
    <div v-if="tab === 'recognize'">
      <div class="card upload-card">
        <label class="upload-area">
          <input type="file" accept="image/*" hidden @change="onPickPhoto" />
          <template v-if="photoPreview">
            <img :src="photoPreview" alt="预览" class="preview-img" />
            <span class="re-pick">点击重新选择图片</span>
          </template>
          <template v-else>
            <span class="upload-icon">📷</span>
            <strong>点击拍照 / 选择图片</strong>
            <span class="muted">水稻、小麦、油菜、番茄、阴雨、霜冻…</span>
          </template>
        </label>
        <button class="btn analyze-btn" :disabled="analyzing" @click="analyze">
          {{ analyzing ? '🔍 正在分析图像特征…' : '✨ 开始智能识别' }}
        </button>
        <p class="engine-note">识别引擎：{{ settings.useRemoteAI ? '视觉大模型（需部署 Edge Function）' : '本地颜色特征匹配 · 离线可用' }}</p>
      </div>

      <div v-if="analyzing" class="card analyzing-card">
        <div class="scanner"><div class="scan-line"></div>🌾</div>
        <p>正在提取图像特征并匹配知识库…</p>
      </div>

      <!-- 识别结果 -->
      <div v-if="result" class="card result-card">
        <div class="result-head">
          <span class="result-emoji">{{ result.emoji }}</span>
          <div style="flex:1;">
            <div class="row">
              <strong style="font-size:20px;">{{ result.name }}</strong>
              <span class="tag">{{ result.category }}</span>
            </div>
            <p class="muted" style="margin-top:3px;">{{ result.engine }}</p>
          </div>
          <div class="confidence">
            <strong>{{ result.confidence }}%</strong>
            <span>置信度</span>
          </div>
        </div>
        <div class="confidence-bar"><div :style="{width: result.confidence + '%'}"></div></div>
        <div class="result-block">
          <strong>🔎 识别特征</strong>
          <p>{{ result.feature }}</p>
        </div>
        <div class="result-block advice">
          <strong>🌱 农事建议</strong>
          <p>{{ result.advice }}</p>
        </div>
        <div class="row" style="margin-top:14px;">
          <span class="spacer"></span>
          <button class="btn" :disabled="saving" @click="saveRecord">💾 保存为田间记录</button>
        </div>
      </div>

      <!-- 示例图鉴 -->
      <div class="section-head">🎯 点选示例，立即体验识别</div>
      <div class="sample-grid">
        <button v-for="s in samples" :key="s.id" class="sample-item" @click="analyzeSample(s.id)">
          <span>{{ s.emoji }}</span>
          <strong>{{ s.name }}</strong>
        </button>
      </div>
    </div>

    <!-- 图鉴库 -->
    <div v-if="tab === 'gallery'">
      <div class="card search-card">
        <input v-model="keyword" class="input" placeholder="🔍 搜索作物、病虫害或特征" style="margin-bottom:10px;" />
        <div class="cat-tabs">
          <button v-for="c in ['全部',...categories.map(x=>x.name)]" :key="c"
            class="cat-tab" :class="{active: activeCategory===c}" @click="activeCategory=c">{{ c }}</button>
        </div>
      </div>
      <p v-if="!filteredKB.length" class="empty">没有匹配条目</p>
      <div v-for="k in filteredKB" :key="k.id" class="card kb-card">
        <div class="row">
          <span class="kb-emoji">{{ k.emoji }}</span>
          <div style="flex:1;">
            <div class="row"><strong>{{ k.name }}</strong><span class="tag">{{ k.category }}</span></div>
            <p class="muted" style="margin-top:5px; line-height:1.6;">{{ k.feature }}</p>
          </div>
        </div>
        <p class="kb-advice">🌱 {{ k.advice }}</p>
      </div>
    </div>

    <!-- 我的记录 -->
    <div v-if="tab === 'records'">
      <p v-if="!records.length" class="empty">还没有识物记录，去「智能识别」试试吧</p>
      <div v-for="r in records" :key="r.id" class="card record-card">
        <div class="row">
          <img v-if="r.image_url" :src="r.image_url" alt="" class="record-img" />
          <div v-else class="record-img placeholder">{{ categories.find(c=>c.name===r.category)?.emoji || '🌿' }}</div>
          <div style="flex:1;">
            <div class="row"><strong>{{ r.name }}</strong><span class="tag">{{ r.category }}</span></div>
            <p v-if="r.note" class="muted" style="margin-top:4px; line-height:1.5;">{{ r.note }}</p>
            <p class="muted" style="margin-top:4px; font-size:11px;">{{ r.engine || '手动录入' }}<span v-if="r.confidence"> · {{ r.confidence }}%</span></p>
          </div>
          <button class="btn danger" @click="removeRecord(r)">删除</button>
        </div>
      </div>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.identify-page { --primary: #3f8f4a; }
.mode-tabs { display: flex; gap: 6px; margin-bottom: 14px; background: #e9eee7; border-radius: 12px; padding: 4px; }
.mode-tab { flex: 1; border: none; background: transparent; border-radius: 9px; padding: 9px 0; font-size: 13px; color: var(--text-sub); cursor: pointer; }
.mode-tab.active { background: #fff; color: var(--primary); font-weight: 700; box-shadow: 0 1px 4px rgba(0,0,0,.08); }
.upload-card { text-align: center; }
.upload-area { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 170px; border: 2px dashed #b9d5b3; border-radius: 14px; background: #f7fbf6; cursor: pointer; padding: 14px; gap: 7px; }
.upload-icon { font-size: 42px; }
.preview-img { max-width: 100%; max-height: 190px; border-radius: 10px; }
.re-pick { font-size: 12px; color: var(--primary); }
.analyze-btn { width: 100%; margin-top: 14px; }
.engine-note { font-size: 11px; color: var(--text-sub); margin-top: 9px; }
.analyzing-card { text-align: center; padding: 20px; }
.scanner { width: 90px; height: 90px; margin: 0 auto 12px; border-radius: 16px; background: #eaf6ea; display: grid; place-items: center; font-size: 42px; position: relative; overflow: hidden; }
.scan-line { position: absolute; top: 0; left: 0; right: 0; height: 3px; background: var(--primary); box-shadow: 0 0 10px var(--primary); animation: scan 1.1s ease-in-out infinite alternate; }
@keyframes scan { from { top: 4px; } to { top: 84px; } }
.result-card { border: 1px solid #b9d5b3; }
.result-head { display: flex; align-items: center; gap: 12px; }
.result-emoji { font-size: 46px; }
.confidence { text-align: center; color: var(--primary); }
.confidence strong { display: block; font-size: 20px; }
.confidence span { font-size: 11px; color: var(--text-sub); }
.confidence-bar { height: 7px; background: #e8ece6; border-radius: 999px; margin: 12px 0; overflow: hidden; }
.confidence-bar div { height: 100%; background: linear-gradient(90deg, #7bc47f, var(--primary)); border-radius: 999px; transition: width .6s ease; }
.result-block { background: var(--bg); border-radius: 10px; padding: 11px 12px; margin-top: 8px; font-size: 13px; line-height: 1.7; }
.result-block strong { color: var(--primary); }
.result-block.advice { background: #eaf6ea; }
.section-head { font-weight: 700; font-size: 15px; margin: 18px 2px 10px; }
.sample-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 9px; }
.sample-item { background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 12px 2px; display: flex; flex-direction: column; align-items: center; gap: 5px; cursor: pointer; }
.sample-item span { font-size: 26px; }
.sample-item strong { font-size: 11px; }
.search-card { padding: 14px; }
.cat-tabs { display: flex; gap: 6px; flex-wrap: wrap; }
.cat-tab { border: none; border-radius: 999px; padding: 6px 12px; background: var(--bg); font-size: 12px; color: var(--text-sub); cursor: pointer; }
.cat-tab.active { background: var(--primary); color: #fff; }
.kb-card { padding: 14px; }
.kb-emoji { font-size: 34px; }
.kb-advice { margin-top: 10px; background: #eaf6ea; border-radius: 8px; padding: 9px 11px; font-size: 12px; line-height: 1.6; }
.record-img { width: 54px; height: 54px; border-radius: 10px; object-fit: cover; flex-shrink: 0; }
.record-img.placeholder { display: grid; place-items: center; background: #eaf6ea; font-size: 26px; }
.toast { position: fixed; bottom: 90px; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,.78); color: #fff; padding: 10px 18px; border-radius: 999px; font-size: 13px; z-index: 30; }
</style>
