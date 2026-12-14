// 用户偏好：地域、是否启用远端 AI，持久化在浏览器本地
const KEY = 'solar_farm_settings'

const defaults = {
  region: 'east',
  useRemoteAI: false,
  nickname: '农友',
}

export function getSettings() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch (e) {
    return { ...defaults }
  }
}

export function saveSettings(patch) {
  const next = { ...getSettings(), ...patch }
  localStorage.setItem(KEY, JSON.stringify(next))
  return next
}
