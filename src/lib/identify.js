import { supabase } from './supabase'
import { knowledgeBase, findKnowledge } from '../data/identifyKnowledge'

/** File → base64（不含 data: 前缀） */
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '')
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/** 读取图像的颜色特征画像（本地识别依据，纯前端完成） */
function extractColorFeatures(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const size = 64
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        ctx.drawImage(img, 0, 0, size, size)
        const { data } = ctx.getImageData(0, 0, size, size)

        const counts = { green: 0, yellow: 0, red: 0, gray: 0, dark: 0, white: 0 }
        const total = size * size
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2]
          const mx = Math.max(r, g, b)
          const mn = Math.min(r, g, b)
          const sat = mx - mn
          if (g > r * 1.08 && g > b * 1.08) counts.green++
          else if (r > g * 1.15 && r > b * 1.15) counts.red++
          else if (r > 140 && g > 120 && b < r * 0.82 && b < g * 0.95) counts.yellow++
          else if (sat < 38) {
            counts.gray++
            if (mx > 215) counts.white++
            else if (mx < 95) counts.dark++
          }
        }
        const features = {}
        Object.keys(counts).forEach((k) => { features[k] = counts[k] / total })
        resolve(features)
      } catch (e) {
        resolve(null)
      } finally {
        URL.revokeObjectURL(url)
      }
    }
    img.onerror = () => { URL.revokeObjectURL(url); resolve(null) }
    img.src = url
  })
}

/** 颜色特征与知识库画像打分，返回 Top1 结果 */
function matchByFeatures(features) {
  const keys = ['green', 'yellow', 'red', 'gray', 'dark', 'white']
  let best = null
  let bestScore = -1
  for (const item of knowledgeBase) {
    let diff = 0
    for (const k of keys) diff += Math.abs((features[k] || 0) - (item.profile[k] || 0))
    const score = Math.max(0, 1 - diff / 1.6)
    if (score > bestScore) { bestScore = score; best = item }
  }
  return formatResult(best, Math.min(0.96, 0.55 + bestScore * 0.4), '本地特征识别')
}

/** 统一输出格式 */
function formatResult(item, confidence, engine) {
  if (!item) return null
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    emoji: item.emoji,
    feature: item.feature,
    advice: item.advice,
    confidence: Math.round(confidence * 100),
    engine,
  }
}

/** 示例图鉴识别：直接返回对应条目，保证演示流程 100% 可复现 */
export function recognizeSample(id) {
  const item = findKnowledge(id)
  return item ? formatResult(item, 0.98, '示例图鉴 · 本地识别') : null
}

/**
 * 主识别入口
 * @param {File} file 用户上传的图片
 * @param {Object} options { useRemoteAI: boolean }
 *   useRemoteAI=true 且已配置 Supabase 时，优先调用 supabase/functions/identify
 *   （Edge Function 中可接入豆包/通义等视觉大模型）；失败自动降级到本地引擎
 */
export async function recognizeImage(file, options = {}) {
  if (options.useRemoteAI && supabase) {
    try {
      const image = await fileToBase64(file)
      const { data, error } = await supabase.functions.invoke('identify', { body: { image } })
      if (!error && data && data.name) {
        return {
          ...data,
          confidence: data.confidence ?? 92,
          engine: data.engine || '视觉大模型（Supabase Edge Function）',
        }
      }
    } catch (e) {
      // 远端不可用时静默降级
    }
  }

  // 本地识别：颜色特征提取 + 画像匹配
  await new Promise((r) => setTimeout(r, 900)) // 模拟识别耗时，给用户反馈
  const features = await extractColorFeatures(file)
  if (!features) return formatResult(findKnowledge('rice'), 0.62, '本地特征识别（兜底）')
  return matchByFeatures(features)
}
