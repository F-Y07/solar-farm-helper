<script setup>
import { ref, computed, onMounted } from 'vue'
import { solarTerms, seasonTheme, currentTermIndex, daysToNextTerm } from '../data/terms'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const terms = ref(solarTerms)
const activeSeason = ref('全部')
const seasons = ['全部', '春', '夏', '秋', '冬']
const currentIdx = currentTermIndex()
const selected = ref(currentIdx)
const nextDays = daysToNextTerm()

onMounted(async () => {
  if (!isSupabaseConfigured || !supabase) return
  const { data, error } = await supabase.from('solar_terms').select('*').order('order_index')
  if (!error && data && data.length) {
    terms.value = data.map((t, i) => ({
      name: t.name,
      season: t.season,
      date: t.date_range,
      emoji: ['🌱','🌧️','🐛','🌿','🌸','🌾','🌞','🌾','🌾','☀️','🌡️','🔥','🍂','🌾','💧','🌾','🌼','❄️','🧊','🌨️','⛄','🌙','🧊','🌰'][i] || '🌾',
      phenology: t.phenology,
      proverb: t.proverb,
      proverbNote: t.farming_tip,
      tip: t.farming_tip,
      _id: t.id,
    }))
  }
})

const filtered = computed(() =>
  activeSeason.value === '全部'
    ? terms.value
    : terms.value.filter((t) => t.season === activeSeason.value)
)

const current = computed(() => terms.value[selected.value] || terms.value[0])
const theme = computed(() => seasonTheme[current.value?.season] || seasonTheme['春'])
const isCurrent = computed(() => selected.value === currentIdx)
</script>

<template>
  <div class="page terms-page" :style="{ '--primary': theme.primary, '--primary-light': theme.light, '--accent': theme.accent, '--bg': theme.bg }">
    <!-- 当前节气 Hero -->
    <div class="hero">
      <div class="hero-top">
        <span class="hero-badge">{{ isCurrent ? '当前节气' : '节气详情' }}</span>
        <span class="hero-countdown">距下一节气 {{ nextDays }} 天</span>
      </div>
      <div class="hero-main">
        <span class="hero-emoji">{{ current?.emoji }}</span>
        <div>
          <h1 class="hero-title">{{ current?.name }}</h1>
          <p class="hero-meta">{{ current?.season }}季 · {{ current?.date }}</p>
        </div>
      </div>
      <div class="hero-phenology">
        <span class="hero-label">三候</span>
        {{ current?.phenology }}
      </div>
      <div class="hero-tip">🌱 {{ current?.tip }}</div>
    </div>

    <div class="section-head">
      <h2>二十四节气</h2>
      <span class="muted">按季节浏览</span>
    </div>

    <div class="season-tabs">
      <button
        v-for="s in seasons"
        :key="s"
        class="season-tab"
        :class="{ active: activeSeason === s }"
        @click="activeSeason = s"
      >{{ s }}</button>
    </div>

    <div class="term-grid">
      <button
        v-for="t in filtered"
        :key="t.name"
        class="term-item"
        :class="{ selected: selected === terms.indexOf(t), now: terms.indexOf(t) === currentIdx }"
        @click="selected = terms.indexOf(t)"
      >
        <span class="term-emoji">{{ t.emoji }}</span>
        <strong>{{ t.name }}</strong>
        <span class="term-date">{{ t.date }}</span>
        <span v-if="terms.indexOf(t) === currentIdx" class="term-now">此刻</span>
      </button>
    </div>

    <div class="card detail-card">
      <div class="row">
        <span class="tag">{{ selected + 1 }} / 24</span>
        <span class="muted">{{ current?.name }} · 农事要诀</span>
      </div>
      <p class="detail-proverb">“{{ current?.proverb }}”</p>
      <p class="muted">{{ current?.proverbNote }}</p>
    </div>
  </div>
</template>

<style scoped>
.terms-page {
  background: linear-gradient(180deg, var(--primary-light) 0, var(--bg) 320px);
}
.hero {
  background: linear-gradient(135deg, var(--primary), var(--accent));
  color: #fff;
  border-radius: 20px;
  padding: 18px;
  box-shadow: 0 10px 24px rgba(0,0,0,.12);
  margin-bottom: 20px;
}
.hero-top { display: flex; justify-content: space-between; align-items: center; font-size: 12px; }
.hero-badge { background: rgba(255,255,255,.24); padding: 3px 10px; border-radius: 999px; }
.hero-countdown { opacity: .9; }
.hero-main { display: flex; align-items: center; gap: 14px; margin: 14px 0; }
.hero-emoji { font-size: 52px; line-height: 1; }
.hero-title { font-size: 30px; font-weight: 800; letter-spacing: 2px; }
.hero-meta { font-size: 13px; opacity: .88; margin-top: 3px; }
.hero-phenology { background: rgba(255,255,255,.16); border-radius: 12px; padding: 10px 12px; font-size: 13px; line-height: 1.6; }
.hero-label { font-size: 11px; opacity: .8; margin-right: 8px; }
.hero-tip { margin-top: 12px; font-size: 14px; line-height: 1.6; }
.section-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 12px; }
.section-head h2 { font-size: 17px; }
.season-tabs { display: flex; gap: 8px; margin-bottom: 14px; }
.season-tab {
  flex: 1; border: none; border-radius: 10px; padding: 8px 0;
  background: #fff; color: var(--text-sub); font-size: 14px; cursor: pointer;
  box-shadow: 0 1px 3px rgba(0,0,0,.04);
}
.season-tab.active { background: var(--primary); color: #fff; font-weight: 700; }
.term-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
.term-item {
  position: relative; background: #fff; border: 1px solid transparent; border-radius: 14px;
  padding: 12px 4px 10px; text-align: center; cursor: pointer;
  display: flex; flex-direction: column; align-items: center; gap: 3px;
  box-shadow: 0 1px 4px rgba(0,0,0,.04);
}
.term-item.selected { border-color: var(--primary); background: var(--primary-light); }
.term-item.now::after {
  content: ''; position: absolute; top: 6px; right: 6px; width: 6px; height: 6px;
  border-radius: 50%; background: #e53935;
}
.term-emoji { font-size: 24px; }
.term-item strong { font-size: 14px; }
.term-date { font-size: 10px; color: var(--text-sub); }
.term-now { position: absolute; bottom: -6px; font-size: 10px; background: #e53935; color: #fff; border-radius: 999px; padding: 1px 6px; }
.detail-card { border-left: 4px solid var(--primary); }
.detail-proverb { font-size: 17px; font-weight: 700; margin: 10px 0 6px; color: var(--primary); }
</style>
