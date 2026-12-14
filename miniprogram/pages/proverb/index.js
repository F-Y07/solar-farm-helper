import { solarTerms } from '../../data/terms.js'

Page({
  data: {
    seasons: ['全部', '春', '夏', '秋', '冬'],
    activeSeason: '全部',
    keyword: '',
    list: solarTerms,
  },
  onSeasonTap(e) {
    const s = e.currentTarget.dataset.season
    this.setData({ activeSeason: s })
    this.filter()
  },
  onInput(e) {
    this.setData({ keyword: e.detail.value })
    this.filter()
  },
  filter() {
    const { activeSeason, keyword } = this.data
    const k = keyword.trim()
    this.setData({
      list: solarTerms.filter((t) =>
        (activeSeason === '全部' || t.season === activeSeason) &&
        (!k || [t.name, t.proverb, t.proverbNote, t.tip].join('').includes(k))
      ),
    })
  },
  onAddTask(e) {
    const term = e.currentTarget.dataset.term
    const t = solarTerms.find((x) => x.name === term)
    const tasks = wx.getStorageSync('farm_tasks_local') || []
    tasks.unshift({
      id: Date.now(), title: t.tip, term: t.name, note: t.proverb,
      due_date: '', done: false,
    })
    wx.setStorageSync('farm_tasks_local', tasks)
    wx.showToast({ title: '已加入农事提醒', icon: 'success' })
    wx.switchTab({ url: '/pages/tasks/index' })
  },
})
