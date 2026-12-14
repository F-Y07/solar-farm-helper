// Supabase Edge Function：AI 识物代理
// 部署：supabase functions deploy identify --no-verify-jwt
// 环境变量：在 Supabase 控制台 → Project Settings → Edge Functions → Secrets 中配置
//   DOUBAO_API_KEY   火山引擎豆包视觉模型 API Key
//   DOUBAO_ENDPOINT  例如 https://ark.cn-beijing.volces.com/api/v3/chat/completions
//   DOUBAO_MODEL     例如 doubao-1-5-vision-pro-32k-250115

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })

  try {
    const { image } = await req.json()
    if (!image) {
      return new Response(JSON.stringify({ error: '缺少 image 参数' }), {
        status: 400, headers: { ...CORS, 'Content-Type': 'application/json' },
      })
    }

    const apiKey = Deno.env.get('DOUBAO_API_KEY')
    const endpoint = Deno.env.get('DOUBAO_ENDPOINT') ||
      'https://ark.cn-beijing.volces.com/api/v3/chat/completions'
    const model = Deno.env.get('DOUBAO_MODEL') || 'doubao-1-5-vision-pro-32k-250115'

    if (!apiKey) {
      return new Response(JSON.stringify({ error: '服务端未配置 DOUBAO_API_KEY' }), {
        status: 500, headers: { ...CORS, 'Content-Type': 'application/json' },
      })
    }

    const prompt = `你是农事识物助手。请识别图片中的对象，判断它属于「作物/天气/杂草/病虫害」中的哪一类。
只返回严格 JSON，不要 Markdown 包裹，字段如下：
{"name":"名称","category":"作物|天气|杂草|病虫害","feature":"20字以内外观特征","advice":"30字以内农事建议","confidence":0到100的整数}`

    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: prompt },
          {
            role: 'user',
            content: [
              { type: 'text', text: '请识别这张田间图片。' },
              { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${image}` } },
            ],
          },
        ],
        max_tokens: 400,
      }),
    })

    const raw = await resp.text()
    if (!resp.ok) {
      return new Response(JSON.stringify({ error: '视觉模型调用失败', detail: raw.slice(0, 300) }), {
        status: 502, headers: { ...CORS, 'Content-Type': 'application/json' },
      })
    }

    const json = JSON.parse(raw)
    const content = json.choices?.[0]?.message?.content || ''
    const cleaned = content.replace(/```json|```/g, '').trim()
    const result = JSON.parse(cleaned)
    result.engine = '豆包视觉大模型'

    return new Response(JSON.stringify(result), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...CORS, 'Content-Type': 'application/json' },
    })
  }
})
