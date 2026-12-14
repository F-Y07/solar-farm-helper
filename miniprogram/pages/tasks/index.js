import { solarTerms, currentTermIndex } from '../../data/terms.js'
import { regions, suggestTasks, regionTip } from '../../data/localAdvice.js'

const app = getApp()
const KEY = 'farm_tasks_local'

Page({
  data: {
    regions,
    region: 'east',
    regionIndex: 1,
    regionDesc: '',
    tasks: [],
    currentTerm: null,
    suggestions: [],
    title: '',
    term: '',
    dueDate: '',
    termNames: [],
  },
  onLoad() {
    const region = app.globalData.region
    this.setData({
      region,
      regionIndex: Math.max(0, regions.findIndex((r) => r.id === region)),
    })
  },
  onShow() {
    const term = solarTerms[currentTermIndex()]
    const region = this.data.region
    this.setData({
      currentTerm: term,
      termNames: solarTerms.map((t) => t.name),
      regionDesc: regionTip(region, term.season),
      suggestions: suggestTasks(region, term),
    })
    this.load()
  },
  load() {
    const { supabaseUrl, supabaseAnonKey, deviceId } = app.globalData
    if (supabaseUrl && supabaseAnonKey) {
      wx.request({
        url: `${supabaseUrl}/rest/v1/farm_tasks?select=*&device_id=eq.${deviceId}&order=created_at.desc`,
        header: { apikey: supabaseAnonKey, Authorization: `Bearer ${supabaseAnonKey}` },
        success: (res) => {
          if (res.statusCode === 200) this.setData({ tasks: res.data })
        },
      })
    } else {
      this.setData({ tasks: wx.getStorageSync(KEY) || [] })
    }
  },
  saveLocal(tasks) {
    wx.setStorageSync(KEY, tasks)
    this.setData({ tasks })
  },
  onRegionChange(e) {
    const region = regions[e.detail.value].id
    app.globalData.region = region
    const settings = wx.getStorageSync('solar_farm_settings') || {}
    settings.region = region
    wx.setStorageSync('solar_farm_settings', settings)
    const term = this.data.currentTerm
    this.setData({
      region,
      regionIndex: e.detail.value,
      regionDesc: regionTip(region, term.season),
      suggestions: suggestTasks(region, term),
    })
    this.load()
  },
  onInput(e) { this.setData({ title: e.detail.value }) },
  onTermChange(e) { this.setData({ term: this.data.termNames[e.detail.value] }) },
  onDateChange(e) { this.setData({ dueDate: e.detail.value }) },
  addTask() {
    const title = this.data.title.trim()
    if (!title) return
    const task = {
      id: Date.now(), title, term: this.data.term,
      due_date: this.data.dueDate, note: '', done: false,
      device_id: app.globalData.deviceId,
    }
    const tasks = [task, ...this.data.tasks]
    this.saveLocal(tasks)
    this.setData({ title: '', term: '', dueDate: '' })
    wx.showToast({ title: '已添加', icon: 'success' })
  },
  addSuggestions() {
    const existing = new Set(this.data.tasks.map((t) => t.title))
    const fresh = this.data.suggestions.filter((s) => !existing.has(s.title))
    if (!fresh.length) { wx.showToast({ title: '已全部导入', icon: 'none' }); return }
    const tasks = [...fresh.map((s, i) => ({ ...s, id: Date.now() + i, done: false, device_id: app.globalData.deviceId })), ...this.data.tasks]
    this.saveLocal(tasks)
    wx.showToast({ title: `导入 ${fresh.length} 条`, icon: 'success' })
  },
  toggle(e) {
    const id = e.currentTarget.dataset.id
    const tasks = this.data.tasks.map((t) => t.id === id ? { ...t, done: !t.done } : t)
    this.saveLocal(tasks)
  },
  remove(e) {
    const id = e.currentTarget.dataset.id
    this.saveLocal(this.data.tasks.filter((t) => t.id !== id))
  },
})
