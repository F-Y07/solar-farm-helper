import { solarTerms, currentTermIndex, daysToNextTerm } from '../../data/terms.js'

const app = getApp()

function decorate(list, currentIdx) {
  return list.map((t, i) => ({ ...t, _idx: i, _now: i === currentIdx }))
}

Page({
  data: {
    terms: [],
    seasons: ['全部', '春', '夏', '秋', '冬'],
    activeSeason: '全部',
    filtered: [],
    currentIdx: 0,
    selected: 0,
    current: null,
    nextDays: 0,
  },
  onLoad() {
    const currentIdx = currentTermIndex()
    const terms = decorate(solarTerms, currentIdx)
    this.setData({
      terms,
      filtered: terms,
      currentIdx,
      selected: currentIdx,
      current: terms[currentIdx],
      nextDays: daysToNextTerm(),
    })
    this.loadFromSupabase()
  },
  async loadFromSupabase() {
    const { supabaseUrl, supabaseAnonKey } = app.globalData
    if (!supabaseUrl || !supabaseAnonKey) return
    wx.request({
      url: `${supabaseUrl}/rest/v1/solar_terms?select=*&order=order_index`,
      header: { apikey: supabaseAnonKey, Authorization: `Bearer ${supabaseAnonKey}` },
      success: (res) => {
        if (res.statusCode === 200 && res.data.length) {
          const terms = decorate(res.data.map((t, i) => ({
            ...t,
            date: t.date_range,
            tip: t.farming_tip,
            proverbNote: t.farming_tip,
            emoji: solarTerms[i]?.emoji || '🌾',
          })), this.data.currentIdx)
          const idx = this.data.currentIdx
          this.setData({
            terms,
            filtered: this.data.activeSeason === '全部'
              ? terms
              : terms.filter((t) => t.season === this.data.activeSeason),
            current: terms[idx],
          })
        }
      },
    })
  },
  onSeasonTap(e) {
    const s = e.currentTarget.dataset.season
    this.setData({
      activeSeason: s,
      filtered: s === '全部' ? this.data.terms : this.data.terms.filter((t) => t.season === s),
    })
  },
  onTermTap(e) {
    const idx = e.currentTarget.dataset.idx
    this.setData({ selected: idx, current: this.data.terms[idx] })
  },
})
