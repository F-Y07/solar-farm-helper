<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { solarTerms, seasonTheme } from '../data/terms'

const router = useRouter()
const activeSeason = ref('全部')
const keyword = ref('')
const expanded = ref('')
const seasons = ['全部', '春', '夏', '秋', '冬']

const list = computed(() =>
  solarTerms.filter((t) => {
    const okSeason = activeSeason.value === '全部' || t.season === activeSeason.value
    const k = keyword.value.trim()
    const okKey = !k || [t.name, t.proverb, t.proverbNote, t.tip].join('').includes(k)
    return okSeason && okKey
  })
)

function toTask(t) {
  router.push({ path: '/tasks', query: { add: t.tip, term: t.name } })
}
</script>

<template>
  <div class="page proverb-page">
    <h1 class="page-title">农谚解读</h1>
    <p class="page-sub">古人经验总结，一句话看懂时令与农事</p>

    <div class="card search-card">
      <input v-model="keyword" class="input" placeholder="🔍 搜节气、农谚或农活，如「种瓜」「防虫」" style="margin-bottom:10px;" />
      <div class="season-tabs">
        <button
          v-for="s in seasons" :key="s" class="season-tab"
          :class="{ active: activeSeason === s }" @click="activeSeason = s"
        >{{ s }}</button>
      </div>
    </div>

    <p v-if="!list.length" class="empty">没有匹配的农谚，换个关键词试试</p>

    <div
      v-for="t in list" :key="t.name" class="card proverb-card"
      :style="{ borderLeft: `4px solid ${seasonTheme[t.season].primary}` }"
    >
      <div class="row">
        <span class="term-pill" :style="{ background: seasonTheme[t.season].light, color: seasonTheme[t.season].primary }">
          {{ t.emoji }} {{ t.name }}
        </span>
        <span class="muted">{{ t.season }}季 · {{ t.date }}</span>
      </div>
      <p class="proverb-text">“{{ t.proverb }}”</p>
      <p class="muted note">{{ t.proverbNote }}</p>
      <div v-if="expanded === t.name" class="expand-box">
        <strong>🌱 对应农事</strong>
        <p>{{ t.tip }}</p>
        <strong>📜 三候物候</strong>
        <p>{{ t.phenology }}</p>
      </div>
      <div class="row actions">
        <button class="link-btn" @click="expanded = expanded === t.name ? '' : t.name">
          {{ expanded === t.name ? '收起' : '查看解读' }}
        </button>
        <span class="spacer"></span>
        <button class="mini-btn" @click="toTask(t)">＋ 加入农事</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.search-card { padding: 14px; }
.season-tabs { display: flex; gap: 6px; }
.season-tab { flex: 1; border: none; border-radius: 8px; padding: 7px 0; background: var(--bg); color: var(--text-sub); font-size: 13px; cursor: pointer; }
.season-tab.active { background: var(--primary); color: #fff; font-weight: 700; }
.proverb-card { padding: 16px; }
.term-pill { border-radius: 999px; padding: 3px 10px; font-size: 12px; font-weight: 700; }
.proverb-text { font-size: 18px; font-weight: 700; margin: 12px 0 6px; letter-spacing: .5px; }
.note { line-height: 1.7; }
.expand-box { background: var(--bg); border-radius: 10px; padding: 12px; margin-top: 12px; font-size: 13px; line-height: 1.7; }
.expand-box strong { display: block; margin-top: 6px; color: var(--primary); }
.expand-box p { margin-top: 3px; }
.actions { margin-top: 12px; }
.link-btn { border: none; background: none; color: var(--primary); font-size: 13px; cursor: pointer; padding: 0; }
.mini-btn { border: 1px solid var(--primary); background: #fff; color: var(--primary); border-radius: 999px; padding: 5px 12px; font-size: 12px; cursor: pointer; }
</style>
