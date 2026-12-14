App({
  globalData: {
    deviceId: '',
    supabaseUrl: '',
    supabaseAnonKey: '',
    region: 'east',
  },
  onLaunch() {
    let id = wx.getStorageSync('solar_farm_device_id')
    if (!id) {
      id = 'wx-' + Math.random().toString(36).slice(2, 10)
      wx.setStorageSync('solar_farm_device_id', id)
    }
    this.globalData.deviceId = id

    const settings = wx.getStorageSync('solar_farm_settings') || {}
    this.globalData.region = settings.region || 'east'
    this.globalData.supabaseUrl = settings.supabaseUrl || ''
    this.globalData.supabaseAnonKey = settings.supabaseAnonKey || ''
  },
})
