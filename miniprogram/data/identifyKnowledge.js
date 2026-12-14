// 识物知识库：作物 / 天气 / 杂草 / 病虫害
// profile 为图像颜色特征画像，用于本地识别引擎的特征匹配
// 每项都附带农事建议，保证"识别 → 行动"的闭环

export const categories = [
  { name: '作物', emoji: '🌾', color: '#3f8f4a' },
  { name: '天气', emoji: '☁️', color: '#3f6fa8' },
  { name: '杂草', emoji: '🌿', color: '#6b8e23' },
  { name: '病虫害', emoji: '🐛', color: '#c0392b' },
]

export const knowledgeBase = [
  {
    id: 'rice', name: '水稻', category: '作物', emoji: '🌾',
    profile: { green: 0.52, yellow: 0.22, red: 0.02, gray: 0.08, dark: 0.04, white: 0.02 },
    feature: '叶片细长呈线形、颜色鲜绿，抽穗期可见下垂的黄色稻穗。',
    advice: '保持浅水层，分蘖末期晒田控蘖，注意防治稻飞虱与纹枯病。',
  },
  {
    id: 'wheat', name: '小麦', category: '作物', emoji: '🌾',
    profile: { green: 0.24, yellow: 0.5, red: 0.03, gray: 0.08, dark: 0.04, white: 0.02 },
    feature: '幼苗细长直立，成熟期麦穗与籽粒呈金黄色。',
    advice: '灌浆期防干热风，适时浇好"麦黄水"，成熟后及时抢收。',
  },
  {
    id: 'rapeseed', name: '油菜', category: '作物', emoji: '🌼',
    profile: { green: 0.2, yellow: 0.58, red: 0.02, gray: 0.05, dark: 0.02, white: 0.02 },
    feature: '开花期整片金黄色花序，茎秆绿色，角果细长。',
    advice: '花期注意防渍和菌核病，角果期喷施叶面肥促进籽粒饱满。',
  },
  {
    id: 'tomato', name: '番茄', category: '作物', emoji: '🍅',
    profile: { green: 0.3, yellow: 0.08, red: 0.48, gray: 0.05, dark: 0.03, white: 0.02 },
    feature: '果实圆形红色、表面有光泽，茎叶绿色带绒毛。',
    advice: '结果期追施钾肥，保持水分均衡防裂果，注意早疫病防控。',
  },
  {
    id: 'corn', name: '玉米', category: '作物', emoji: '🌽',
    profile: { green: 0.42, yellow: 0.38, red: 0.02, gray: 0.06, dark: 0.03, white: 0.02 },
    feature: '叶片宽大呈带状，顶端有雄穗，果穗外有苞叶包裹。',
    advice: '大喇叭口期追肥浇水，注意防治玉米螟，籽粒灌浆后适时收获。',
  },
  {
    id: 'cloudy', name: '阴雨天气', category: '天气', emoji: '☁️',
    profile: { green: 0.05, yellow: 0.03, red: 0.03, gray: 0.68, dark: 0.12, white: 0.14 },
    feature: '天空云层厚重、灰白色均匀，光线偏暗。',
    advice: '暂停喷药与收割，及时疏通沟渠排涝，设施棚室注意通风降湿防病。',
  },
  {
    id: 'frost', name: '霜冻天气', category: '天气', emoji: '❄️',
    profile: { green: 0.05, yellow: 0.03, red: 0.02, gray: 0.3, dark: 0.03, white: 0.62 },
    feature: '地表与叶面覆盖白色冰晶，画面整体高亮低饱和。',
    advice: '蔬菜大棚加盖草苫、凌晨熏烟防霜，果园可喷防冻液或覆盖保温。',
  },
  {
    id: 'drought', name: '干旱裂土', category: '天气', emoji: '🏜️',
    profile: { green: 0.02, yellow: 0.35, red: 0.16, gray: 0.16, dark: 0.14, white: 0.08 },
    feature: '土壤龟裂、颜色偏黄褐，植被稀疏低矮。',
    advice: '采用滴灌节水灌溉，覆盖秸秆保墒，避开正午高温时段浇水。',
  },
  {
    id: 'aphid', name: '蚜虫', category: '病虫害', emoji: '🐛',
    profile: { green: 0.4, yellow: 0.1, red: 0.06, gray: 0.1, dark: 0.24, white: 0.02 },
    feature: '虫体小而密集，多为绿色或黑色，聚集在嫩梢与叶背吸汁。',
    advice: '悬挂黄色粘虫板，虫口密度大时选用吡虫啉等低毒药剂喷雾。',
  },
  {
    id: 'redspider', name: '红蜘蛛', category: '病虫害', emoji: '🕷️',
    profile: { green: 0.26, yellow: 0.12, red: 0.34, gray: 0.08, dark: 0.16, white: 0.02 },
    feature: '叶面出现黄白小点、结细网，虫体极小呈红褐色。',
    advice: '及时摘除受害叶，喷施阿维菌素或螺螨酯，注意轮换用药。',
  },
  {
    id: 'barnyardgrass', name: '稗草', category: '杂草', emoji: '🌿',
    profile: { green: 0.6, yellow: 0.16, red: 0.02, gray: 0.06, dark: 0.05, white: 0.02 },
    feature: '禾本科杂草，叶片光滑无毛，与水稻幼苗相似但叶色更深。',
    advice: '移栽后及时中耕除草，科学使用除草剂，注意与稻苗区分。',
  },
  {
    id: 'pigweed', name: '苋菜/反枝苋', category: '杂草', emoji: '🌱',
    profile: { green: 0.48, yellow: 0.12, red: 0.2, gray: 0.05, dark: 0.08, white: 0.02 },
    feature: '茎直立带红色，叶片卵形，穗状花序顶生。',
    advice: '苗期人工拔除，田间保持清洁，避免杂草结籽扩散。',
  },
]

// 示例图鉴：点击即可体验完整识别流程（无需真实图片）
export const samples = knowledgeBase.slice(0, 8).map((k) => ({
  id: k.id,
  name: k.name,
  category: k.category,
  emoji: k.emoji,
}))

export function findKnowledge(id) {
  return knowledgeBase.find((k) => k.id === id) || null
}
