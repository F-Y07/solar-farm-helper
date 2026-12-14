import { categories, samples, findKnowledge } from '../../data/identifyKnowledge.js'

const app = getApp()
const KEY = 'identify_records_local'

Page({
  data: {
    categories,
    samples,
    tab: 'recognize',
    records: [],
    imagePath: '',
    category: '作物',
    name: '',
    note: '',
    result: null,
  },
  onShow() { this.load() },
  load() {
    const { supabaseUrl, supabaseAnonKey, deviceId } = app.globalData
    if (supabaseUrl && supabaseAnonKey) {
      wx.request({
        url: `${supabaseUrl}/rest/v1/identify_records?select=*&device_id=eq.${deviceId}&order=created_at.desc`,
        header: { apikey: supabaseAnonKey, Authorization: `Bearer ${supabaseAnonKey}` },
        success: (res) => { if (res.statusCode === 200) this.setData({ records: res.data }) },
      })
    } else {
      this.setData({ records: wx.getStorageSync(KEY) || [] })
    }
  },
  onTab(e) { this.setData({ tab: e.currentTarget.dataset.tab }) },
  chooseImage() {
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['camera', 'album'],
      success: (res) => {
        this.setData({ imagePath: res.tempFiles[0].tempFilePath, result: null })
      },
    })
  },
  recognizeSample(e) {
    const item = findKnowledge(e.currentTarget.dataset.id)
    if (!item) return
    wx.showLoading({ title: '识别中…' })
    setTimeout(() => {
      wx.hideLoading()
      this.setData({
        tab: 'recognize',
        result: {
          name: item.name, category: item.category, emoji: item.emoji,
          feature: item.feature, advice: item.advice, confidence: 98,
          engine: '示例图鉴 · 本地识别',
        },
        name: item.name, category: item.category, note: item.feature, imagePath: '',
      })
    }, 700)
  },
  onCategory(e) { this.setData({ category: categories[e.detail.value].name }) },
  onName(e) { this.setData({ name: e.detail.value }) },
  onNote(e) { this.setData({ note: e.detail.value }) },
  save() {
    const name = this.data.name.trim()
    if (!name) return
    const record = {
      id: Date.now(), name, category: this.data.category, note: this.data.note,
      image_url: this.data.imagePath, device_id: app.globalData.deviceId,
      confidence: this.data.result?.confidence || null,
      engine: this.data.result?.engine || '手动录入',
    }
    const records = [record, ...this.data.records]
    wx.setStorageSync(KEY, records)
    this.setData({ records, name: '', note: '', imagePath: '', result: null })
    wx.showToast({ title: '已存入图鉴', icon: 'success' })
  },
  remove(e) {
    const id = e.currentTarget.dataset.id
    const records = this.data.records.filter((r) => r.id !== id)
    wx.setStorageSync(KEY, records)
    this.setData({ records })
  },
})
